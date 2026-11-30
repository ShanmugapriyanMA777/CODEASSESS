import React, { useEffect, useState } from 'react';
import { aiApi } from '../../services/aiApi';
import { X, FolderOpen, Bookmark, FileText, Search, ArrowRight } from 'lucide-react';

interface LibraryPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUseReference: (promptText: string) => void;
}

export const LibraryPickerModal: React.FC<LibraryPickerModalProps> = ({
  isOpen,
  onClose,
  onUseReference,
}) => {
  const [notes, setNotes] = useState<any[]>([]);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    Promise.all([aiApi.listNotes(), aiApi.listBookmarks()])
      .then(([n, b]) => {
        if (n.success) setNotes(n.data || []);
        if (b.success) setBookmarks(b.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const q = search.toLowerCase();
  const filteredNotes = notes.filter((n) => `${n.title} ${n.topic || ''} ${n.content}`.toLowerCase().includes(q));
  const filteredBookmarks = bookmarks.filter((b) => `${b.title} ${b.topic || ''}`.toLowerCase().includes(q));

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-3xl bg-white border border-sky-200 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        <div className="px-5 py-3.5 bg-gradient-to-r from-sky-50 to-indigo-50 border-b border-sky-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-800 font-black text-sm">
            <FolderOpen className="w-4 h-4 text-blue-600" />
            <span>Study Library — Saved Notes & Bookmarks</span>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white text-slate-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-sky-100 bg-white">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved notes or bookmarked explanations..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-sky-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-sky-50/20">
          {loading ? (
            <p className="text-xs text-slate-400 text-center py-8">Loading your study library...</p>
          ) : filteredNotes.length === 0 && filteredBookmarks.length === 0 ? (
            <div className="text-center py-8 space-y-1">
              <p className="text-xs font-bold text-slate-700">Your study library is empty</p>
              <p className="text-[11px] text-slate-500">
                Save any AI response using "Save Note" or "Save", or explore CodeAssess Knowledge modules directly!
              </p>
              <button
                type="button"
                onClick={() => {
                  onUseReference('Summarize the key formulas from Percentages & Logical Reasoning in CodeAssess.');
                  onClose();
                }}
                className="mt-3 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                Query CodeAssess Built-in Curriculum
              </button>
            </div>
          ) : (
            <>
              {filteredNotes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    onUseReference(`Review and quiz me on my saved note "${n.title}": ${n.content.slice(0, 350)}`);
                    onClose();
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-white border border-sky-200 hover:border-blue-400 transition flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <FileText className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      <span className="truncate">{n.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{n.content}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-500 flex-shrink-0 mt-1" />
                </button>
              ))}
              {filteredBookmarks.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    onUseReference(`Explain and give another practice problem for "${b.title}"`);
                    onClose();
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-white border border-amber-200 hover:border-amber-400 transition flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <Bookmark className="w-3.5 h-3.5 text-amber-600 fill-current flex-shrink-0" />
                      <span className="truncate">{b.title}</span>
                    </div>
                    {b.content && <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{b.content}</p>}
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-600 flex-shrink-0 mt-1" />
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
