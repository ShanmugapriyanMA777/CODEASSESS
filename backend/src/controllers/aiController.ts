import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { supabaseStorage } from '../config/supabase.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { resolveStudentDetails } from './assessmentController.js';
import { getPublicErrorMessage, getSlmInternalKey } from '../config/securityConfig.js';
import { openAiService, AiServiceError } from '../services/ai/openaiService.js';
import { parseDocumentBuffer } from '../services/ai/documentParserService.js';
import { vectorSearchService } from '../services/ai/vectorSearchService.js';
import { buildVerifiableCitations } from '../services/ai/rag/citationFormatter.js';
import { adaptiveLearningService } from '../services/ai/adaptiveLearningService.js';
import {
  buildLearningIntelligenceReport,
  buildAdaptivePracticeSession,
  computeStudentConceptMastery,
  detectWeakTopics,
  generatePersonalizedStudyPlan,
} from '../services/ai/adaptive/index.js';
import { agentToolsService } from '../services/ai/agentToolsService.js';
import { aiTutorAgentService, TeachingMode, classifyStudentIntent } from '../services/ai/aiTutorAgentService.js';
import {
  agentCoordinator,
  validateOrchestratorResponse,
  toolRegistry,
} from '../services/ai/orchestrator/index.js';
import { localAiEngine } from '../services/ai/localAiEngine.js';
import { syncPlatformKnowledgeToRag, ensureDefaultAiCategories } from '../services/ai/curriculumKnowledgeSeeder.js';
import { slmBridgeService } from '../services/ai/slmBridgeService.js';
import { logAuditEvent } from '../utils/audit.js';

const ChatRequestSchema = z.object({
  conversationId: z.string().uuid().optional().nullable(),
  message: z.string().min(1, 'Message cannot be empty').max(8000),
  mode: z
    .enum(['EXPLAIN', 'STEP_BY_STEP', 'SHORTCUT', 'PRACTICE', 'HINT', 'TEST_ME', 'REVISION', 'INTERVIEW', 'DEBUG'])
    .optional(),
  pageContext: z
    .object({
      category: z.string().max(150).optional(),
      chapter: z.string().max(200).optional(),
      topic: z.string().max(200).optional(),
      subtopic: z.string().max(200).optional(),
      lessonId: z.string().max(150).optional(),
      difficulty: z.string().max(60).optional(),
    })
    .optional(),
  attachmentIds: z.array(z.string()).max(5).optional(),
  stream: z.boolean().optional(),
});

// ─── 1. Health & Status ─────────────────────────────────────────────────────
export async function getAiStatus(req: AuthRequest, res: Response) {
  await openAiService.detectLocalOllamaModel();
  return sendSuccess(res, openAiService.getConfigSummary());
}

// ─── 2. Universal Streaming / Non-Streaming AI Tutor Chat ───────────────────
export async function chatWithTutor(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) return sendError(res, 'Unauthorized', 401);

  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 'Invalid chat request payload', 400, parsed.error.flatten());
  }

  const { conversationId, message, mode, pageContext, attachmentIds, stream = true } = parsed.data;
  const abortController = new AbortController();

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (event: string, data: any) => {
      if (res.writableEnded) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    req.on('close', () => {
      abortController.abort();
    });

    try {
      const result = await aiTutorAgentService.runTutorTurn({
        userId,
        userRole: req.user!.role,
        email: req.user?.email,
        conversationId: conversationId || undefined,
        message,
        mode: (mode as TeachingMode) || 'EXPLAIN',
        pageContext,
        attachmentIds: attachmentIds || [],
        signal: abortController.signal,
        callbacks: {
          onMeta: (meta) => writeEvent('meta', meta),
          onToolStart: (toolName) => writeEvent('tool_start', { toolName }),
          onToolDone: (record) =>
            writeEvent('tool_done', {
              toolName: record.toolName,
              success: record.success,
              summary: record.summary,
              latencyMs: record.latencyMs,
            }),
          onToken: (delta) => writeEvent('token', { delta }),
        },
      });

      writeEvent('done', {
        conversationId: result.conversationId,
        message: result.message,
        citations: result.citations,
        intent: result.intent,
        toolExecutions: result.toolExecutions.map((t) => ({
          toolName: t.toolName,
          success: t.success,
          summary: t.summary,
          latencyMs: t.latencyMs,
        })),
        usage: result.usage,
      });
      res.end();
    } catch (err: any) {
      const code = err instanceof AiServiceError ? err.code : 'AI_CHAT_ERROR';
      const statusMsg = err?.message || 'Unable to generate AI response right now.';
      writeEvent('error', { code, message: statusMsg });
      res.end();
    }
    return;
  }

  // Standard JSON response (non-streaming)
  try {
    const result = await aiTutorAgentService.runTutorTurn({
      userId,
      userRole: req.user!.role,
      email: req.user?.email,
      conversationId: conversationId || undefined,
      message,
      mode: (mode as TeachingMode) || 'EXPLAIN',
      pageContext,
      attachmentIds: attachmentIds || [],
    });
    return sendSuccess(res, result);
  } catch (err: any) {
    const status = err instanceof AiServiceError ? err.statusCode : 500;
    return sendError(res, err.message || 'AI Tutor failed to respond', status, {
      code: err?.code || 'AI_CHAT_ERROR',
    });
  }
}

// ─── 3. Conversations CRUD (Short-Term Memory) ──────────────────────────────
export async function listConversations(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const search = String(req.query.search || '').trim();

    const conversations = await prisma.tutorConversation.findMany({
      where: {
        studentId: effectiveUserId,
        isArchived: false,
        ...(search ? { title: { contains: search } } : {}),
      },
      orderBy: [{ isPinned: 'desc' }, { lastMessageAt: 'desc' }],
      take: 50,
      include: {
        _count: { select: { messages: true } },
      },
    });

    return sendSuccess(res, conversations);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to load conversations', 500);
  }
}

export async function getConversationById(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const { id } = req.params;

    const conv = await prisma.tutorConversation.findFirst({
      where: { id, studentId: effectiveUserId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          include: {
            attachments: true,
            feedback: true,
          },
        },
        attachments: true,
      },
    });

    if (!conv) {
      return sendError(res, 'Conversation not found', 404);
    }

    return sendSuccess(res, conv);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to load conversation', 500);
  }
}

export async function updateConversation(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const { id } = req.params;
    const { title, isPinned, isArchived, mode } = req.body;

    const existing = await prisma.tutorConversation.findFirst({
      where: { id, studentId: effectiveUserId },
    });
    if (!existing) return sendError(res, 'Conversation not found', 404);

    const updated = await prisma.tutorConversation.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title: String(title).trim().slice(0, 120) } : {}),
        ...(isPinned !== undefined ? { isPinned: Boolean(isPinned) } : {}),
        ...(isArchived !== undefined ? { isArchived: Boolean(isArchived) } : {}),
        ...(mode !== undefined ? { mode: String(mode) } : {}),
      },
    });

    return sendSuccess(res, updated, 'Conversation updated');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update conversation', 500);
  }
}

export async function deleteConversation(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const { id } = req.params;

    const existing = await prisma.tutorConversation.findFirst({
      where: { id, studentId: effectiveUserId },
    });
    if (!existing) return sendError(res, 'Conversation not found', 404);

    await prisma.tutorConversation.delete({ where: { id } });
    return sendSuccess(res, null, 'Conversation deleted');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to delete conversation', 500);
  }
}

// ─── 4. Student Document & Image Upload ─────────────────────────────────────
export async function uploadTutorFile(req: AuthRequest, res: Response) {
  try {
    const file = req.file;
    if (!file) {
      return sendError(res, 'No file uploaded. Please attach a PDF, DOCX, TXT, MD, or Image file.', 400);
    }

    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const parsed = await parseDocumentBuffer(file.buffer, file.originalname, file.mimetype);

    let storageUrl: string | null = null;
    const safeFileName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `ai-uploads/${effectiveUserId}/${Date.now()}_${safeFileName}`;

    // Attempt Supabase storage upload silently; works seamlessly even offline/local
    const uploadRes = await supabaseStorage.uploadFile('student-uploads', storagePath, file.buffer, file.mimetype);
    if (uploadRes.success) {
      storageUrl = supabaseStorage.getPublicUrl('student-uploads', storagePath);
    }

    let linkedDocId: string | null = null;
    if (parsed.contentType !== 'IMAGE' && parsed.text.length >= 30) {
      const ingestRes = await vectorSearchService.ingestDocument({
        title: file.originalname,
        category: String(req.body.category || 'General Academics'),
        subCategory: 'Student Upload',
        difficulty: 'Intermediate',
        sourceType: 'STUDENT_DOC',
        scope: 'STUDENT_PRIVATE',
        ownerId: effectiveUserId,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        storageUrl: storageUrl || undefined,
        pages: parsed.pages,
        uploadedById: effectiveUserId,
        metadata: parsed.metadata,
      });
      linkedDocId = ingestRes.document.id;
    }

    const attachment = await prisma.tutorAttachment.create({
      data: {
        studentId: effectiveUserId,
        conversationId: req.body.conversationId || null,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        storagePath,
        storageUrl,
        contentType: parsed.contentType,
        extractedText: parsed.text.slice(0, 50000),
        summary: parsed.text ? parsed.text.slice(0, 300) : null,
        pageCount: parsed.pageCount,
        metadataJson: JSON.stringify({
          ...parsed.metadata,
          hasInjectionWarning: parsed.hasInjectionWarning,
          detectedInjectionPatterns: parsed.detectedInjectionPatterns,
        }),
        documentId: linkedDocId,
        status: parsed.needsOcr ? 'NEEDS_OCR' : 'READY',
      },
    });

    return sendSuccess(res, attachment, 'File uploaded and processed successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'File upload failed', 400);
  }
}

// ─── 5. Message Feedback ────────────────────────────────────────────────────
export async function submitTutorFeedback(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const { messageId, rating, category, comment } = req.body;

    if (!messageId || !['UP', 'DOWN'].includes(String(rating).toUpperCase())) {
      return sendError(res, 'messageId and rating (UP or DOWN) are required', 400);
    }

    const msg = await prisma.tutorMessage.findUnique({
      where: { id: messageId },
      include: { conversation: { select: { studentId: true } } },
    });

    if (!msg || msg.conversation.studentId !== effectiveUserId) {
      return sendError(res, 'Message not found or unauthorized', 404);
    }

    const fb = await prisma.tutorFeedback.upsert({
      where: { messageId },
      update: {
        rating: String(rating).toUpperCase(),
        category: category || null,
        comment: comment || null,
      },
      create: {
        messageId,
        studentId: effectiveUserId,
        rating: String(rating).toUpperCase(),
        category: category || null,
        comment: comment || null,
      },
    });

    return sendSuccess(res, fb, 'Feedback recorded');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to record feedback', 500);
  }
}

// ─── 6. Student Context, Adaptive Recommendations & Memory Management ────────
export async function getStudentAiContext(req: AuthRequest, res: Response) {
  try {
    const snapshot = await adaptiveLearningService.refreshAndGetStudentSnapshot(req.user!.id, req.user?.email);
    return sendSuccess(res, snapshot);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve student learning context', 500);
  }
}

export async function updateStudentLearningMemory(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const { preferredDifficulty, preferredStyle, learningGoals, targetCompanies, dailyStudyMinutes } = req.body;

    const updated = await prisma.studentLearningProfile.upsert({
      where: { studentId: effectiveUserId },
      update: {
        ...(preferredDifficulty ? { preferredDifficulty } : {}),
        ...(preferredStyle ? { preferredStyle } : {}),
        ...(Array.isArray(learningGoals) ? { learningGoalsJson: JSON.stringify(learningGoals) } : {}),
        ...(Array.isArray(targetCompanies) ? { targetCompaniesJson: JSON.stringify(targetCompanies) } : {}),
        ...(dailyStudyMinutes ? { dailyStudyMinutes: Number(dailyStudyMinutes) } : {}),
      },
      create: {
        studentId: effectiveUserId,
        preferredDifficulty: preferredDifficulty || 'Beginner',
        preferredStyle: preferredStyle || 'StepByStep',
        learningGoalsJson: JSON.stringify(learningGoals || []),
        targetCompaniesJson: JSON.stringify(targetCompanies || []),
        dailyStudyMinutes: Number(dailyStudyMinutes) || 60,
      },
    });

    return sendSuccess(res, updated, 'Learning preferences updated');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update learning preferences', 500);
  }
}

export async function getRecommendations(req: AuthRequest, res: Response) {
  try {
    const snapshot = await adaptiveLearningService.refreshAndGetStudentSnapshot(req.user!.id, req.user?.email);
    return sendSuccess(res, {
      recommendations: snapshot.recommendations,
      weakTopics: snapshot.weakTopics,
      metrics: snapshot.metrics,
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to compute recommendations', 500);
  }
}

export async function updateRecommendationStatus(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const { id } = req.params;
    const { isDismissed, isCompleted } = req.body;

    const rec = await prisma.learningRecommendation.findFirst({
      where: { id, studentId: effectiveUserId },
    });
    if (!rec) return sendError(res, 'Recommendation not found', 404);

    const updated = await prisma.learningRecommendation.update({
      where: { id },
      data: {
        ...(isDismissed !== undefined ? { isDismissed: Boolean(isDismissed) } : {}),
        ...(isCompleted !== undefined ? { isCompleted: Boolean(isCompleted) } : {}),
      },
    });
    return sendSuccess(res, updated);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update recommendation', 500);
  }
}

// ─── 7. Practice Questions & Evaluation ─────────────────────────────────────
export async function generateOrFetchPractice(req: AuthRequest, res: Response) {
  try {
    const exec = await agentToolsService.executeTool('generate_practice_questions', req.body || {}, {
      userId: req.user!.id,
      userRole: req.user!.role,
      email: req.user?.email,
    });
    if (!exec.success) return sendError(res, exec.summary, 400);
    return sendSuccess(res, exec.data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to load practice questions', 500);
  }
}

export async function evaluatePracticeOption(req: AuthRequest, res: Response) {
  try {
    const exec = await agentToolsService.executeTool('evaluate_student_answer', req.body || {}, {
      userId: req.user!.id,
      userRole: req.user!.role,
      email: req.user?.email,
    });
    if (!exec.success) return sendError(res, exec.summary, 400);
    return sendSuccess(res, exec.data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to evaluate answer', 500);
  }
}

// ─── 8. Notes & Universal Bookmarks ─────────────────────────────────────────
export async function listStudentNotes(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const notes = await prisma.studentLearningNote.findMany({
      where: { studentId: effectiveUserId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return sendSuccess(res, notes);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to load notes', 500);
  }
}

export async function createStudentNote(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const { title, content, category, topic, sourceMessageId, tags } = req.body;
    if (!title || !content) return sendError(res, 'title and content are required', 400);

    const note = await prisma.studentLearningNote.create({
      data: {
        studentId: effectiveUserId,
        title: String(title).trim().slice(0, 200),
        content: String(content).trim(),
        category: category || null,
        topic: topic || null,
        sourceMessageId: sourceMessageId || null,
        tagsJson: JSON.stringify(Array.isArray(tags) ? tags : []),
      },
    });
    return sendSuccess(res, note, 'Learning note saved', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to save note', 500);
  }
}

export async function deleteStudentNote(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const note = await prisma.studentLearningNote.findFirst({
      where: { id: req.params.id, studentId: effectiveUserId },
    });
    if (!note) return sendError(res, 'Note not found', 404);
    await prisma.studentLearningNote.delete({ where: { id: note.id } });
    return sendSuccess(res, null, 'Note deleted');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to delete note', 500);
  }
}

export async function listStudentBookmarks(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const items = await prisma.studentBookmark.findMany({
      where: { studentId: effectiveUserId },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, items);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch bookmarks', 500);
  }
}

export async function toggleUniversalBookmark(req: AuthRequest, res: Response) {
  try {
    const { effectiveUserId } = await resolveStudentDetails(req.user!.id, req.user?.email);
    const { itemType = 'AI_ANSWER', referenceId, title, content, category, topic, notes } = req.body;
    if (!referenceId || !title) return sendError(res, 'referenceId and title are required', 400);

    const existing = await prisma.studentBookmark.findUnique({
      where: {
        studentId_itemType_referenceId: {
          studentId: effectiveUserId,
          itemType,
          referenceId,
        },
      },
    });

    if (existing) {
      await prisma.studentBookmark.delete({ where: { id: existing.id } });
      return sendSuccess(res, { bookmarked: false });
    }

    const created = await prisma.studentBookmark.create({
      data: {
        studentId: effectiveUserId,
        itemType,
        referenceId,
        title: String(title).slice(0, 250),
        content: content ? String(content).slice(0, 8000) : null,
        category: category || null,
        topic: topic || null,
        notes: notes || null,
      },
    });
    return sendSuccess(res, { bookmarked: true, bookmark: created }, 'Bookmarked', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to toggle bookmark', 500);
  }
}

// ─── 9. Admin AI Knowledge Base & Monitoring Endpoints ──────────────────────
export async function adminListDocuments(req: AuthRequest, res: Response) {
  try {
    await ensureDefaultAiCategories();
    const docs = await prisma.knowledgeDocument.findMany({
      where: { scope: 'GLOBAL' },
      orderBy: { createdAt: 'desc' },
      include: {
        uploadedBy: { select: { name: true, email: true } },
      },
    });
    return sendSuccess(res, docs);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to list knowledge documents', 500);
  }
}

export async function adminUploadDocument(req: AuthRequest, res: Response) {
  try {
    const file = req.file;
    const { title, category = 'General Academics', subCategory, difficulty = 'Intermediate', textContent } = req.body;

    let pages;
    let fileName = 'manual_entry.md';
    let mimeType = 'text/markdown';
    let fileSize = 0;
    let sourceType = 'MARKDOWN';

    if (file) {
      const parsed = await parseDocumentBuffer(file.buffer, file.originalname, file.mimetype);
      pages = parsed.pages;
      fileName = file.originalname;
      mimeType = file.mimetype;
      fileSize = file.size;
      sourceType = parsed.contentType === 'TEXT' ? 'MARKDOWN' : parsed.contentType;
    } else if (textContent && String(textContent).trim().length >= 20) {
      pages = [{ pageNumber: 1, text: String(textContent).trim() }];
      fileSize = Buffer.byteLength(String(textContent));
    } else {
      return sendError(res, 'Upload a PDF, DOCX, TXT, or MD file (or supply textContent).', 400);
    }

    const ingestRes = await vectorSearchService.ingestDocument({
      title: title || fileName,
      category,
      subCategory: subCategory || undefined,
      difficulty,
      sourceType,
      scope: 'GLOBAL',
      fileName,
      mimeType,
      fileSize,
      pages,
      uploadedById: req.user?.id,
    });

    await logAuditEvent({
      userId: req.user?.id,
      action: 'AI_KNOWLEDGE_INGESTED',
      entityType: 'KNOWLEDGE_DOCUMENT',
      entityId: ingestRes.document.id,
      details: `Ingested "${ingestRes.document.title}" (${ingestRes.chunksCreated} chunks)`,
      ipAddress: req.ip,
    });

    return sendSuccess(res, ingestRes, 'Knowledge document ingested', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to ingest knowledge document', 400);
  }
}

export async function adminSyncPlatformKnowledge(req: AuthRequest, res: Response) {
  try {
    const summary = await syncPlatformKnowledgeToRag(req.user?.id);
    await logAuditEvent({
      userId: req.user?.id,
      action: 'AI_CURRICULUM_SYNCED',
      entityType: 'KNOWLEDGE_BASE',
      details: `Synchronized ${summary.length} CodeAssess knowledge modules to RAG index`,
      ipAddress: req.ip,
    });
    return sendSuccess(res, summary, 'Platform knowledge synchronized successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Platform knowledge sync failed', 500);
  }
}

export async function adminReindexDocument(req: AuthRequest, res: Response) {
  try {
    const result = await vectorSearchService.reindexDocument(req.params.id);
    return sendSuccess(res, result, 'Document embeddings rebuilt');
  } catch (err: any) {
    return sendError(res, err.message || 'Re-indexing failed', 400);
  }
}

export async function adminDeleteDocument(req: AuthRequest, res: Response) {
  try {
    await prisma.knowledgeDocument.delete({ where: { id: req.params.id } });
    return sendSuccess(res, null, 'Document deleted from RAG knowledge base');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to delete document', 500);
  }
}

export async function adminInspectRetrieval(req: AuthRequest, res: Response) {
  try {
    const {
      query,
      category,
      difficulty,
      topK = 6,
      minScore = 0.2,
      mode = 'week3_hybrid_rerank',
      enableRerank = true,
    } = req.body;
    if (!query || !String(query).trim()) {
      return sendError(res, 'query is required', 400);
    }
    const results = await vectorSearchService.hybridSearch({
      query: String(query),
      category: category && category !== 'All' ? String(category) : undefined,
      difficulty: difficulty && difficulty !== 'All' ? String(difficulty) : undefined,
      scope: 'GLOBAL',
      topK: Number(topK) || 6,
      minScore: Number(minScore) ?? 0.2,
      mode: mode === 'week1_baseline' ? 'week1_baseline' : 'week3_hybrid_rerank',
      enableRerank: enableRerank !== false,
    });
    const citationBundle = buildVerifiableCitations(results, Number(topK) || 6);
    return sendSuccess(res, {
      query,
      mode,
      enableRerank: enableRerank !== false,
      semanticEnabled: true,
      embeddingEngine: openAiService.getModels().embeddingModel,
      hitCount: results.length,
      results,
      citations: citationBundle.citations,
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Retrieval test failed', 500);
  }
}

export async function adminGetAiUsageAndLogs(req: AuthRequest, res: Response) {
  try {
    const [logs, feedbackRows, docStats, chunkCount, embeddedCount, categories] = await Promise.all([
      prisma.agentExecutionLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: { user: { select: { name: true, email: true, role: true } } },
      }),
      prisma.tutorFeedback.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.knowledgeDocument.count({ where: { scope: 'GLOBAL' } }),
      prisma.knowledgeChunk.count({ where: { document: { scope: 'GLOBAL' } } }),
      prisma.embedding.count(),
      prisma.aiKnowledgeCategory.findMany({ orderBy: { sortOrder: 'asc' } }),
    ]);

    const totalPromptTokens = logs.reduce((s, l) => s + l.promptTokens, 0);
    const totalCompletionTokens = logs.reduce((s, l) => s + l.completionTokens, 0);
    const totalEstimatedCostUsd = Math.round(logs.reduce((s, l) => s + l.estimatedCostUsd, 0) * 100000) / 100000;
    const errorCount = logs.filter((l) => !l.success).length;
    const upFeedback = feedbackRows.filter((f) => f.rating === 'UP').length;
    const downFeedback = feedbackRows.filter((f) => f.rating === 'DOWN').length;

    return sendSuccess(res, {
      config: openAiService.getConfigSummary(),
      knowledgeStats: {
        documents: docStats,
        chunks: chunkCount,
        embeddings: embeddedCount,
      },
      usageStats: {
        totalPromptTokens,
        totalCompletionTokens,
        totalTokens: totalPromptTokens + totalCompletionTokens,
        totalEstimatedCostUsd,
        recentLogCount: logs.length,
        errorCount,
        upFeedback,
        downFeedback,
      },
      categories,
      recentLogs: logs,
      recentFeedback: feedbackRows,
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch AI usage metrics', 500);
  }
}

export async function adminManageCategories(req: AuthRequest, res: Response) {
  try {
    if (req.method === 'GET') {
      await ensureDefaultAiCategories();
      const cats = await prisma.aiKnowledgeCategory.findMany({ orderBy: { sortOrder: 'asc' } });
      return sendSuccess(res, cats);
    }

    if (req.method === 'POST') {
      const { name, description } = req.body;
      if (!name) return sendError(res, 'Category name is required', 400);
      const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const created = await prisma.aiKnowledgeCategory.create({
        data: { name: String(name).trim(), slug, description: description || null },
      });
      return sendSuccess(res, created, 'Category added', 201);
    }

    if (req.method === 'PUT') {
      const { id } = req.params;
      const { name, description, isEnabled } = req.body;
      const updated = await prisma.aiKnowledgeCategory.update({
        where: { id },
        data: {
          ...(name !== undefined ? { name: String(name).trim() } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(isEnabled !== undefined ? { isEnabled: Boolean(isEnabled) } : {}),
        },
      });
      return sendSuccess(res, updated);
    }

    if (req.method === 'DELETE') {
      await prisma.aiKnowledgeCategory.delete({ where: { id: req.params.id } });
      return sendSuccess(res, null, 'Category removed');
    }

    return sendError(res, 'Unsupported method', 405);
  } catch (err: any) {
    return sendError(res, err.message || 'Category operation failed', 400);
  }
}

// ─── CodeAssess-SLM Bridge Endpoints (FastAPI + Fallback) ────────────────────
export async function slmHealth(req: AuthRequest, res: Response) {
  const data = await slmBridgeService.getHealth(req.user?.id || 'system');
  return sendSuccess(res, data);
}

export async function slmModelInfo(req: AuthRequest, res: Response) {
  const data = await slmBridgeService.getModelInfo(req.user?.id || 'system');
  return sendSuccess(res, data);
}

export async function slmExplainCode(req: AuthRequest, res: Response) {
  try {
    const { code, language, question } = req.body || {};
    if (!code || typeof code !== 'string') return sendError(res, 'code is required', 400);
    const data = await slmBridgeService.explainCode(req.user!.id, req.user?.email, { code, language, question });
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to explain code', 500);
  }
}

export async function slmDebugCode(req: AuthRequest, res: Response) {
  try {
    const { code, language, error_message, stdin } = req.body || {};
    if (!code || typeof code !== 'string') return sendError(res, 'code is required', 400);
    const data = await slmBridgeService.debugCode(req.user!.id, req.user?.email, { code, language, error_message, stdin });
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to debug code', 500);
  }
}

export async function slmGenerateCode(req: AuthRequest, res: Response) {
  try {
    const { prompt, language } = req.body || {};
    if (!prompt || typeof prompt !== 'string') return sendError(res, 'prompt is required', 400);
    const data = await slmBridgeService.generateCode(req.user!.id, req.user?.email, { prompt, language });
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to generate code', 500);
  }
}

export async function slmSolveAptitude(req: AuthRequest, res: Response) {
  try {
    const { question, category } = req.body || {};
    if (!question || typeof question !== 'string') return sendError(res, 'question is required', 400);
    const data = await slmBridgeService.solveAptitude(req.user!.id, req.user?.email, { question, category });
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to solve aptitude question', 500);
  }
}

export async function slmGeneratePractice(req: AuthRequest, res: Response) {
  try {
    const { domain, topic, difficulty, count } = req.body || {};
    const data = await slmBridgeService.generatePractice(req.user!.id, { domain, topic, difficulty, count });
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to generate practice', 500);
  }
}

export async function slmEvaluateAnswer(req: AuthRequest, res: Response) {
  try {
    const { question, student_answer, expected_answer, question_id, domain, topic } = req.body || {};
    if (!student_answer) return sendError(res, 'student_answer is required', 400);
    const data = await slmBridgeService.evaluateAnswer(req.user!.id, {
      question: question || '',
      student_answer,
      expected_answer,
      question_id,
      domain,
      topic,
    });
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to evaluate answer', 500);
  }
}

export async function slmEvaluateCode(req: AuthRequest, res: Response) {
  try {
    const { language, code, test_cases, topic } = req.body || {};
    if (!language || !code) return sendError(res, 'language and code are required', 400);
    const data = await slmBridgeService.evaluateCode(req.user!.id, { language, code, test_cases, topic });
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to evaluate code', 500);
  }
}

export async function slmGetLearningProgress(req: AuthRequest, res: Response) {
  try {
    const data = await slmBridgeService.getLearningProgress(req.user!.id, req.user?.email);
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch learning progress', 500);
  }
}

export async function slmListSavedExplanations(req: AuthRequest, res: Response) {
  try {
    const data = await slmBridgeService.listSavedExplanations(req.user!.id);
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch saved explanations', 500);
  }
}

export async function slmSaveExplanation(req: AuthRequest, res: Response) {
  try {
    const { title, domain, topic, content } = req.body || {};
    if (!title || !content) return sendError(res, 'title and content are required', 400);
    const data = await slmBridgeService.saveExplanation(req.user!.id, { title, domain, topic, content });
    return sendSuccess(res, data, 'Explanation saved', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to save explanation', 500);
  }
}

function inferWhiteboardCategory(question: string, hintCategory?: string):
  | 'quantitative_aptitude'
  | 'logical_reasoning'
  | 'verbal_ability'
  | 'data_interpretation'
  | 'programming'
  | 'general' {
  const txt = `${hintCategory || ''} ${question}`.toLowerCase();
  if (/(code|python|java|c\+\+|javascript|typescript|array|tree|graph|dp|dynamic programming|algorithm|stack|queue|linked list|dbms|sql|operating system|networking|tcp|udp|oop|recursion|sort|search)/.test(txt)) {
    return 'programming';
  }
  if (/(logic|syllogism|blood relation|seating|puzzle|direction|series|coding-decoding)/.test(txt)) {
    return 'logical_reasoning';
  }
  if (/(grammar|tense|modifier|subject-verb|synonym|antonym|verbal|english|preposition|idiom)/.test(txt)) {
    return 'verbal_ability';
  }
  if (/(data interpretation|bar graph|pie chart|line graph|table chart)/.test(txt)) {
    return 'data_interpretation';
  }
  if (/(percent|profit|loss|interest|train|speed|distance|time and work|ratio|probability|algebra|equation|derivative|integral|solve|calculate|math|number)/.test(txt)) {
    return 'quantitative_aptitude';
  }
  return 'general';
}

export async function explainQuestionAsVideo(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) return sendError(res, 'Unauthorized', 401);

    const { question, answerMarkdown, category, level, renderEngine } = req.body || {};
    if (!question || typeof question !== 'string' || question.trim().length < 2) {
      return sendError(res, 'question is required (min 2 characters)', 400);
    }
    const cleanQ = question.trim().slice(0, 4000);
    const safeLevel = level === 'intermediate' || level === 'advanced' ? level : 'beginner';
    const safeRenderEngine = renderEngine === 'fast_hd' || renderEngine === 'manim' ? renderEngine : 'auto';
    const wbCategory = inferWhiteboardCategory(cleanQ, typeof category === 'string' ? category : undefined);

    let resolvedMarkdown = typeof answerMarkdown === 'string' ? answerMarkdown.trim() : '';
    if (!resolvedMarkdown) {
      try {
        const intent = classifyStudentIntent(cleanQ, category ? { category: String(category) } : undefined, false);
        const ragHits = intent.needsRag
          ? await vectorSearchService.hybridSearch({ query: cleanQ, topK: 4 })
          : [];
        const { effectiveUserId } = await resolveStudentDetails(userId, req.user?.email);
        const gen = await localAiEngine.generateTurn({
          message: cleanQ,
          mode: 'EXPLAIN',
          intent,
          pageContext: category ? { category: String(category) } : undefined,
          ragHits,
          attachments: [],
          toolCtx: { userId: effectiveUserId, userRole: req.user?.role || 'STUDENT', email: req.user?.email },
        });
        if (gen?.content && !gen.content.includes('100% Free Built-in Zero-API-Key Mode')) {
          resolvedMarkdown = gen.content;
        }
      } catch (innerErr) {
        console.warn('Local answer pre-generation fallback in explainQuestionAsVideo:', innerErr);
      }
    } else if (resolvedMarkdown.includes('100% Free Built-in Zero-API-Key Mode')) {
      resolvedMarkdown = '';
    }

    const slmBase = (process.env.SLM_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
    const slmKey = getSlmInternalKey();
    const slugHash = cleanQ.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'question';

    const slmResp = await fetch(`${slmBase}/api/v1/video-jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-key': slmKey,
        'x-user-id': userId,
        'x-user-role': req.user?.role || 'STUDENT',
        ...(req.headers.authorization ? { Authorization: req.headers.authorization } : {}),
      },
      body: JSON.stringify({
        topic_id: `ai-${slugHash}`,
        topic: cleanQ.slice(0, 1000),
        category: wbCategory,
        level: safeLevel,
        language: 'English',
        mode: 'personalized',
        render_engine: safeRenderEngine,
        student_context: `AI Tutor custom explanation for: ${cleanQ.slice(0, 300)}`,
        question: cleanQ,
        answer_markdown: resolvedMarkdown ? resolvedMarkdown.slice(0, 15000) : undefined,
      }),
    });

    const slmJson: any = await slmResp.json().catch(() => ({}));
    if (!slmResp.ok) {
      return sendError(res, slmJson?.detail || slmJson?.message || 'Failed to schedule whiteboard video job', slmResp.status || 502);
    }

    return sendSuccess(
      res,
      {
        job: slmJson?.data || slmJson,
        category: wbCategory,
      },
      'Whiteboard video explanation queued',
      201
    );
  } catch (err: any) {
    console.error('explainQuestionAsVideo error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Failed to start video explanation'), 500);
  }
}

const OrchestrateRequestSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(8000),
  mode: z
    .enum(['EXPLAIN', 'STEP_BY_STEP', 'SHORTCUT', 'PRACTICE', 'HINT', 'TEST_ME', 'REVISION', 'INTERVIEW', 'DEBUG'])
    .optional(),
  conversationId: z.string().uuid().optional().nullable(),
  pageContext: z
    .object({
      category: z.string().max(150).optional(),
      chapter: z.string().max(200).optional(),
      topic: z.string().max(200).optional(),
      subtopic: z.string().max(200).optional(),
      lessonId: z.string().max(150).optional(),
      difficulty: z.string().max(60).optional(),
    })
    .optional(),
});

// ─── Centralized Multi-Agent Orchestrator & Tool Registry Inspection ─────────
export async function orchestrateAiRequest(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) return sendError(res, 'Unauthorized', 401);

    const parsed = OrchestrateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'Invalid orchestrate payload', 400, parsed.error.flatten());
    }

    const startTime = Date.now();
    const { message, mode = 'EXPLAIN', conversationId, pageContext } = parsed.data;

    let history: Array<{ role: string; content: string }> = [];
    if (conversationId) {
      const { effectiveUserId } = await resolveStudentDetails(userId, req.user?.email);
      const conv = await prisma.tutorConversation.findFirst({
        where: { id: conversationId, studentId: effectiveUserId },
      });
      if (!conv) {
        return sendError(res, 'Conversation not found or access denied', 404);
      }
      const msgs = await prisma.tutorMessage.findMany({
        where: { conversationId: conv.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });
      history = [...msgs].reverse().map((m) => ({ role: m.role, content: m.content }));
    }

    const coord = await agentCoordinator.coordinateTurn({
      userId,
      userRole: req.user!.role,
      email: req.user?.email,
      conversationId: conversationId || undefined,
      message,
      mode: mode as TeachingMode,
      pageContext,
      conversationHistory: history,
    });

    const validation = validateOrchestratorResponse(coord);
    const latencyMs = Date.now() - startTime;

    return sendSuccess(res, {
      classification: coord.classification,
      agentsExecuted: coord.agentsExecuted,
      prioritizedContextTiers: coord.prioritizedContext.tiers.map((t) => ({
        tier: t.tier,
        label: t.label,
        charLength: t.charLength,
        truncated: t.truncated,
      })),
      content: validation.sanitizedMarkdown,
      citations: validation.verifiedCitations,
      practiceBlocks: coord.practiceBlocks,
      videoJobs: coord.videoJobs,
      toolExecutions: coord.toolExecutions.map((t) => ({
        toolName: t.toolName,
        success: t.success,
        summary: t.summary,
        latencyMs: t.latencyMs,
      })),
      validation: {
        passed: validation.passed,
        checks: validation.checks,
        warnings: validation.warnings,
      },
      usage: {
        model: coord.modelUsed,
        promptTokens: coord.promptTokens,
        completionTokens: coord.completionTokens,
        latencyMs,
      },
    });
  } catch (err: any) {
    console.error('orchestrateAiRequest error:', err);
    return sendError(res, err.message || 'Orchestration failed', 500);
  }
}

export async function listOrchestratorTools(req: AuthRequest, res: Response) {
  const role = req.user?.role || 'STUDENT';
  const tools = toolRegistry.listToolMetadata(role);
  return sendSuccess(res, {
    total: tools.length,
    role,
    tools,
  });
}

// ─── Week 4: Student Learning Intelligence, Adaptive Practice & Study Plan ──
export async function getLearningIntelligence(req: AuthRequest, res: Response) {
  try {
    const requestedStudentId =
      typeof req.query.studentId === 'string' && req.query.studentId.trim()
        ? req.query.studentId.trim()
        : undefined;

    if (
      requestedStudentId &&
      req.user?.role === 'STUDENT' &&
      requestedStudentId !== req.user.id
    ) {
      return sendError(res, 'Forbidden: Cannot access another student learning intelligence.', 403);
    }

    const targetId = requestedStudentId || req.user!.id;
    const report = await buildLearningIntelligenceReport(targetId, req.user?.email);
    return sendSuccess(res, report);
  } catch (err: any) {
    console.error('getLearningIntelligence error:', err);
    return sendError(res, err.message || 'Failed to compute learning intelligence', 500);
  }
}

export async function createAdaptivePracticeSession(req: AuthRequest, res: Response) {
  try {
    const count = Math.min(Math.max(Number(req.body?.count) || 6, 2), 15);
    const focusTopicId =
      typeof req.body?.focusTopicId === 'string' ? req.body.focusTopicId.trim() : undefined;

    const { effectiveUserId, topics } = await computeStudentConceptMastery(
      req.user!.id,
      req.user?.email
    );
    const weakDiagnostics = detectWeakTopics(topics);
    const session = await buildAdaptivePracticeSession({
      studentId: effectiveUserId,
      topics,
      weakDiagnostics,
      questionCount: count,
      focusTopicId,
    });
    return sendSuccess(res, session);
  } catch (err: any) {
    console.error('createAdaptivePracticeSession error:', err);
    return sendError(res, err.message || 'Failed to generate adaptive practice session', 500);
  }
}

export async function getPersonalizedStudyPlanEndpoint(req: AuthRequest, res: Response) {
  try {
    const dailyMinutes = req.query.dailyMinutes ? Number(req.query.dailyMinutes) : undefined;
    const { effectiveUserId, topics } = await computeStudentConceptMastery(
      req.user!.id,
      req.user?.email
    );
    const weakDiagnostics = detectWeakTopics(topics);
    const profile = await prisma.studentLearningProfile
      .findUnique({ where: { studentId: effectiveUserId } })
      .catch(() => null);
    let targetCompanies: string[] = [];
    try {
      targetCompanies = JSON.parse(profile?.targetCompaniesJson || '[]');
    } catch (_) {}

    const plan = await generatePersonalizedStudyPlan({
      studentId: effectiveUserId,
      topics,
      weakDiagnostics,
      dailyStudyMinutes: dailyMinutes || profile?.dailyStudyMinutes || 60,
      targetCompanies,
    });
    return sendSuccess(res, plan);
  } catch (err: any) {
    console.error('getPersonalizedStudyPlanEndpoint error:', err);
    return sendError(res, err.message || 'Failed to build personalized study plan', 500);
  }
}
