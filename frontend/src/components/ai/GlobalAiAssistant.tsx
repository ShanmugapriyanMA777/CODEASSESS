import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAiContext, TeachingMode } from '../../contexts/AiContext';
import { aiApi, TutorMessageDto, AiCitation, ToolBadge } from '../../services/aiApi';
import { AiMessageRenderer } from './AiMessageRenderer';
import { ComposerPlusMenu } from './ComposerPlusMenu';
import { SketchModal } from './SketchModal';
import { LibraryPickerModal } from './LibraryPickerModal';
import { AiVideoExplainModal } from './AiVideoExplainModal';
import {
  Sparkles,
  X,
  Send,
  Plus,
  Square,
  Maximize2,
  Trash2,
  Bot,
  AlertCircle,
  Loader2,
  FileText,
} from 'lucide-react';

export const GlobalAiAssistant: React.FC = () => {
  const navigate = useNavigate();
  const {
    pageContext,
    setPageContext,
    isAssistantOpen,
    setIsAssistantOpen,
    activeConversationId,
    setActiveConversationId,
    pendingPrompt,
    pendingMode,
    clearPendingPrompt,
  } = useAiContext();

  const [mode, setMode] = useState<TeachingMode>('EXPLAIN');
  const [messages, setMessages] = useState<TutorMessageDto[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [streamTools, setStreamTools] = useState<ToolBadge[]>([]);
  const [streamCitations, setStreamCitations] = useState<AiCitation[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [sketchOpen, setSketchOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [videoModal, setVideoModal] = useState<{
    open: boolean;
    question: string;
    answerMarkdown: string;
    autoStart: boolean;
  }>({ open: false, question: '', answerMarkdown: '', autoStart: false });
  const [activeTrackLabel, setActiveTrackLabel] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText, isAssistantOpen]);

  // Handle pending prompt launched from any lesson/practice page
  useEffect(() => {
    if (isAssistantOpen && pendingPrompt) {
      const m = pendingMode || mode;
      if (pendingMode) setMode(pendingMode);
      const q = pendingPrompt;
      clearPendingPrompt();
      void sendMessage(q, m);
    }
  }, [isAssistantOpen, pendingPrompt]);

  const sendMessage = async (textOverride?: string, modeOverride?: TeachingMode) => {
    const query = (textOverride ?? input).trim();
    if (!query || isStreaming) return;

    const chosenMode = modeOverride || mode;
    setErrorMsg(null);
    if (!textOverride) setInput('');

    const tempUserMsg: TutorMessageDto = {
      id: `local-${Date.now()}`,
      conversationId: activeConversationId || 'pending',
      role: 'user',
      content: query,
      mode: chosenMode,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    setIsStreaming(true);
    setStreamingText('');
    setStreamTools([]);
    setStreamCitations([]);
    setActiveTool(null);

    const controller = new AbortController();
    abortRef.current = controller;

    const attIds = attachments.map((a) => a.id);
    setAttachments([]);

    let accText = '';
    try {
      await aiApi.streamChat(
        {
          conversationId: activeConversationId,
          message: query,
          mode: chosenMode,
          pageContext,
          attachmentIds: attIds,
        },
        {
          onMeta: (meta) => {
            if (meta.conversationId) setActiveConversationId(meta.conversationId);
            if (meta.citations) setStreamCitations(meta.citations);
          },
          onToolStart: (toolName) => setActiveTool(toolName),
          onToolDone: (rec) => {
            setActiveTool(null);
            setStreamTools((prev) => [...prev, rec]);
          },
          onToken: (delta) => {
            accText += delta;
            setStreamingText(accText);
          },
          onDone: (payload) => {
            if (payload.conversationId) setActiveConversationId(payload.conversationId);
            setMessages((prev) => [...prev, payload.message]);
            setStreamingText('');
            setStreamTools([]);
            setStreamCitations([]);
          },
          onError: (err) => {
            setErrorMsg(err.message);
          },
        },
        controller.signal
      );
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setErrorMsg(err.message || 'Connection interrupted.');
      }
    } finally {
      setIsStreaming(false);
      setActiveTool(null);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    if (streamingText) {
      setMessages((prev) => [
        ...prev,
        {
          id: `stopped-${Date.now()}`,
          conversationId: activeConversationId || '',
          role: 'assistant',
          content: streamingText + '\n\n*(Stopped)*',
          createdAt: new Date().toISOString(),
        },
      ]);
      setStreamingText('');
    }
    setIsStreaming(false);
  };

  const uploadSingleFile = async (file: File) => {
    setUploading(true);
    setErrorMsg(null);
    try {
      const res = await aiApi.uploadFile(file, activeConversationId, pageContext?.category);
      if (res.success) {
        setAttachments((prev) => [...prev, res.data]);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'File upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadSingleFile(file);
  };

  const handleSaveAsNote = async (content: string, msgId?: string) => {
    try {
      await aiApi.createNote({
        title: pageContext?.topic ? `${pageContext.topic} Note` : 'AI Tutor Study Note',
        content,
        category: pageContext?.category,
        topic: pageContext?.topic,
        sourceMessageId: msgId,
      });
    } catch (_) {}
  };

  return (
    <>
      {/* Floating AI Assistant Button */}
      {!isAssistantOpen && (
        <button
          type="button"
          onClick={() => setIsAssistantOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-bold text-xs shadow-xl shadow-blue-600/30 transition transform hover:scale-105 cursor-pointer"
          title="Ask CodeAssess AI Tutor"
        >
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>Ask AI Tutor</span>
        </button>
      )}

      {/* Compact Floating Drawer */}
      {isAssistantOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-[94vw] sm:w-[430px] h-[610px] max-h-[85vh] bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black tracking-wide truncate">CodeAssess AI Tutor</div>
                <div className="text-[10px] text-sky-100 truncate">
                  {pageContext?.topic ? `Context: ${pageContext.topic}` : 'Universal Academic & Placement Mentor'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setActiveConversationId(null);
                  setErrorMsg(null);
                }}
                className="p-1.5 rounded-lg hover:bg-white/20 transition cursor-pointer"
                title="Clear compact chat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAssistantOpen(false);
                  navigate(
                    activeConversationId ? `/student/ai-tutor/${activeConversationId}` : '/student/ai-tutor'
                  );
                }}
                className="p-1.5 rounded-lg hover:bg-white/20 transition cursor-pointer"
                title="Open full AI Tutor page"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsAssistantOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/20 transition cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-gradient-to-b from-sky-50/40 via-white to-sky-50/20 dark:bg-slate-950">
            {messages.length === 0 && !isStreaming && (
              <div className="text-center py-6 px-3 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-sky-100 dark:bg-slate-800 text-blue-600 flex items-center justify-center mx-auto">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Ask anything across Aptitude, Coding, CS & Academics
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {pageContext?.topic
                      ? `Currently viewing: ${pageContext.topic}. Ask me to clarify concepts, shortcuts, or practice questions!`
                      : 'Upload PDFs/screenshots or ask step-by-step questions.'}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 pt-1">
                  {[
                    pageContext?.topic
                      ? `Explain ${pageContext.topic} with an easy real-life example`
                      : 'Explain percentage change shortcut with an example',
                    'Analyze my weak topics and suggest what to study next',
                    'Help me debug a Two Sum Python solution',
                  ].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="text-left text-[11px] px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:bg-sky-50 transition cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, msgIdx) => {
              const isUser = msg.role === 'user';
              let citations: AiCitation[] = [];
              let tools: ToolBadge[] = [];
              let blocks: any[] = [];
              try {
                if (msg.citationsJson) citations = JSON.parse(msg.citationsJson);
                if (msg.toolCallsJson) tools = JSON.parse(msg.toolCallsJson);
                if (msg.interactiveBlocksJson) blocks = JSON.parse(msg.interactiveBlocksJson);
              } catch (_) {}

              const prevUserQuestion =
                messages
                  .slice(0, msgIdx)
                  .reverse()
                  .find((m) => m.role === 'user')?.content ||
                pageContext?.topic ||
                'Concept Explanation';

              return (
                <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs ${
                      isUser
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    ) : (
                      <AiMessageRenderer
                        compact
                        messageId={msg.id}
                        content={msg.content}
                        citations={citations}
                        tools={tools}
                        interactiveQuestions={blocks}
                        initialFeedback={msg.feedback?.rating || null}
                        onSaveAsNote={handleSaveAsNote}
                        onGenerateVideo={(ans) =>
                          setVideoModal({
                            open: true,
                            question: prevUserQuestion,
                            answerMarkdown: ans,
                            autoStart: true,
                          })
                        }
                      />
                    )}
                  </div>
                </div>
              );
            })}

            {isStreaming && (
              <div className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 shadow-xs">
                  {activeTool && (
                    <div className="flex items-center gap-1.5 text-[11px] text-blue-600 font-semibold mb-1.5">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Running {activeTool.replace(/_/g, ' ')}...</span>
                    </div>
                  )}
                  <AiMessageRenderer
                    compact
                    isStreaming
                    content={streamingText}
                    citations={streamCitations}
                    tools={streamTools}
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Bar with + Action Menu */}
          <div className="p-3 border-t border-sky-100 dark:border-slate-800 bg-white dark:bg-slate-900 relative">
            <ComposerPlusMenu
              compact
              isOpen={plusMenuOpen}
              onClose={() => setPlusMenuOpen(false)}
              activeMode={mode}
              onSelectMode={(m) => setMode(m)}
              onTriggerFileUpload={() => fileInputRef.current?.click()}
              onOpenLibrary={() => setLibraryOpen(true)}
              onOpenSketch={() => setSketchOpen(true)}
              onOpenVideoGenerator={() =>
                setVideoModal({
                  open: true,
                  question: input.trim() || pageContext?.topic || '',
                  answerMarkdown: '',
                  autoStart: false,
                })
              }
              onApplyPromptTemplate={(txt, m) => {
                if (m) setMode(m);
                setInput((prev) => (prev ? `${txt}${prev}` : txt));
                inputRef.current?.focus();
              }}
              onSelectTrack={(ctx, label) => {
                setPageContext(ctx);
                setActiveTrackLabel(label || null);
              }}
              activeTrackLabel={activeTrackLabel}
            />

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
              onChange={handleFileUpload}
              className="hidden"
            />

            {(attachments.length > 0 || mode !== 'EXPLAIN' || activeTrackLabel) && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {mode !== 'EXPLAIN' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[10px] font-bold text-indigo-700">
                    <span>{mode.replace(/_/g, ' ')}</span>
                    <button type="button" onClick={() => setMode('EXPLAIN')} className="hover:text-rose-600 cursor-pointer">
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {activeTrackLabel && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-100 border border-sky-200 text-[10px] font-bold text-blue-700">
                    <span>{activeTrackLabel}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTrackLabel(null);
                        setPageContext(null);
                      }}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {attachments.map((att) => (
                  <span
                    key={att.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-semibold text-slate-700"
                  >
                    <FileText className="w-3 h-3 text-blue-600" />
                    <span className="truncate max-w-[140px]">{att.fileName}</span>
                    <button
                      type="button"
                      onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-end gap-1.5 rounded-2xl border border-sky-200 dark:border-slate-700 bg-sky-50/30 focus-within:bg-white focus-within:border-blue-400 px-2 py-1.5 transition">
              <button
                type="button"
                onClick={() => setPlusMenuOpen((p) => !p)}
                disabled={uploading}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer flex-shrink-0 ${
                  plusMenuOpen ? 'bg-blue-600 text-white rotate-45' : 'bg-white text-blue-600 border border-sky-200 hover:bg-sky-50'
                }`}
                title="Add files, sketch, library & AI tools (+)"
              >
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-4 h-4 stroke-[2.5]" />}
              </button>

              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask anything or click + for tools..."
                className="composer-input flex-1 resize-none px-2 py-1.5 text-xs bg-transparent focus:outline-none max-h-24"
              />

              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition cursor-pointer flex-shrink-0"
                  title="Stop generation"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void sendMessage()}
                  disabled={!input.trim()}
                  className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-35 text-white flex items-center justify-center transition cursor-pointer flex-shrink-0"
                  title="Send"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <SketchModal
        isOpen={sketchOpen}
        onClose={() => setSketchOpen(false)}
        onAttachSketch={(f) => void uploadSingleFile(f)}
      />
      <LibraryPickerModal
        isOpen={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onUseReference={(txt) => {
          setInput(txt);
          inputRef.current?.focus();
        }}
      />
      <AiVideoExplainModal
        isOpen={videoModal.open}
        onClose={() => setVideoModal((p) => ({ ...p, open: false }))}
        initialQuestion={videoModal.question}
        initialAnswerMarkdown={videoModal.answerMarkdown}
        initialCategory={pageContext?.category}
        autoStart={videoModal.autoStart}
      />
    </>
  );
};
