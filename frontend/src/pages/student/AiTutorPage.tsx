import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAiContext, TeachingMode, AiPageContext } from '../../contexts/AiContext';
import {
  aiApi,
  TutorConversationDto,
  TutorMessageDto,
  AiCitation,
  ToolBadge,
} from '../../services/aiApi';
import { AiMessageRenderer } from '../../components/ai/AiMessageRenderer';
import { ComposerPlusMenu } from '../../components/ai/ComposerPlusMenu';
import { SketchModal } from '../../components/ai/SketchModal';
import { LibraryPickerModal } from '../../components/ai/LibraryPickerModal';
import { AiVideoExplainModal } from '../../components/ai/AiVideoExplainModal';
import {
  Sparkles,
  Plus,
  Search,
  Trash2,
  Edit2,
  Send,
  Square,
  Bot,
  Code2,
  Calculator,
  History,
  Bookmark,
  TrendingUp,
  Check,
  X,
  Loader2,
  AlertCircle,
  FileText,
  ArrowRight,
  Menu,
  SlidersHorizontal,
  Copy,
  MessageSquare,
  Video,
} from 'lucide-react';

type NavSection =
  | 'AI_TUTOR'
  | 'PROGRAMMING_TUTOR'
  | 'APTITUDE_TUTOR'
  | 'CHAT_HISTORY'
  | 'SAVED_EXPLANATIONS'
  | 'LEARNING_PROGRESS';

const SIDEBAR_SECTIONS: {
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string }>;
  subtitle: string;
}[] = [
    { id: 'AI_TUTOR', label: 'AI Tutor', icon: Sparkles, subtitle: 'Universal Hybrid RAG & Reasoning Mentor' },
    { id: 'PROGRAMMING_TUTOR', label: 'Programming Tutor', icon: Code2, subtitle: 'DSA, Debugging, Python, Java, C++ & Core CS' },
    { id: 'APTITUDE_TUTOR', label: 'Aptitude Tutor', icon: Calculator, subtitle: 'Quantitative, Logical Reasoning, Verbal & DI' },
    { id: 'CHAT_HISTORY', label: 'Chat History', icon: History, subtitle: 'Search & resume all past study sessions' },
    { id: 'SAVED_EXPLANATIONS', label: 'Saved Explanations', icon: Bookmark, subtitle: 'Bookmarked answers & personal study notes' },
    { id: 'LEARNING_PROGRESS', label: 'Learning Progress', icon: TrendingUp, subtitle: 'Adaptive accuracy metrics & personalized roadmap' },
  ];

const SUGGESTIONS_BY_SECTION: Record<'AI_TUTOR' | 'PROGRAMMING_TUTOR' | 'APTITUDE_TUTOR', { label: string; text: string; tag: string }[]> = {
  AI_TUTOR: [
    { label: 'Percentages Shortcut', tag: 'Aptitude', text: 'Explain successive percentage change with a daily life example and exam shortcut.' },
    { label: 'Two Sum Optimal', tag: 'DSA · Python', text: 'Explain Two Sum optimal hash map approach in Python and analyze time and space complexity.' },
    { label: 'DBMS Normalization', tag: 'Core CS', text: 'Teach 1NF, 2NF, 3NF, and BCNF in DBMS like I am a beginner with a clear table example.' },
    { label: 'Check My Progress', tag: 'Roadmap', text: 'Analyze my CodeAssess progress and weak topics, and create a focused 5-day study plan.' },
    { label: 'TCS NQT Prep', tag: 'Placement', text: 'What is the TCS NQT exam pattern and which topics should I prioritize first?' },
    { label: 'Train Math Solver', tag: 'Step-by-Step', text: 'Solve step-by-step: A train 240m long passes a pole in 16s. How long to cross a 420m platform?' },
  ],
  PROGRAMMING_TUTOR: [
    { label: 'Two Sum Hash Map', tag: 'Arrays', text: 'Explain Two Sum optimal hash map approach in Python and analyze time and space complexity.' },
    { label: 'Binary Search Edge Cases', tag: 'Searching', text: 'Teach Binary Search with mid overflow formula and common off-by-one bugs.' },
    { label: '0/1 Knapsack DP', tag: 'Dynamic Prog', text: 'Explain 0/1 Knapsack Dynamic Programming state transitions with Python code.' },
    { label: 'Big-O Cheat Sheet', tag: 'Complexity', text: 'Give a complete Big-O complexity comparison table for sorting, trees, graphs, and hashing.' },
    { label: 'OS Deadlocks & Paging', tag: 'Systems', text: 'Explain the 4 Coffman deadlock conditions and how paging works in Operating Systems.' },
    { label: 'SQL JOINs & ACID', tag: 'DBMS', text: 'Compare INNER vs LEFT JOIN and explain ACID properties in DBMS.' },
  ],
  APTITUDE_TUTOR: [
    { label: 'Successive Discounts', tag: 'Quantitative', text: 'Solve step-by-step: Find the single equivalent discount for successive discounts of 20% and 15%.' },
    { label: 'Train & Platform', tag: 'Speed & Distance', text: 'Solve step-by-step: A train 240m long passes a pole in 16s. How long to cross a 420m platform?' },
    { label: 'Bayes Theorem Guide', tag: 'Probability', text: 'Explain Bayes Theorem with an easy diagnostic test worked example.' },
    { label: 'Logical Coding-Decoding', tag: 'Reasoning', text: 'Teach all 5 Coding-Decoding letter shifting rules and reverse alphabet shortcuts.' },
    { label: 'Subject-Verb Agreement', tag: 'Verbal', text: 'What is the error in this sentence: neither he nor his friends was there?' },
    { label: 'Percentages Practice Quiz', tag: 'Quiz Mode', text: 'Give me interactive practice questions on Quantitative Aptitude percentages.' },
  ],
};

export const AiTutorPage: React.FC = () => {
  const { conversationId: routeConvId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const { pageContext, setPageContext, activeConversationId, setActiveConversationId } = useAiContext();

  const [activeSection, setActiveSection] = useState<NavSection>('AI_TUTOR');
  const [conversations, setConversations] = useState<TutorConversationDto[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentConvId, setCurrentConvId] = useState<string | null>(routeConvId || activeConversationId || null);
  const [messages, setMessages] = useState<TutorMessageDto[]>([]);
  const [mode, setMode] = useState<TeachingMode>('EXPLAIN');
  const [activeTrackLabel, setActiveTrackLabel] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [streamTools, setStreamTools] = useState<ToolBadge[]>([]);
  const [streamCitations, setStreamCitations] = useState<AiCitation[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<{
    configured: boolean;
    requiresApiKey?: boolean;
    provider?: string;
    chatModel: string;
  } | null>(null);

  // Composer "+" menu, sketch pad & library modals
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [sketchOpen, setSketchOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [videoModal, setVideoModal] = useState<{
    open: boolean;
    question: string;
    answerMarkdown: string;
    autoStart: boolean;
  }>({ open: false, question: '', answerMarkdown: '', autoStart: false });

  // Rename state
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  // Student snapshot & saved library
  const [studentSnapshot, setStudentSnapshot] = useState<any | null>(null);
  const [learningIntel, setLearningIntel] = useState<any | null>(null);
  const [notes, setNotes] = useState<any[]>([]);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const loadConversations = async (q = searchQuery) => {
    try {
      const res = await aiApi.listConversations(q);
      if (res.success) setConversations(res.data);
    } catch (_) { }
  };

  const loadStudentMemory = async () => {
    try {
      const [ctxRes, notesRes, bmRes, statusRes, intelRes] = await Promise.all([
        aiApi.getStudentContext(),
        aiApi.listNotes(),
        aiApi.listBookmarks(),
        aiApi.getStatus(),
        aiApi.getLearningIntelligence().catch(() => ({ success: false, data: null })),
      ]);
      if (ctxRes.success) setStudentSnapshot(ctxRes.data);
      if (notesRes.success) setNotes(notesRes.data);
      if (bmRes.success) setBookmarks(bmRes.data);
      if (statusRes.success) setAiStatus(statusRes.data);
      if (intelRes?.success) setLearningIntel(intelRes.data);
    } catch (_) { }
  };

  const loadConversationMessages = async (id: string) => {
    try {
      const res = await aiApi.getConversation(id);
      if (res.success) {
        setMessages(res.data.messages || []);
        if (res.data.mode) setMode(res.data.mode as TeachingMode);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to load conversation');
    }
  };

  useEffect(() => {
    void loadConversations();
    void loadStudentMemory();
  }, []);

  useEffect(() => {
    if (routeConvId) {
      setCurrentConvId(routeConvId);
      setActiveConversationId(routeConvId);
      setActiveSection('AI_TUTOR');
      void loadConversationMessages(routeConvId);
    }
  }, [routeConvId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  const handleSelectSection = (sec: NavSection) => {
    setActiveSection(sec);
    setMobileHistoryOpen(false);
    if (sec === 'PROGRAMMING_TUTOR') {
      setActiveTrackLabel('Programming & DSA');
      setPageContext({ category: 'Programming & DSA', topic: 'Algorithms, Code & Complexity', difficulty: 'Intermediate' });
      setMode('EXPLAIN');
    } else if (sec === 'APTITUDE_TUTOR') {
      setActiveTrackLabel('Quantitative & Reasoning');
      setPageContext({ category: 'Quantitative Aptitude', topic: 'Aptitude & Logical Reasoning', difficulty: 'Intermediate' });
      setMode('STEP_BY_STEP');
    } else if (sec === 'AI_TUTOR') {
      setActiveTrackLabel(null);
      setPageContext(null);
    } else if (sec === 'SAVED_EXPLANATIONS' || sec === 'LEARNING_PROGRESS') {
      void loadStudentMemory();
    } else if (sec === 'CHAT_HISTORY') {
      void loadConversations();
    }
  };

  const handleNewChat = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setCurrentConvId(null);
    setActiveConversationId(null);
    setMessages([]);
    setStreamingText('');
    setErrorMsg(null);
    setMobileHistoryOpen(false);
    if (activeSection === 'CHAT_HISTORY' || activeSection === 'SAVED_EXPLANATIONS' || activeSection === 'LEARNING_PROGRESS') {
      setActiveSection('AI_TUTOR');
    }
    navigate('/student/ai-tutor');
  };

  const handleSelectConversation = (id: string) => {
    setCurrentConvId(id);
    setActiveConversationId(id);
    setActiveSection('AI_TUTOR');
    setMobileHistoryOpen(false);
    navigate(`/student/ai-tutor/${id}`);
  };

  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await aiApi.deleteConversation(id);
      if (currentConvId === id) {
        handleNewChat();
      }
      await loadConversations();
    } catch (_) { }
  };

  const handleSaveRename = async (id: string) => {
    if (!renameText.trim()) {
      setRenamingId(null);
      return;
    }
    try {
      await aiApi.updateConversation(id, { title: renameText.trim() });
      setRenamingId(null);
      await loadConversations();
    } catch (_) { }
  };

  const handleSend = async (promptOverride?: string, modeOverride?: TeachingMode) => {
    const query = (promptOverride ?? input).trim();
    if (!query || isStreaming) return;

    const chosenMode = modeOverride || mode;
    if (modeOverride) setMode(modeOverride);
    if (activeSection === 'CHAT_HISTORY' || activeSection === 'SAVED_EXPLANATIONS' || activeSection === 'LEARNING_PROGRESS') {
      setActiveSection('AI_TUTOR');
    }

    setErrorMsg(null);
    if (!promptOverride) setInput('');

    const localUserMsg: TutorMessageDto = {
      id: `local-${Date.now()}`,
      conversationId: currentConvId || 'pending',
      role: 'user',
      content: query,
      mode: chosenMode,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, localUserMsg]);
    setIsStreaming(true);
    setStreamingText('');
    setActiveTool(null);
    setStreamTools([]);
    setStreamCitations([]);

    const attIds = attachments.map((a) => a.id);
    setAttachments([]);

    const controller = new AbortController();
    abortRef.current = controller;

    let accText = '';
    try {
      await aiApi.streamChat(
        {
          conversationId: currentConvId,
          message: query,
          mode: chosenMode,
          pageContext,
          attachmentIds: attIds,
        },
        {
          onMeta: (meta) => {
            if (meta.conversationId && !currentConvId) {
              setCurrentConvId(meta.conversationId);
              setActiveConversationId(meta.conversationId);
            }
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
            setMessages((prev) => [...prev, payload.message]);
            setStreamingText('');
            setStreamTools([]);
            setStreamCitations([]);
            if (payload.conversationId) {
              setCurrentConvId(payload.conversationId);
              setActiveConversationId(payload.conversationId);
            }
            void loadConversations();
            void loadStudentMemory();
          },
          onError: (err) => {
            setErrorMsg(err.message);
          },
        },
        controller.signal
      );
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setErrorMsg(err.message || 'Streaming error occurred.');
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
          conversationId: currentConvId || '',
          role: 'assistant',
          content: streamingText + '\n\n*(Generation stopped)*',
          createdAt: new Date().toISOString(),
        },
      ]);
      setStreamingText('');
    }
    setIsStreaming(false);
  };

  const handleRetryLast = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) void handleSend(lastUser.content);
  };

  const uploadSingleFile = async (file: File) => {
    setUploading(true);
    setErrorMsg(null);
    try {
      const res = await aiApi.uploadFile(file, currentConvId, pageContext?.category);
      if (res.success) {
        setAttachments((prev) => [...prev, res.data]);
        showToast(`Attached "${file.name}" (${res.data.pageCount} pg)`);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadSingleFile(file);
  };

  const handleSaveNote = async (content: string, messageId?: string) => {
    try {
      await aiApi.createNote({
        title: pageContext?.topic ? `${pageContext.topic} Explanation` : 'AI Tutor Study Note',
        content,
        category: pageContext?.category || 'General Academics',
        topic: pageContext?.topic || undefined,
        sourceMessageId: messageId,
      });
      await loadStudentMemory();
      showToast('Saved to Learning Notes');
    } catch (_) { }
  };

  const handleBookmarkAnswer = async (content: string, messageId?: string) => {
    try {
      await aiApi.toggleBookmark({
        itemType: 'AI_ANSWER',
        referenceId: messageId || `msg-${Date.now()}`,
        title: content.split('\n')[0].replace(/[#*]/g, '').slice(0, 90) || 'Saved AI Answer',
        content,
        category: pageContext?.category,
        topic: pageContext?.topic,
      });
      await loadStudentMemory();
      showToast('Bookmarked for revision');
    } catch (_) { }
  };

  const isChatView =
    activeSection === 'AI_TUTOR' ||
    activeSection === 'PROGRAMMING_TUTOR' ||
    activeSection === 'APTITUDE_TUTOR';

  const currentSectionMeta =
    SIDEBAR_SECTIONS.find((s) => s.id === activeSection) || SIDEBAR_SECTIONS[0];

  const promptCards =
    activeSection === 'PROGRAMMING_TUTOR'
      ? SUGGESTIONS_BY_SECTION.PROGRAMMING_TUTOR
      : activeSection === 'APTITUDE_TUTOR'
        ? SUGGESTIONS_BY_SECTION.APTITUDE_TUTOR
        : SUGGESTIONS_BY_SECTION.AI_TUTOR;

  const LeftSidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 select-none">
      {/* Workspace Primary Navigation (Matches Reference Design) */}
      <div className="p-3.5 space-y-1">
        {SIDEBAR_SECTIONS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-[13px] transition-all duration-150 cursor-pointer text-left ${active
                ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white font-bold shadow-md shadow-blue-600/25'
                : 'text-slate-700 dark:text-slate-300 font-semibold hover:bg-sky-50/90 dark:hover:bg-slate-800 hover:text-blue-700'
                }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-slate-500'}`} />
              <span className="truncate">{item.label}</span>
              {item.id === 'SAVED_EXPLANATIONS' && notes.length + bookmarks.length > 0 && (
                <span
                  className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full font-bold ${active ? 'bg-white/20 text-white' : 'bg-sky-100 text-blue-700'
                    }`}
                >
                  {notes.length + bookmarks.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Divider + Outlined Pill CTA & Rounded Search (Matches Image 3) */}
      <div className="px-3.5 pt-3.5 pb-3 border-t border-sky-100 dark:border-slate-800 space-y-2.5">
        <button
          type="button"
          onClick={handleNewChat}
          className="w-full py-2.5 px-4 rounded-full border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-sky-50 hover:border-blue-300 text-blue-600 dark:text-sky-400 text-xs font-bold flex items-center justify-center gap-2 shadow-2xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.2]" />
          <span>New Study Conversation</span>
        </button>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              void loadConversations(e.target.value);
            }}
            placeholder="Search chats..."
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-full border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-400"
          />
        </div>
      </div>

      {/* Clean Chat Threads Feed */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
        {conversations.length === 0 ? (
          <p className="text-[11px] text-slate-400 text-center py-6">No saved chats yet.</p>
        ) : (
          conversations.map((c) => {
            const active = currentConvId === c.id && isChatView;
            return (
              <div
                key={c.id}
                onClick={() => handleSelectConversation(c.id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl cursor-pointer transition ${active
                  ? 'bg-sky-50/95 dark:bg-indigo-950/60 text-blue-800 dark:text-white border border-sky-200 dark:border-indigo-700'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-sky-50/60 dark:hover:bg-slate-800'
                  }`}
              >
                {renamingId === c.id ? (
                  <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
                    <input
                      autoFocus
                      value={renameText}
                      onChange={(e) => setRenameText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void handleSaveRename(c.id);
                      }}
                      className="flex-1 text-xs px-2.5 py-1 rounded-xl border border-blue-400 bg-white"
                    />
                    <button type="button" onClick={() => void handleSaveRename(c.id)} className="text-emerald-600 p-1 cursor-pointer">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-bold text-slate-800 dark:text-slate-100 truncate">
                        {c.title}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
                        {c.mode} • {c._count?.messages || 0} msgs
                      </div>
                    </div>
                    <div className="hidden group-hover:flex items-center gap-0.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRenamingId(c.id);
                          setRenameText(c.title);
                        }}
                        className="p-1 text-slate-400 hover:text-blue-600 rounded-lg cursor-pointer"
                        title="Rename"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => void handleDeleteConversation(c.id, e)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100vh-5.5rem)] flex rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-sky-200/90 dark:border-slate-800 shadow-sm relative">
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 px-4 py-2 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-lg animate-in fade-in duration-150">
          {toastMsg}
        </div>
      )}

      {/* Left Navigation + History Sidebar (Desktop) */}
      <aside className="hidden lg:flex flex-col w-72 border-r border-sky-100 dark:border-slate-800 flex-shrink-0">
        <LeftSidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileHistoryOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setMobileHistoryOpen(false)} />
          <div className="relative z-10 w-72 h-full bg-white dark:bg-slate-900 shadow-2xl">
            <LeftSidebarContent />
          </div>
        </div>
      )}

      {/* Spacious Single Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-sky-50/40 via-white to-sky-50/30 dark:bg-slate-950">
        {/* Clean Minimal Frosted Top Header */}
        <div className="px-5 py-3 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-sky-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-sky-200 text-slate-600 hover:bg-sky-50 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-500/20">
              <Bot className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm font-black text-slate-900 dark:text-white truncate">
                  {currentSectionMeta.label}
                </h1>
                {aiStatus && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{aiStatus.provider || 'Built-in AI Ready'}</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 truncate">{currentSectionMeta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeTrackLabel && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-sky-100/80 text-blue-700 border border-sky-200">
                <span>Track: {activeTrackLabel}</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTrackLabel(null);
                    setPageContext(null);
                  }}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Clear track filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={() =>
                setVideoModal({
                  open: true,
                  question: input.trim() || pageContext?.topic || '',
                  answerMarkdown: '',
                  autoStart: false,
                })
              }
              className="px-3 py-1.5 rounded-full bg-sky-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-sky-200 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
              title="Generate animated whiteboard video for any question"
            >
              <Video className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Whiteboard Video</span>
            </button>
            {!isChatView && (
              <button
                type="button"
                onClick={() => setActiveSection('AI_TUTOR')}
                className="px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Back to Chat</span>
              </button>
            )}
          </div>
        </div>

        {/* CONTENT VIEW 1: CHAT HISTORY ARCHIVE */}
        {activeSection === 'CHAT_HISTORY' && (
          <div key="sec-history" className="flex-1 overflow-y-auto p-6 animate-inside-out">
            <div className="max-w-4xl mx-auto space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Your Study Conversations</h2>
                  <p className="text-xs text-slate-500">Pick up any past problem or doubt exactly where you left off.</p>
                </div>
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Conversation</span>
                </button>
              </div>

              {conversations.length === 0 ? (
                <div className="p-12 rounded-3xl bg-white border border-sky-100 text-center space-y-2">
                  <MessageSquare className="w-8 h-8 text-blue-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">No conversations recorded yet</p>
                  <p className="text-xs text-slate-500">Start asking any Aptitude, Coding, or CS question in AI Tutor.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {conversations.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => handleSelectConversation(c.id)}
                      className="p-4 rounded-2xl bg-white border border-sky-200/80 hover:border-blue-400 hover:shadow-md transition cursor-pointer flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">{c.title}</div>
                        <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-500">
                          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-blue-700 font-bold text-[10px]">
                            {c.mode}
                          </span>
                          <span>{c._count?.messages || 0} messages</span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-blue-500 flex-shrink-0 mt-1" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CONTENT VIEW 2: SAVED EXPLANATIONS & NOTES */}
        {activeSection === 'SAVED_EXPLANATIONS' && (
          <div key="sec-saved" className="flex-1 overflow-y-auto p-6 animate-inside-out">
            <div className="max-w-4xl mx-auto space-y-6">
              <div>
                <h2 className="text-lg font-black text-slate-900">Saved Explanations, Notes & Bookmarks</h2>
                <p className="text-xs text-slate-500">Review your saved formulas, derivations, and important AI takeaways.</p>
              </div>

              {notes.length === 0 && bookmarks.length === 0 ? (
                <div className="p-12 rounded-3xl bg-white border border-sky-100 text-center space-y-2">
                  <Bookmark className="w-8 h-8 text-blue-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">Nothing saved yet</p>
                  <p className="text-xs text-slate-500">
                    Click <strong>Save Note</strong> or <strong>Save</strong> beneath any AI response to build your personal revision library.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {notes.map((n) => (
                    <div key={n.id} className="p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs space-y-2.5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-black text-blue-800">{n.title}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(n.content);
                                showToast('Copied note');
                              }}
                              className="p-1 text-slate-400 hover:text-blue-600 cursor-pointer"
                              title="Copy"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await aiApi.deleteNote(n.id);
                                await loadStudentMemory();
                                showToast('Note removed');
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-4 whitespace-pre-line leading-relaxed">
                          {n.content}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSend(`Quiz me with a practice problem based on: ${n.title}`, 'PRACTICE')}
                        className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer w-fit"
                      >
                        <span>Practice this topic</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {bookmarks.map((b) => (
                    <div key={b.id} className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-amber-900 truncate">{b.title}</span>
                        <Bookmark className="w-3.5 h-3.5 text-amber-600 fill-current flex-shrink-0" />
                      </div>
                      {b.content && <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{b.content}</p>}
                      <button
                        type="button"
                        onClick={() => void handleSend(`Give me a deeper shortcut and worked example for "${b.title}"`, 'SHORTCUT')}
                        className="text-[11px] font-bold text-amber-800 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Review in Tutor</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CONTENT VIEW 3: LEARNING PROGRESS & ADAPTIVE ROADMAP */}
        {activeSection === 'LEARNING_PROGRESS' && (
          <div key="sec-progress" className="flex-1 overflow-y-auto p-6 animate-inside-out">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Adaptive Learning Progress & Roadmap</h2>
                  <p className="text-xs text-slate-500">Live performance metrics synced with your CodeAssess assessments & practice attempts.</p>
                </div>
                {studentSnapshot && (
                  <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-2xl border border-sky-200">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                    <select
                      value={studentSnapshot.profile.preferredDifficulty}
                      onChange={async (e) => {
                        await aiApi.updateMemory({ preferredDifficulty: e.target.value });
                        await loadStudentMemory();
                        showToast('Learning preference updated');
                      }}
                      className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="Beginner">Beginner (Step-by-step basics)</option>
                      <option value="Intermediate">Intermediate (Balanced + Shortcuts)</option>
                      <option value="Advanced">Advanced (Placement Speed Focus)</option>
                    </select>
                  </div>
                )}
              </div>

              {studentSnapshot && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-sky-50 border border-blue-200 shadow-2xs">
                      <div className="text-2xl font-black text-blue-700">{learningIntel?.overallMastery ?? 0}%</div>
                      <div className="text-[11px] text-blue-800 font-bold mt-0.5">Overall Mastery</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-2xs">
                      <div className="text-2xl font-black text-blue-600">{studentSnapshot.metrics.aptitudeAccuracy}%</div>
                      <div className="text-[11px] text-slate-500 font-semibold mt-0.5">Aptitude Accuracy</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-2xs">
                      <div className="text-2xl font-black text-emerald-600">
                        {studentSnapshot.metrics.codingAccepted}/{studentSnapshot.metrics.codingSubmissions}
                      </div>
                      <div className="text-[11px] text-slate-500 font-semibold mt-0.5">Coding Solved</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-2xs">
                      <div className="text-2xl font-black text-indigo-600">{studentSnapshot.metrics.assessmentsCompleted}</div>
                      <div className="text-[11px] text-slate-500 font-semibold mt-0.5">Assessments Done</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-2xs">
                      <div className="text-2xl font-black text-violet-600">{studentSnapshot.metrics.savedNotesCount}</div>
                      <div className="text-[11px] text-slate-500 font-semibold mt-0.5">Study Notes Saved</div>
                    </div>
                  </div>

                  {learningIntel?.weakTopicDiagnostics?.length > 0 && (
                    <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase tracking-wider text-amber-900">
                          Adaptive Weak-Topic Diagnostics
                        </h3>
                        <Link to="/student/performance" className="text-[11px] font-bold text-blue-700 hover:underline">
                          Full Learning Dashboard →
                        </Link>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {learningIntel.weakTopicDiagnostics.slice(0, 4).map((wd: any) => (
                          <div key={wd.topicId} className="p-3 rounded-xl bg-white border border-amber-200/80 text-xs space-y-1">
                            <div className="font-bold text-slate-900 flex items-center justify-between">
                              <span>{wd.topic}</span>
                              <span className="text-[10px] text-amber-800">{wd.masteryScore}% mastery</span>
                            </div>
                            <p className="text-[11px] text-slate-600 leading-relaxed">{wd.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">Recommended Next Steps</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {studentSnapshot.recommendations.map((rec: any) => (
                        <div
                          key={rec.id}
                          className="p-4 rounded-2xl bg-white border border-sky-200 shadow-2xs flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-blue-800">
                                {rec.topic}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">{rec.suggestedDifficulty}</span>
                            </div>
                            <p className="text-xs font-bold text-slate-900">{rec.recommendedAction}</p>
                            <p className="text-[11px] text-slate-500 leading-relaxed">{rec.reason}</p>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-sky-50">
                            {rec.routeLink ? (
                              <Link to={rec.routeLink} className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1">
                                <span>Study Topic</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            ) : <span />}
                            <button
                              type="button"
                              onClick={() => void handleSend(`Help me practice ${rec.topic} at ${rec.suggestedDifficulty} level`, 'STEP_BY_STEP')}
                              className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold cursor-pointer"
                            >
                              Ask Tutor
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* CONTENT VIEW 4: CLEAN CHAT CANVAS + IMAGE-4 COMPOSER */}
        {isChatView && (
          <>
            <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
              {messages.length === 0 && !isStreaming ? (
                <div key={`welcome-${activeSection}`} className="max-w-3xl mx-auto py-8 space-y-7 animate-inside-out">
                  <div className="text-center space-y-3">
                    <div className="relative w-16 h-16 mx-auto">
                      <div className="absolute inset-0 rounded-2xl bg-blue-400/25 blur-xl" />
                      <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 text-white flex items-center justify-center shadow-lg shadow-blue-500/25">
                        <Sparkles className="w-8 h-8" />
                      </div>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                      {activeSection === 'PROGRAMMING_TUTOR'
                        ? 'Code, Debug & Master Algorithms'
                        : activeSection === 'APTITUDE_TUTOR'
                          ? 'Master Aptitude & Logical Reasoning'
                          : 'What would you like to learn today?'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                      Use the <strong>+</strong> menu below to attach files or sketches, pick Thinking mode, search your Study Library, or run guided placement quizzes — zero API key required.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {promptCards.map((sq) => (
                      <button
                        key={sq.label}
                        type="button"
                        onClick={() => void handleSend(sq.text)}
                        className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900 border border-sky-200/80 dark:border-slate-800 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-500/5 hover:-translate-y-0.5 text-left transition-all duration-150 cursor-pointer group flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-100/80 text-blue-700">
                            {sq.tag}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-blue-500 opacity-0 group-hover:opacity-100 transition" />
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">{sq.label}</div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                            {sq.text}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="max-w-3xl mx-auto space-y-5">
                  {messages.map((msg, msgIdx) => {
                    const isUser = msg.role === 'user';
                    let citations: AiCitation[] = [];
                    let tools: ToolBadge[] = [];
                    let blocks: any[] = [];
                    try {
                      if (msg.citationsJson) citations = JSON.parse(msg.citationsJson);
                      if (msg.toolCallsJson) tools = JSON.parse(msg.toolCallsJson);
                      if (msg.interactiveBlocksJson) blocks = JSON.parse(msg.interactiveBlocksJson);
                    } catch (_) { }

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
                          className={`max-w-[92%] md:max-w-[84%] rounded-3xl px-4 py-3.5 ${isUser
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-md shadow-md shadow-blue-600/15'
                            : 'bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-md shadow-xs'
                            }`}
                        >
                          {isUser ? (
                            <p className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          ) : (
                            <AiMessageRenderer
                              messageId={msg.id}
                              content={msg.content}
                              citations={citations}
                              tools={tools}
                              interactiveQuestions={blocks}
                              initialFeedback={msg.feedback?.rating || null}
                              onRetry={handleRetryLast}
                              onSaveAsNote={handleSaveNote}
                              onBookmark={handleBookmarkAnswer}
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
                      <div className="max-w-[92%] md:max-w-[84%] rounded-3xl rounded-bl-md px-4 py-3.5 bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 shadow-xs">
                        {activeTool && (
                          <div className="flex items-center gap-2 text-xs text-blue-600 font-bold mb-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Running {activeTool.replace(/_/g, ' ')}...</span>
                          </div>
                        )}
                        <AiMessageRenderer
                          isStreaming
                          content={streamingText}
                          citations={streamCitations}
                          tools={streamTools}
                        />
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong>Assistant Notice: </strong>
                        {errorMsg}
                      </div>
                    </div>
                  )}

                  <div ref={bottomRef} />
                </div>
              )}
            </div>

            {/* Super Sleek Centered Floating-Style Composer + Image-4 Plus Popover */}
            <div className="px-4 pb-4 pt-2 bg-gradient-to-t from-sky-50/80 via-white/70 to-transparent dark:bg-slate-900">
              <div className="max-w-3xl mx-auto relative">
                <ComposerPlusMenu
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

                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 shadow-xl shadow-sky-900/5 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition px-3.5 py-2.5 space-y-2">
                  {/* Pending Attachments & Active Mode Chips */}
                  {(attachments.length > 0 || mode !== 'EXPLAIN') && (
                    <div className="flex flex-wrap items-center gap-1.5 px-1">
                      {mode !== 'EXPLAIN' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-700">
                          <span>Mode: {mode.replace(/_/g, ' ')}</span>
                          <button
                            type="button"
                            onClick={() => setMode('EXPLAIN')}
                            className="hover:text-rose-600 cursor-pointer"
                            title="Reset to default Explain mode"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      )}

                      {attachments.map((att) => (
                        <div
                          key={att.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-semibold text-slate-700"
                        >
                          <FileText className="w-3 h-3 text-blue-600" />
                          <span className="max-w-[160px] truncate">{att.fileName}</span>
                          <span className="text-[10px] text-slate-400">({att.pageCount} pg)</span>
                          <button
                            type="button"
                            onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-end gap-2">
                    {/* "+" Button opening Image-4 Rich Action Menu */}
                    <button
                      type="button"
                      onClick={() => setPlusMenuOpen((p) => !p)}
                      disabled={uploading}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer flex-shrink-0 border ${plusMenuOpen
                        ? 'bg-blue-600 text-white border-blue-600 rotate-45 shadow-md'
                        : 'bg-sky-50 hover:bg-sky-100 text-blue-600 border-sky-200'
                        }`}
                      title="Open AI Tools, Files, Sketch & Modes (+)"
                    >
                      {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4 stroke-[2.5]" />}
                    </button>

                    <textarea
                      ref={inputRef}
                      rows={1}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void handleSend();
                        }
                      }}
                      placeholder="Ask anything — math, code, PDFs, formulas or study plans..."
                      className="composer-input flex-1 resize-none py-2 px-1.5 text-xs sm:text-sm bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none max-h-36"
                    />

                    {isStreaming ? (
                      <button
                        type="button"
                        onClick={handleStop}
                        className="w-9 h-9 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition cursor-pointer flex-shrink-0 shadow-sm"
                        title="Stop generation"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleSend()}
                        disabled={!input.trim()}
                        className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-35 text-white flex items-center justify-center shadow-md shadow-blue-600/25 transition cursor-pointer flex-shrink-0"
                        title="Send message"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Interactive Sketch Whiteboard Modal & Study Library Picker Modal */}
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
    </div>
  );
};
