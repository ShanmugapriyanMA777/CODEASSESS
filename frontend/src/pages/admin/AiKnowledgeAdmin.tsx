import React, { useState, useEffect } from 'react';
import { aiApi } from '../../services/aiApi';
import {
  Database,
  Upload,
  RefreshCw,
  Trash2,
  Search,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Activity,
  DollarSign,
  Cpu,
  Layers,
  Plus,
  Loader2,
  FileText,
  Wrench,
} from 'lucide-react';

export const AiKnowledgeAdmin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'DOCS' | 'INSPECTOR' | 'USAGE' | 'CATEGORIES'>('DOCS');
  const [documents, setDocuments] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [usageData, setUsageData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Upload form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Quantitative Aptitude');
  const [subCategory, setSubCategory] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [file, setFile] = useState<File | null>(null);
  const [textContent, setTextContent] = useState('');
  const [uploading, setUploading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [reindexingId, setReindexingId] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Retrieval Inspector state
  const [inspectQuery, setInspectQuery] = useState('What is successive percentage change shortcut?');
  const [inspectCategory, setInspectCategory] = useState('All');
  const [inspectResults, setInspectResults] = useState<any | null>(null);
  const [inspecting, setInspecting] = useState(false);

  // Category creation
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const notify = (type: 'ok' | 'err', text: string) => {
    setBannerMsg({ type, text });
    setTimeout(() => setBannerMsg(null), 5000);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [docsRes, usageRes, catRes] = await Promise.all([
        aiApi.adminListDocuments(),
        aiApi.adminGetUsage(),
        aiApi.adminGetCategories(),
      ]);
      if (docsRes.success) setDocuments(docsRes.data);
      if (usageRes.success) setUsageData(usageRes.data);
      if (catRes.success) setCategories(catRes.data);
    } catch (err: any) {
      notify('err', err.response?.data?.message || 'Failed to load AI admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAll();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && textContent.trim().length < 20) {
      notify('err', 'Please select a PDF/DOCX/TXT/MD file or enter at least 20 characters of educational text.');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      if (file) fd.append('file', file);
      if (title.trim()) fd.append('title', title.trim());
      fd.append('category', category);
      if (subCategory.trim()) fd.append('subCategory', subCategory.trim());
      fd.append('difficulty', difficulty);
      if (!file && textContent.trim()) fd.append('textContent', textContent.trim());

      const res = await aiApi.adminUploadDocument(fd);
      if (res.success) {
        notify(
          'ok',
          `Ingested "${res.data.document.title}" (${res.data.chunksCreated} semantic chunks, ${res.data.embeddedCount} vector embeddings).`
        );
        setTitle('');
        setSubCategory('');
        setFile(null);
        setTextContent('');
        await fetchAll();
      }
    } catch (err: any) {
      notify('err', err.response?.data?.message || 'Upload ingestion failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSyncPlatform = async () => {
    setSyncing(true);
    try {
      const res = await aiApi.adminSyncPlatform();
      if (res.success) {
        notify('ok', `Synchronized ${res.data.length} CodeAssess knowledge sources into RAG index.`);
        await fetchAll();
      }
    } catch (err: any) {
      notify('err', err.response?.data?.message || 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handleReindex = async (id: string) => {
    setReindexingId(id);
    try {
      const res = await aiApi.adminReindexDocument(id);
      if (res.success) {
        notify('ok', `Rebuilt ${res.data.embeddedCount} vector embeddings.`);
        await fetchAll();
      }
    } catch (err: any) {
      notify('err', err.response?.data?.message || 'Re-indexing failed.');
    } finally {
      setReindexingId(null);
    }
  };

  const handleDeleteDoc = async (id: string) => {
    if (!window.confirm('Remove this document and all its indexed chunks?')) return;
    try {
      await aiApi.adminDeleteDocument(id);
      notify('ok', 'Knowledge document removed.');
      await fetchAll();
    } catch (err: any) {
      notify('err', err.response?.data?.message || 'Delete failed');
    }
  };

  const handleInspectRetrieval = async () => {
    if (!inspectQuery.trim()) return;
    setInspecting(true);
    try {
      const res = await aiApi.adminInspectRetrieval({
        query: inspectQuery,
        category: inspectCategory,
        topK: 6,
        minScore: 0.15,
      });
      if (res.success) setInspectResults(res.data);
    } catch (err: any) {
      notify('err', err.response?.data?.message || 'Inspection failed');
    } finally {
      setInspecting(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await aiApi.adminAddCategory({ name: newCatName.trim(), description: newCatDesc.trim() });
      setNewCatName('');
      setNewCatDesc('');
      notify('ok', 'Category added');
      await fetchAll();
    } catch (err: any) {
      notify('err', err.response?.data?.message || 'Could not add category');
    }
  };

  const cfg = usageData?.config;
  const kStats = usageData?.knowledgeStats || {};
  const uStats = usageData?.usageStats || {};

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-100 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-700 dark:text-sky-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>CodeAssess AI Control Center</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            RAG Knowledge Base & AI Telemetry
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Ingest curriculum PDFs/DOCX/Notes, sync CodeAssess banks, inspect vector retrieval, and monitor token spend.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 bg-emerald-50 border-emerald-300 text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{cfg?.provider || 'Built-in AI Ready (No API Key)'}</span>
          </div>

          <button
            type="button"
            onClick={handleSyncPlatform}
            disabled={syncing}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            <span>Sync CodeAssess Curriculum</span>
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${bannerMsg.type === 'ok'
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
        >
          {bannerMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{bannerMsg.text}</span>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <div className="bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-between">
            <span>Global Docs</span>
            <Database className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{kStats.documents || 0}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-between">
            <span>Semantic Chunks</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{kStats.chunks || 0}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-between">
            <span>Vector Embeddings</span>
            <Cpu className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{kStats.embeddings || 0}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-between">
            <span>Tokens Used</span>
            <Activity className="w-4 h-4 text-violet-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {(uStats.totalTokens || 0).toLocaleString()}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-between">
            <span>Est. API Spend</span>
            <DollarSign className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            ${(uStats.totalEstimatedCostUsd || 0).toFixed(4)}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-sky-100 dark:border-slate-800 pb-3">
        {[
          { id: 'DOCS', label: 'Knowledge Documents & Upload', icon: <FileText className="w-4 h-4" /> },
          { id: 'INSPECTOR', label: 'RAG Retrieval Inspector', icon: <Search className="w-4 h-4" /> },
          { id: 'USAGE', label: 'Agent Usage, Costs & Logs', icon: <Activity className="w-4 h-4" /> },
          { id: 'CATEGORIES', label: 'Manage Categories', icon: <Layers className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${activeTab === tab.id
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-sky-200 dark:border-slate-700 hover:bg-sky-50'
              }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: UPLOAD & INDEXED DOCUMENTS */}
      {activeTab === 'DOCS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Form */}
          <form
            onSubmit={handleUpload}
            className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 h-fit"
          >
            <h2 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-blue-600" />
              <span>Ingest New Knowledge Resource</span>
            </h2>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">Document Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Quantitative Formulas Master Sheet"
                className="w-full px-3 py-2 text-xs rounded-xl border border-sky-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-sky-200"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  {categories.length === 0 && <option value="Quantitative Aptitude">Quantitative Aptitude</option>}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-sky-200"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">Sub-topic (Optional)</label>
              <input
                type="text"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                placeholder="e.g. Dynamic Programming, Percentages"
                className="w-full px-3 py-2 text-xs rounded-xl border border-sky-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">Upload File (PDF, DOCX, TXT, MD)</label>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md,.markdown"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-sky-100 file:text-blue-700 file:font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">Or Paste Markdown / Lecture Notes Directly</label>
              <textarea
                rows={4}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Paste educational notes, solved examples, or formula guides..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-sky-200"
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>{uploading ? 'Chunking & Indexing...' : 'Ingest to Knowledge Base'}</span>
            </button>
          </form>

          {/* Documents Table */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sky-100 flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-900 dark:text-white">
                Indexed Knowledge Sources ({documents.length})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-sky-50/80 border-b border-sky-100 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Document</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Chunks</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                        Loading knowledge documents...
                      </td>
                    </tr>
                  ) : documents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        No documents indexed yet. Click <strong>Sync CodeAssess Curriculum</strong> above or upload a resource.
                      </td>
                    </tr>
                  ) : (
                    documents.map((doc) => (
                      <tr key={doc.id} className="hover:bg-sky-50/40">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900 dark:text-white">{doc.title}</div>
                          <div className="text-[10px] text-slate-400">
                            {doc.sourceType} • {doc.pageCount} pg
                            {doc.errorMessage ? ` • ${doc.errorMessage.slice(0, 60)}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[10px] font-semibold">
                            {doc.category}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${doc.status === 'INDEXED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : doc.status === 'INDEXED_LEXICAL'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                              }`}
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-700">{doc.chunkCount}</td>
                        <td className="px-4 py-3 text-right space-x-1.5">
                          <button
                            type="button"
                            onClick={() => void handleReindex(doc.id)}
                            disabled={reindexingId === doc.id}
                            className="p-1.5 rounded-lg border border-sky-200 text-blue-600 hover:bg-sky-50 cursor-pointer"
                            title="Re-index embeddings"
                          >
                            {reindexingId === doc.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <RefreshCw className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteDoc(doc.id)}
                            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RETRIEVAL QUALITY INSPECTOR */}
      {activeTab === 'INSPECTOR' && (
        <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={inspectQuery}
              onChange={(e) => setInspectQuery(e.target.value)}
              placeholder="Enter test student query to inspect RAG retrieval..."
              className="flex-1 px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-sky-200"
            />
            <select
              value={inspectCategory}
              onChange={(e) => setInspectCategory(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-sky-200"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleInspectRetrieval}
              disabled={inspecting}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {inspecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Run Retrieval Test</span>
            </button>
          </div>

          {inspectResults && (
            <div className="space-y-3">
              <div className="text-xs text-slate-600 flex items-center justify-between">
                <span>
                  Found <strong>{inspectResults.hitCount}</strong> chunks above threshold (
                  Hybrid Semantic + Lexical · {inspectResults.embeddingEngine || 'local-semantic-384v1'})
                </span>
              </div>
              {inspectResults.results?.map((r: any, i: number) => (
                <div key={r.chunkId || i} className="p-4 rounded-xl bg-sky-50/50 border border-sky-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900">
                      #{i + 1} · {r.title} {r.topic ? `— ${r.topic}` : ''}
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                        Score: {r.score}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        Sem: {r.semanticScore} | Key: {r.keywordScore}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{r.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: USAGE, COSTS & EXECUTION LOGS */}
      {activeTab === 'USAGE' && (
        <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-sky-100 flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-blue-600" />
              <span>Recent Agent & Tool Execution Logs ({usageData?.recentLogs?.length || 0})</span>
            </h2>
            <span className="text-xs text-slate-500">
              Feedback: 👍 {uStats.upFeedback || 0} / 👎 {uStats.downFeedback || 0} • Errors: {uStats.errorCount || 0}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sky-50 border-b border-sky-100 text-[10px] uppercase font-bold text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">User</th>
                  <th className="px-4 py-2.5">Intent / Tool</th>
                  <th className="px-4 py-2.5">RAG</th>
                  <th className="px-4 py-2.5">Tokens</th>
                  <th className="px-4 py-2.5">Cost</th>
                  <th className="px-4 py-2.5">Latency</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {(usageData?.recentLogs || []).map((log: any) => (
                  <tr key={log.id} className="hover:bg-sky-50/40">
                    <td className="px-4 py-2.5 text-slate-700">{log.user?.email || 'System'}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px]">
                      {log.toolName || log.intent || 'chat'}
                      {log.domain ? <span className="text-slate-400 block">{log.domain}</span> : null}
                    </td>
                    <td className="px-4 py-2.5">{log.usedRag ? 'Yes' : 'No'}</td>
                    <td className="px-4 py-2.5 font-mono">{log.promptTokens + log.completionTokens}</td>
                    <td className="px-4 py-2.5 font-mono">${Number(log.estimatedCostUsd || 0).toFixed(5)}</td>
                    <td className="px-4 py-2.5 font-mono">{log.latencyMs}ms</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${log.success ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}
                      >
                        {log.success ? 'OK' : log.errorMessage || 'ERR'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: EDUCATIONAL CATEGORIES */}
      {activeTab === 'CATEGORIES' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddCategory}
            className="bg-white dark:bg-slate-900 border border-sky-200 rounded-2xl p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" />
              <span>Add Supported Category</span>
            </h3>
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g. Cloud Computing"
              className="w-full px-3 py-2 text-xs rounded-xl border border-sky-200"
            />
            <textarea
              rows={2}
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Short description..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-sky-200"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              Add Category
            </button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {categories.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-white border border-sky-200 flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900">{c.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{c.description}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await aiApi.adminDeleteCategory(c.id);
                    await fetchAll();
                  }}
                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
