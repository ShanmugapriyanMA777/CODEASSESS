import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Search, Video } from 'lucide-react';
import { whiteboardApi, WhiteboardTopicCatalogItem } from '../../services/whiteboardApi';
import { WhiteboardVideoPlayer } from '../../components/whiteboard/WhiteboardVideoPlayer';

const SUBJECT_LABELS: Record<string, string> = {
  all: 'All Subjects',
  quantitative_aptitude: 'Quantitative Aptitude',
  logical_reasoning: 'Logical Reasoning',
  verbal_ability: 'Verbal Ability',
  data_interpretation: 'Data Interpretation',
  programming: 'Programming & CS',
};

export const VideoLessonPage: React.FC = () => {
  const { topicId } = useParams<{ topicId?: string }>();
  const navigate = useNavigate();

  const [topics, setTopics] = useState<WhiteboardTopicCatalogItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<WhiteboardTopicCatalogItem | null>(null);

  useEffect(() => {
    whiteboardApi
      .listTopics()
      .then((list) => {
        setTopics(list);
        if (topicId) {
          const matched = list.find(
            (t) =>
              t.topic_id.toLowerCase() === topicId.toLowerCase() ||
              t.topic.toLowerCase() === topicId.toLowerCase()
          );
          if (matched) {
            setSelectedTopic(matched);
            return;
          }
        }
        const pct = list.find((t) => t.topic_id === 'percentage') || list[0] || null;
        setSelectedTopic(pct);
      })
      .catch(() => {});
  }, [topicId]);

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics.filter((t) => {
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
      if (q && !t.topic.toLowerCase().includes(q) && !t.topic_id.includes(q)) return false;
      return true;
    });
  }, [topics, selectedCategory, search]);

  return (
    <div className="min-h-screen bg-[#f0f7ff] dark:bg-slate-950 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/student/dashboard')}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-blue-600" />
                CodeAssess-SLM AI Whiteboard Video Studio
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                1080p Manim mathematical & code whiteboard animations paired with English AI narration and timestamp doubt clarification.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Topic Catalog Sidebar */}
          <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 p-4 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any topic..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Object.entries(SUBJECT_LABELS).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedCategory(k)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition ${
                    selectedCategory === k
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="max-h-[460px] overflow-y-auto space-y-1.5 pr-1">
              {filteredTopics.map((t) => {
                const active = selectedTopic?.topic_id === t.topic_id;
                return (
                  <button
                    key={t.topic_id}
                    type="button"
                    onClick={() => setSelectedTopic(t)}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition flex items-center justify-between ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{t.topic}</div>
                      <div className={`text-[10px] ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                        {SUBJECT_LABELS[t.category] || t.category}
                      </div>
                    </div>
                    {t.published_videos > 0 && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                          active ? 'bg-white text-blue-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {t.published_videos} HD
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Main Video Workspace */}
          <div className="lg:col-span-9">
            {selectedTopic ? (
              <WhiteboardVideoPlayer
                topicId={selectedTopic.topic_id}
                topic={selectedTopic.topic}
                category={selectedTopic.category}
                onPracticeTopic={() =>
                  selectedTopic.category === 'programming'
                    ? navigate('/student/practice')
                    : navigate('/student/aptitude')
                }
              />
            ) : (
              <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 text-center text-sm text-slate-500">
                <BookOpen className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                Select a topic from the left sidebar to launch your AI Whiteboard Lesson.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
