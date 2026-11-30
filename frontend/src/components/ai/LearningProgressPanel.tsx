import React, { useEffect, useState } from 'react';
import { aiApi } from '../../services/aiApi';
import { TrendingUp, AlertCircle, CheckCircle2, Info, Loader2 } from 'lucide-react';

export const LearningProgressPanel: React.FC = () => {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await aiApi.getLearningProgress();
        if (res.success) setData(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  const metrics = data?.platformSnapshot?.metrics;
  const topicPerf: any[] = data?.topic_performance || [];
  const recommendations: string[] = data?.recommendations || [];
  const minThreshold = data?.minimum_attempts_threshold || 3;

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5 bg-sky-50/20 dark:bg-slate-950">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <span>Personalized Learning Analytics</span>
          </h2>
          <p className="text-xs text-slate-500">
            Evidence-based topic performance (requires at least {minThreshold} evaluated attempts per topic before rating mastery).
          </p>
        </div>
      </div>

      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800">
            <div className="text-xl font-black text-blue-600">{metrics.aptitudeAccuracy}%</div>
            <div className="text-[11px] text-slate-500 font-semibold">Aptitude Accuracy</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800">
            <div className="text-xl font-black text-emerald-600">
              {metrics.codingAccepted}/{metrics.codingSubmissions}
            </div>
            <div className="text-[11px] text-slate-500 font-semibold">Coding Accepted</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800">
            <div className="text-xl font-black text-indigo-600">{metrics.assessmentsCompleted}</div>
            <div className="text-[11px] text-slate-500 font-semibold">Assessments Completed</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800">
            <div className="text-xl font-black text-amber-600">{metrics.savedNotesCount}</div>
            <div className="text-[11px] text-slate-500 font-semibold">Saved Notes</div>
          </div>
        </div>
      )}

      {/* Grounded Recommendations */}
      <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
        <h3 className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-sky-300">
          Personalized Recommendations
        </h3>
        {recommendations.map((rec, i) => (
          <div key={i} className="p-3 rounded-xl bg-sky-50/70 dark:bg-slate-800/70 border border-sky-100 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200">
            {rec}
          </div>
        ))}
      </div>

      {/* Topic-by-Topic Breakdown */}
      <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
          Topic Performance Breakdown
        </h3>
        {topicPerf.length === 0 ? (
          <p className="text-xs text-slate-400 py-4">
            No topic practice attempts recorded yet. Try solving questions in Aptitude Tutor or Programming Tutor.
          </p>
        ) : (
          <div className="space-y-2">
            {topicPerf.map((tp, idx) => (
              <div key={idx} className="p-3 rounded-xl border border-sky-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{tp.topic}</div>
                  <div className="text-[11px] text-slate-500">
                    {tp.domain} • {tp.attempts} attempts ({tp.correct} correct, {tp.mistakes} mistakes)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-800 dark:text-slate-200">{tp.accuracy}%</span>
                  {tp.status === 'strong' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Strong
                    </span>
                  )}
                  {tp.status === 'needs_practice' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Needs Practice
                    </span>
                  )}
                  {tp.status === 'insufficient_data' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 flex items-center gap-1">
                      <Info className="w-3 h-3" /> Need ≥{minThreshold} attempts
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
