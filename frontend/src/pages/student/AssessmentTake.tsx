import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Assessment, Question } from '../../types';
import { MonacoCodeEditor } from '../../components/editor/MonacoCodeEditor';
import { FormattedMath } from '../../components/common/FormattedMath';
import {
  Clock,
  Play,
  Send,
  ShieldAlert,
  Maximize2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileCode,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  FileText,
  Star,
  MessageSquare,
  Brain,
  Code2,
  Bookmark,
  CheckCircle2,
  RotateCcw,
  Check,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

const CANNED_SIGNATURES = [
  'def solve():',
  'sys.stdin.readline()',
  'sys.stdin.read().split()',
  'print("Not Prime")',
  'print("Prime")',
  'print(max(arr))',
  'print(s[::-1])',
  'print("Palindrome")',
  'seen[num] = i',
  'max_val = INT_MIN',
  'int max = -2147483648',
  'maxVal = Integer.MIN_VALUE',
  'Scanner sc = new Scanner(System.in)',
  'unordered_map<int, int> seen',
];

const isCannedSolution = (code?: string | null) => {
  if (!code) return false;
  return CANNED_SIGNATURES.some((sig) => code.includes(sig));
};

interface StarRatingInputProps {
  label: string;
  questionNumber: number;
  value: number;
  onChange: (val: number) => void;
}

const StarRatingInput: React.FC<StarRatingInputProps> = ({
  label,
  questionNumber,
  value,
  onChange,
}) => {
  const [hoverVal, setHoverVal] = useState<number | null>(null);
  const labels = ['', 'Poor (1)', 'Fair (2)', 'Good (3)', 'Very Good (4)', 'Excellent (5)'];
  const displayVal = hoverVal || value;

  return (
    <div className="p-4 rounded-xl bg-white border border-amber-200/90 shadow-sm transition-all hover:border-amber-400 hover:shadow-md hover:shadow-amber-100/60 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <label className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
          <span className="text-amber-500 font-bold mr-1.5">Q{questionNumber}.</span>
          {label}
        </label>
        <span
          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 transition-colors ${
            displayVal > 0
              ? 'bg-amber-500 text-white shadow-sm'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          {displayVal > 0 ? labels[displayVal] : 'Required ★'}
        </span>
      </div>

      <div className="flex items-center space-x-1.5 pt-1">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = displayVal >= star;
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              onMouseEnter={() => setHoverVal(star)}
              onMouseLeave={() => setHoverVal(null)}
              className="p-1 transition transform hover:scale-125 focus:outline-none cursor-pointer"
              title={`${star} Star${star > 1 ? 's' : ''}`}
            >
              <Star
                className={`w-6 h-6 transition-all ${
                  active
                    ? 'text-amber-500 fill-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.55)]'
                    : 'text-amber-200 stroke-amber-400/60 hover:text-amber-300'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const AssessmentTake: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Code state per question { [questionId]: { code: string, language: string } }
  const [codeDrafts, setCodeDrafts] = useState<Record<string, { code: string; language: string }>>({});
  const [currentLanguage, setCurrentLanguage] = useState<string>('python');
  const [currentCode, setCurrentCode] = useState<string>('');

  // Execution & Test State
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sampleResults, setSampleResults] = useState<any[]>([]);
  const [activeConsoleTab, setActiveConsoleTab] = useState<'sample' | 'custom'>('sample');
  const [customInput, setCustomInput] = useState<string>('');
  const [submissionFeedback, setSubmissionFeedback] = useState<any | null>(null);

  // Solved status per questionId: 'UNATTEMPTED' | 'ACCEPTED' | 'PARTIAL' | 'FAILED'
  const [questionStatuses, setQuestionStatuses] = useState<Record<string, string>>({});

  // Unified Section & Aptitude State
  const [currentSection, setCurrentSection] = useState<'APTITUDE' | 'CODING'>('CODING');
  const [currentAptitudeIndex, setCurrentAptitudeIndex] = useState<number>(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [mcqReviewStatus, setMcqReviewStatus] = useState<Record<string, boolean>>({});
  const [visitedAptitude, setVisitedAptitude] = useState<Record<string, boolean>>({});

  // Timer & Anti-Cheating
  const [secondsRemaining, setSecondsRemaining] = useState<number>(3600);
  const [lastSaved, setLastSaved] = useState<string>('Just now');
  const [suspiciousCount, setSuspiciousCount] = useState<number>(0);
  const [fullscreenAlert, setFullscreenAlert] = useState<boolean>(false);
  const [finishModalOpen, setFinishModalOpen] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<'problem' | 'code'>('problem');

  // Mandatory Feedback Ratings (Q1-Q5 Stars, Q6 Written)
  const [feedbackRatings, setFeedbackRatings] = useState({
    q1: 0,
    q2: 0,
    q3: 0,
    q4: 0,
    q5: 0,
  });
  const [feedbackSuggestions, setFeedbackSuggestions] = useState('');
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const timerRef = useRef<any>(null);
  const autoSaveRef = useRef<any>(null);

  // Load Assessment & Attempt Details
  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        const res = await api.get(`/assessments/${id}`);
        if (res.data.success) {
          const ass: Assessment = res.data.data;
          setAssessment(ass);

          // Configure active section
          const hasApt = (ass.aptitudeQuestions?.length || 0) > 0;
          const hasCod = (ass.questions?.length || 0) > 0;
          if (hasApt && !hasCod) {
            setCurrentSection('APTITUDE');
          } else if (hasApt && ass.type === 'COMBINED') {
            setCurrentSection('APTITUDE');
          } else if (hasCod) {
            setCurrentSection('CODING');
          }

          // Setup timer from backend validation
          if (ass.currentAttempt) {
            setSecondsRemaining(ass.currentAttempt.remainingSeconds);
            setSuspiciousCount(ass.currentAttempt.suspiciousEventsCount || 0);

            // Restore MCQ answers & review status
            if (ass.currentAttempt.answersJson) {
              try {
                const parsed = JSON.parse(ass.currentAttempt.answersJson);
                setMcqAnswers(parsed || {});
              } catch (e) {
                // ignore
              }
            }
            if (ass.currentAttempt.reviewStatusJson) {
              try {
                const parsed = JSON.parse(ass.currentAttempt.reviewStatusJson);
                setMcqReviewStatus(parsed || {});
              } catch (e) {
                // ignore
              }
            }

            // Restore drafts (filtering out any old canned solutions)
            try {
              const parsed = JSON.parse(ass.currentAttempt.currentCodeDraftsJson || '{}');
              const cleanDrafts: Record<string, any> = {};
              for (const [k, v] of Object.entries(parsed as Record<string, any>)) {
                if (v && v.code && !isCannedSolution(v.code)) {
                  cleanDrafts[k] = v;
                }
              }
              setCodeDrafts(cleanDrafts);
            } catch (e) {
              // ignore
            }
          } else {
            setSecondsRemaining(ass.duration * 60);
          }
        }
      } catch (err) {
        console.error('Failed to load assessment:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssessment();
  }, [id]);

  // Coding Questions
  const questions = assessment?.questions || [];
  const currentAq = questions[currentQuestionIndex];
  const currentQuestion = currentAq?.question;

  // Aptitude Questions
  const aptitudeQuestions = assessment?.aptitudeQuestions || [];
  const currentAptAq = aptitudeQuestions[currentAptitudeIndex];
  const currentAptQ = currentAptAq?.question;

  // Mark current aptitude question as visited
  useEffect(() => {
    if (currentAptQ?.id) {
      setVisitedAptitude((prev) => ({ ...prev, [currentAptQ.id]: true }));
    }
  }, [currentAptitudeIndex, currentAptQ?.id]);

  // Sync editor with current question's code draft or starter code
  useEffect(() => {
    if (!currentQuestion) return;

    const existingDraft = codeDrafts[currentQuestion.id];
    if (existingDraft && existingDraft.code && !isCannedSolution(existingDraft.code)) {
      setCurrentCode(existingDraft.code);
      setCurrentLanguage(existingDraft.language || 'python');
    } else {
      // Load clean starter code template
      try {
        const starter = JSON.parse(currentQuestion.starterCode || '{}');
        const lang = currentLanguage || 'python';
        const candidate = starter[lang] || starter.python;
        if (candidate && !isCannedSolution(candidate)) {
          setCurrentCode(candidate);
        } else {
          setCurrentCode(getDefaultStarter(lang));
        }
      } catch (e) {
        setCurrentCode(getDefaultStarter(currentLanguage || 'python'));
      }
    }
    // Reset test case execution view when changing questions
    setSampleResults([]);
    setSubmissionFeedback(null);
  }, [currentQuestionIndex, currentQuestion?.id]);

  // Handle timer countdown
  useEffect(() => {
    if (loading || !assessment) return;

    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsTimeUp(true);
          setFinishModalOpen(true); // Open feedback modal when timer expires
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [loading, assessment]);

  // Periodic Auto-Save Draft (Code & MCQ Answers)
  useEffect(() => {
    if (!assessment) return;

    autoSaveRef.current = setInterval(async () => {
      try {
        await api.post('/submissions/autosave', {
          assessmentId: assessment.id,
          questionId: currentQuestion?.id,
          code: currentCode,
          language: currentLanguage,
          answers: mcqAnswers,
          reviewStatus: mcqReviewStatus,
        });
        setLastSaved('Just now');
      } catch (err) {
        // quiet fail on draft auto-save
      }
    }, 8000);

    return () => clearInterval(autoSaveRef.current);
  }, [assessment?.id, currentQuestion?.id, currentCode, currentLanguage, mcqAnswers, mcqReviewStatus]);

  // Aptitude MCQ Actions
  const handleSelectMcq = (optId: string) => {
    if (!currentAptQ) return;
    const updated = { ...mcqAnswers, [currentAptQ.id]: optId };
    setMcqAnswers(updated);
    api.post('/submissions/autosave', {
      assessmentId: assessment?.id,
      answers: updated,
      reviewStatus: mcqReviewStatus,
    }).catch(() => {});
    setLastSaved('Just now');
  };

  const handleClearMcq = () => {
    if (!currentAptQ) return;
    const updated = { ...mcqAnswers };
    delete updated[currentAptQ.id];
    setMcqAnswers(updated);
    api.post('/submissions/autosave', {
      assessmentId: assessment?.id,
      answers: updated,
      reviewStatus: mcqReviewStatus,
    }).catch(() => {});
    setLastSaved('Just now');
  };

  const handleToggleReviewMcq = () => {
    if (!currentAptQ) return;
    const currentStatus = Boolean(mcqReviewStatus[currentAptQ.id]);
    const updated = { ...mcqReviewStatus, [currentAptQ.id]: !currentStatus };
    setMcqReviewStatus(updated);
    api.post('/submissions/autosave', {
      assessmentId: assessment?.id,
      answers: mcqAnswers,
      reviewStatus: updated,
    }).catch(() => {});
    setLastSaved('Just now');
  };

  const handleSaveAndNextMcq = () => {
    if (currentAptitudeIndex < aptitudeQuestions.length - 1) {
      setCurrentAptitudeIndex((prev) => prev + 1);
    }
  };

  const handleMarkForReviewAndNextMcq = () => {
    if (!currentAptQ) return;
    const updated = { ...mcqReviewStatus, [currentAptQ.id]: true };
    setMcqReviewStatus(updated);
    api.post('/submissions/autosave', {
      assessmentId: assessment?.id,
      answers: mcqAnswers,
      reviewStatus: updated,
    }).catch(() => {});
    if (currentAptitudeIndex < aptitudeQuestions.length - 1) {
      setCurrentAptitudeIndex((prev) => prev + 1);
    }
  };

  // Anti-Cheating: Fullscreen, Tab Switch & Window Blur Listeners
  useEffect(() => {
    if (!assessment) return;

    const handleVisibilityChange = () => {
      if (document.hidden && assessment.trackTabSwitches) {
        recordSuspiciousActivity('TAB_SWITCH', { timestamp: new Date().toISOString() });
      }
    };

    const handleWindowBlur = () => {
      if (assessment.trackTabSwitches) {
        recordSuspiciousActivity('WINDOW_BLUR', { timestamp: new Date().toISOString() });
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && assessment.enforceFullscreen) {
        setFullscreenAlert(true);
        recordSuspiciousActivity('FULLSCREEN_EXIT', { timestamp: new Date().toISOString() });
      } else {
        setFullscreenAlert(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [assessment]);

  const recordSuspiciousActivity = async (eventType: string, metadata: any) => {
    if (!assessment) return;
    setSuspiciousCount((prev) => prev + 1);
    try {
      await api.post('/submissions/suspicious-event', {
        assessmentId: assessment.id,
        eventType,
        metadata,
      });
    } catch (e) {
      // ignore
    }
  };

  const handlePasteBlocked = () => {
    recordSuspiciousActivity('PASTE_ATTEMPT', {
      questionId: currentQuestion?.id,
      timestamp: new Date().toISOString(),
    });
  };

  const requestFullscreenMode = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  const getDefaultStarter = (lang: string) => {
    const l = (lang || '').toLowerCase();
    if (l === 'python' || l === 'py') return '# Write your solution here\n';
    if (l === 'javascript' || l === 'js') return '// Write your solution here\n';
    if (l === 'java') return 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}\n';
    if (l === 'c') return '#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n';
    if (l === 'cpp' || l === 'c++') return '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n';
    return '// Write your solution here\n';
  };

  const handleLanguageChange = (lang: string) => {
    setCurrentLanguage(lang);
    if (!currentQuestion) return;
    try {
      const starter = JSON.parse(currentQuestion.starterCode || '{}');
      const candidate = starter[lang];
      if (candidate && !isCannedSolution(candidate)) {
        setCurrentCode(candidate);
      } else {
        setCurrentCode(getDefaultStarter(lang));
      }
    } catch (e) {
      setCurrentCode(getDefaultStarter(lang));
    }
  };

  const handleResetCode = () => {
    if (!currentQuestion) return;
    if (window.confirm('Reset code to clean starter template? Your unsaved edits will be discarded.')) {
      const lang = currentLanguage || 'python';
      const cleanStub = getDefaultStarter(lang);
      setCurrentCode(cleanStub);
      // Immediately delete any draft from local state so it cannot reappear
      setCodeDrafts((prev) => {
        const copy = { ...prev };
        delete copy[currentQuestion.id];
        return copy;
      });
      // Notify backend autosave to clear the draft in the database
      if (assessment?.id) {
        api.post('/submissions/autosave', {
          assessmentId: assessment.id,
          questionId: currentQuestion.id,
          code: cleanStub,
          language: lang,
        }).catch(() => {});
      }
    }
  };

  const handleClearCode = () => {
    if (window.confirm('Clear all code in the editor?')) {
      setCurrentCode('');
      if (currentQuestion) {
        setCodeDrafts((prev) => {
          const copy = { ...prev };
          delete copy[currentQuestion.id];
          return copy;
        });
        if (assessment?.id) {
          api.post('/submissions/autosave', {
            assessmentId: assessment.id,
            questionId: currentQuestion.id,
            code: '',
            language: currentLanguage || 'python',
          }).catch(() => {});
        }
      }
    }
  };

  // Run Code against Sample Test Cases
  const handleRunCode = async () => {
    if (!currentQuestion) return;
    setIsRunning(true);
    setSubmissionFeedback(null);

    try {
      const payload: any = {
        questionId: currentQuestion.id,
        language: currentLanguage,
        sourceCode: currentCode,
      };

      if (activeConsoleTab === 'custom' && customInput.trim()) {
        payload.customInput = customInput;
      }

      const res = await api.post('/submissions/run', payload);
      if (res.data.success) {
        setSampleResults(res.data.data.results);
      }
    } catch (err: any) {
      setSampleResults([
        {
          testCaseId: 'err',
          status: 'ERROR',
          actualOutput: err.response?.data?.message || 'Execution error',
          executionTime: 0,
        },
      ]);
    } finally {
      setIsRunning(false);
    }
  };

  // Submit Code against Hidden Test Cases
  const handleSubmitCode = async () => {
    if (!currentQuestion || !assessment) return;
    setIsSubmitting(true);

    try {
      const res = await api.post('/submissions/submit', {
        assessmentId: assessment.id,
        questionId: currentQuestion.id,
        language: currentLanguage,
        sourceCode: currentCode,
      });

      if (res.data.success) {
        const result = res.data.data;
        setSubmissionFeedback(result);
        setQuestionStatuses((prev) => ({
          ...prev,
          [currentQuestion.id]: result.status,
        }));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Finish Assessment with Mandatory Feedback Submission
  const handleFinishAssessmentWithFeedback = async () => {
    if (!assessment) return;

    if (
      !feedbackRatings.q1 ||
      !feedbackRatings.q2 ||
      !feedbackRatings.q3 ||
      !feedbackRatings.q4 ||
      !feedbackRatings.q5 ||
      !feedbackSuggestions.trim()
    ) {
      setFeedbackError('Please provide 1-5 star ratings for all 5 questions and write your suggestions before submitting.');
      return;
    }

    setSubmittingFeedback(true);
    setFeedbackError(null);

    try {
      const res = await api.post('/results/finish', {
        assessmentId: assessment.id,
        autoSubmitted: isTimeUp,
        answers: mcqAnswers,
        feedback: {
          overallCodingSkillsRating: feedbackRatings.q1,
          basicConceptsUnderstandingRating: feedbackRatings.q2,
          problemSolvingRating: feedbackRatings.q3,
          difficultyLevelRating: feedbackRatings.q4,
          debuggingAbilityRating: feedbackRatings.q5,
          suggestions: feedbackSuggestions.trim(),
        },
      });

      if (res.data.success) {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        navigate(`/student/assessment/${assessment.id}/result`);
      }
    } catch (err: any) {
      setFeedbackError(err.response?.data?.message || 'Failed to submit feedback and finalize assessment');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Format countdown string HH:MM:SS
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white text-sm">
        Assessment not found or not published.
      </div>
    );
  }

  const solvedCount = Object.values(questionStatuses).filter((s) => s === 'ACCEPTED').length;
  const ratedCount = [
    feedbackRatings.q1,
    feedbackRatings.q2,
    feedbackRatings.q3,
    feedbackRatings.q4,
    feedbackRatings.q5,
  ].filter((r) => r > 0).length;
  const hasWrittenSuggestions = feedbackSuggestions.trim().length > 0;
  const isFeedbackComplete = ratedCount === 5 && hasWrittenSuggestions;

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden select-none">
      {/* FULLSCREEN PROMPTER OVERLAY IF EXITED */}
      {fullscreenAlert && assessment.enforceFullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-600/20 border border-rose-500 flex items-center justify-center text-rose-400 mb-4 animate-bounce">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Fullscreen Mode Required</h2>
          <p className="text-xs text-slate-400 max-w-md mb-6">
            This coding assessment is strictly proctored. Exiting fullscreen or navigating to other windows is logged as a potential anti-cheating violation.
          </p>
          <button
            onClick={requestFullscreenMode}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/30 transition"
          >
            <Maximize2 className="w-4 h-4" />
            <span>Re-enter Fullscreen Mode</span>
          </button>
        </div>
      )}

      {/* TOP HEADER BAR */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 px-3 sm:px-4 flex items-center justify-between flex-shrink-0 z-20">
        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
            <span className="text-xs font-bold text-white tracking-wide truncate max-w-[120px] xs:max-w-[160px] sm:max-w-xs md:max-w-md">
              {assessment.title}
            </span>
          </div>

          <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-400 pl-3 border-l border-slate-800">
            {currentSection === 'APTITUDE' ? (
              <>
                <span>Question {currentAptitudeIndex + 1} of {aptitudeQuestions.length}</span>
                <span className="text-slate-600">•</span>
                <span className="text-indigo-400 font-medium">{Object.keys(mcqAnswers).length} Answered</span>
              </>
            ) : (
              <>
                <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
                <span className="text-slate-600">•</span>
                <span className="text-emerald-400 font-medium">{solvedCount} Solved</span>
              </>
            )}
          </div>

          {/* Section Switcher Tabs for Combined Assessments */}
          {aptitudeQuestions.length > 0 && questions.length > 0 && (
            <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 ml-2">
              <button
                type="button"
                onClick={() => setCurrentSection('APTITUDE')}
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                  currentSection === 'APTITUDE'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                <span>Aptitude ({Object.keys(mcqAnswers).length}/{aptitudeQuestions.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentSection('CODING')}
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                  currentSection === 'CODING'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Coding ({solvedCount}/{questions.length})</span>
              </button>
            </div>
          )}
        </div>

        {/* Center: Live Synchronized Countdown Timer */}
        <div className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border font-mono text-[11px] sm:text-xs font-bold ${
          secondsRemaining < 300
            ? 'bg-rose-950/80 text-rose-300 border-rose-800 animate-pulse'
            : secondsRemaining < 600
            ? 'bg-amber-950/80 text-amber-300 border-amber-800'
            : 'bg-slate-950 text-amber-400 border-amber-500/30'
        }`}>
          <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
          <span>{formatTime(secondsRemaining)}</span>
        </div>

        {/* Right side: Suspicious count, Auto-save indicator, Finish exam */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {suspiciousCount > 0 && (
            <div className="hidden md:flex items-center space-x-1 px-2 py-1 rounded bg-rose-950/60 text-rose-300 border border-rose-800/60 text-[10px] font-semibold" title="Anti-cheating flags">
              <ShieldAlert className="w-3 h-3 text-rose-400" />
              <span>{suspiciousCount} Violation{suspiciousCount > 1 ? 's' : ''}</span>
            </div>
          )}

          <span className="hidden lg:inline text-[11px] text-slate-500">
            Auto-saved: {lastSaved}
          </span>

          <button
            onClick={() => setFinishModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/20 whitespace-nowrap cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>Submit Assignment & Feedback</span>
          </button>
        </div>
      </header>

      {/* MOBILE WORKSPACE TAB SELECTOR (< lg only, CODING section) */}
      {currentSection === 'CODING' && (
        <div className="lg:hidden flex border-b border-slate-800 bg-slate-900 px-3 py-1.5 gap-2 flex-shrink-0 z-10">
          <button
            type="button"
            onClick={() => setMobileTab('problem')}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              mobileTab === 'problem'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Problem Q{currentQuestionIndex + 1}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('code')}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              mobileTab === 'code'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Code & Console</span>
          </button>
        </div>
      )}

      {/* MAIN WORKSPACE BODY (Split Panel) */}
      <div className="flex-1 flex overflow-hidden">
        {currentSection === 'APTITUDE' ? (
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-slate-950">
            {/* Left Main Panel: Question & Options */}
            <div className="flex-1 flex flex-col h-full overflow-y-auto border-r border-slate-800 bg-slate-900/40 p-4 sm:p-6 lg:p-8">
              {currentAptQ ? (
                <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-6">
                    {/* Top Metadata Badge Row */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                      <div className="flex items-center space-x-2.5">
                        <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                          {currentAptQ.category.replace(/_/g, ' ')}
                        </span>
                        {currentAptQ.subCategory && (
                          <span className="text-xs font-medium text-slate-300">
                            {currentAptQ.subCategory}
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            currentAptQ.difficulty === 'Easy'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                              : currentAptQ.difficulty === 'Medium'
                              ? 'bg-amber-950 text-amber-300 border border-amber-800/60'
                              : 'bg-rose-950 text-rose-300 border border-rose-800/60'
                          }`}
                        >
                          {currentAptQ.difficulty}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2 text-xs font-semibold">
                        <span className="text-emerald-400">+{currentAptAq?.marks || currentAptQ.marks || 1}</span>
                        {assessment.negativeMarking && (
                          <span className="text-rose-400">-{currentAptAq?.negativeMarks || assessment.defaultNegativeMarks || 0.25}</span>
                        )}
                        <span className="text-slate-500">Marks</span>
                      </div>
                    </div>

                    {/* Question Statement */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                          Question {currentAptitudeIndex + 1} of {aptitudeQuestions.length}
                        </span>
                        {mcqReviewStatus[currentAptQ.id] && (
                          <span className="text-[11px] font-bold text-purple-400 bg-purple-950/60 border border-purple-800/60 px-2 py-0.5 rounded">
                            Marked for Review
                          </span>
                        )}
                      </div>
                      <div className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed whitespace-pre-line bg-slate-950/70 p-5 rounded-xl border border-slate-800/80 shadow-inner">
                        <FormattedMath text={currentAptQ.question} />
                      </div>
                    </div>

                    {/* Options Grid */}
                    <div className="space-y-3 pt-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Select one option:
                      </span>
                      <div className="grid grid-cols-1 gap-3">
                        {currentAptQ.options.map((opt) => {
                          const isSelected = mcqAnswers[currentAptQ.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectMcq(opt.id)}
                              className={`flex items-center text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer ${
                                isSelected
                                  ? 'border-indigo-500 bg-indigo-500/15 text-white ring-2 ring-indigo-500/50 shadow-md shadow-indigo-500/10'
                                  : 'border-slate-800 bg-slate-900/80 hover:bg-slate-800/80 hover:border-slate-700 text-slate-200'
                              }`}
                            >
                              <div
                                className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs mr-3.5 flex-shrink-0 transition ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {opt.id}
                              </div>
                              <span className="text-sm font-medium leading-snug">
                                <FormattedMath text={opt.text} />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Action Toolbar */}
                  <div className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        disabled={currentAptitudeIndex === 0}
                        onClick={() => setCurrentAptitudeIndex((i) => Math.max(0, i - 1))}
                        className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-bold transition cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>

                      <button
                        type="button"
                        disabled={!mcqAnswers[currentAptQ.id]}
                        onClick={handleClearMcq}
                        className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-slate-200 text-xs font-semibold border border-slate-700 transition cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear Response</span>
                      </button>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      <button
                        type="button"
                        onClick={handleToggleReviewMcq}
                        className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          mcqReviewStatus[currentAptQ.id]
                            ? 'bg-purple-900/60 text-purple-200 border-purple-500'
                            : 'bg-slate-800 hover:bg-slate-700 text-purple-300 border-purple-800/60'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5 fill-current" />
                        <span>
                          {mcqReviewStatus[currentAptQ.id] ? 'Marked for Review' : 'Mark for Review'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveAndNextMcq}
                        className="flex items-center space-x-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold transition shadow-md shadow-indigo-600/20 cursor-pointer"
                      >
                        <span>{currentAptitudeIndex < aptitudeQuestions.length - 1 ? 'Save & Next' : 'Save Answer'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                  No aptitude questions in this assessment.
                </div>
              )}
            </div>

            {/* Right Question Palette Panel */}
            <div className="w-full lg:w-80 bg-slate-900 border-l border-slate-800 flex flex-col h-full overflow-y-auto p-4 sm:p-5 space-y-5">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center justify-between">
                  <span>Question Palette</span>
                  <span className="text-[11px] font-mono text-indigo-400">
                    {Object.keys(mcqAnswers).length}/{aptitudeQuestions.length} Answered
                  </span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Click any number to jump to question</p>
              </div>

              {/* Status Legend */}
              <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 rounded bg-emerald-600 flex-shrink-0" />
                  <span className="text-slate-300">Answered ({Object.keys(mcqAnswers).length})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 rounded bg-purple-600 flex-shrink-0" />
                  <span className="text-slate-300">Review ({Object.values(mcqReviewStatus).filter(Boolean).length})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 rounded bg-amber-600 flex-shrink-0" />
                  <span className="text-slate-300">Unanswered</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 rounded bg-slate-800 border border-slate-700 flex-shrink-0" />
                  <span className="text-slate-400">Not Visited</span>
                </div>
              </div>

              {/* Grid of question buttons */}
              <div className="flex-1">
                <div className="grid grid-cols-5 gap-2">
                  {aptitudeQuestions.map((item, idx) => {
                    const qId = item.question?.id;
                    const isCurrent = idx === currentAptitudeIndex;
                    const isAnswered = Boolean(mcqAnswers[qId]);
                    const isMarked = Boolean(mcqReviewStatus[qId]);
                    const isVisited = Boolean(visitedAptitude[qId]);

                    let btnClass = 'bg-slate-800 text-slate-400 border border-slate-700/80';
                    if (isAnswered && isMarked) {
                      btnClass = 'bg-purple-600 text-white font-bold ring-2 ring-emerald-400';
                    } else if (isMarked) {
                      btnClass = 'bg-purple-600 text-white font-bold';
                    } else if (isAnswered) {
                      btnClass = 'bg-emerald-600 text-white font-bold';
                    } else if (isVisited) {
                      btnClass = 'bg-amber-600 text-white font-bold';
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCurrentAptitudeIndex(idx)}
                        className={`h-9 rounded-lg text-xs font-bold transition flex items-center justify-center relative cursor-pointer ${btnClass} ${
                          isCurrent ? 'ring-2 ring-indigo-400 shadow-md scale-105' : 'hover:opacity-90'
                        }`}
                      >
                        <span>{idx + 1}</span>
                        {isAnswered && isMarked && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 absolute top-0.5 right-0.5 ring-1 ring-white" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* If coding questions exist, shortcut to jump to coding */}
              {questions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCurrentSection('CODING')}
                  className="w-full flex items-center justify-center space-x-2 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition cursor-pointer"
                >
                  <Code2 className="w-4 h-4 text-amber-400" />
                  <span>Switch to Coding Section ({questions.length} Problems)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Submit Button */}
              <button
                type="button"
                onClick={() => setFinishModalOpen(true)}
                className="w-full flex items-center justify-center space-x-2 p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                <span>Submit All & Complete</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* LEFT PANEL: Problem Details, Specifications, Sample Test Cases */}
            <div className={`w-full lg:w-5/12 bg-slate-900 border-r border-slate-800 flex-col h-full overflow-y-auto ${
              mobileTab === 'problem' ? 'flex' : 'hidden lg:flex'
            }`}>
              {/* Question Meta Header */}
              <div className="p-5 border-b border-slate-800/80 bg-slate-950/40">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800/60">
                  {currentQuestion?.category || 'General'}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  currentQuestion?.difficulty === 'Easy'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                    : currentQuestion?.difficulty === 'Medium'
                    ? 'bg-amber-950 text-amber-300 border border-amber-800/60'
                    : 'bg-rose-950 text-rose-300 border border-rose-800/60'
                }`}>
                  {currentQuestion?.difficulty}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-300">
                {currentAq?.marks || currentQuestion?.marks} Marks
              </span>
            </div>

            <h2 className="text-base font-bold text-white tracking-tight">
              {currentQuestionIndex + 1}. {currentQuestion?.title}
            </h2>
          </div>

          {/* Problem Statement Details */}
          <div className="p-5 space-y-5 text-xs text-slate-300 leading-relaxed overflow-y-auto">
            <div>
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider text-slate-400 mb-1.5">
                Description
              </h3>
              <p className="whitespace-pre-line text-slate-200">
                {currentQuestion?.description}
              </p>
            </div>

            {currentQuestion?.inputFormat && (
              <div>
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider text-slate-400 mb-1.5">
                  Input Format
                </h3>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-slate-300 whitespace-pre-line">
                  {currentQuestion.inputFormat}
                </div>
              </div>
            )}

            {currentQuestion?.outputFormat && (
              <div>
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider text-slate-400 mb-1.5">
                  Output Format
                </h3>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-slate-300 whitespace-pre-line">
                  {currentQuestion.outputFormat}
                </div>
              </div>
            )}

            {currentQuestion?.constraints && (
              <div>
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider text-slate-400 mb-1.5">
                  Constraints
                </h3>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-slate-300 whitespace-pre-line">
                  {currentQuestion.constraints}
                </div>
              </div>
            )}

            {/* Sample Test Cases */}
            <div>
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider text-slate-400 mb-2">
                Sample Test Cases
              </h3>
              <div className="space-y-3">
                {currentQuestion?.testCases?.map((tc, idx) => (
                  <div key={tc.id} className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <div className="text-[11px] text-slate-400 font-semibold mb-2">
                      <span>Sample Case {idx + 1}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase block mb-0.5">Input</span>
                        <pre className="bg-slate-900 p-2 rounded border border-slate-800/80 overflow-x-auto text-slate-200">
                          {tc.input}
                        </pre>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase block mb-0.5">Expected Output</span>
                        <pre className="bg-slate-900 p-2 rounded border border-slate-800/80 overflow-x-auto text-emerald-400">
                          {tc.expectedOutput}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Question Palette Footer in Left Panel */}
          <div className="mt-auto p-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <div className="flex items-center space-x-1.5 overflow-x-auto py-1">
              {aptitudeQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCurrentSection('APTITUDE')}
                  className="px-2 py-1 rounded-md text-[11px] font-bold transition flex items-center space-x-1 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-600 hover:text-white border border-indigo-500/40 cursor-pointer whitespace-nowrap mr-1"
                  title="Switch back to Aptitude Section"
                >
                  <Brain className="w-3 h-3" />
                  <span>Aptitude</span>
                </button>
              )}
              {questions.map((q, idx) => {
                const status = questionStatuses[q.questionId];
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentQuestionIndex(idx)}
                    className={`w-7 h-7 rounded-md text-xs font-bold transition flex items-center justify-center ${
                      idx === currentQuestionIndex
                        ? 'ring-2 ring-amber-400 bg-amber-500 text-slate-950 font-extrabold shadow-sm shadow-amber-500/30'
                        : status === 'ACCEPTED'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                        : status === 'PARTIAL'
                        ? 'bg-amber-950 text-amber-300 border border-amber-700'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setFinishModalOpen(true)}
                className="px-2.5 py-1 rounded-md text-xs font-bold transition flex items-center space-x-1 bg-amber-500/20 text-amber-300 hover:bg-amber-500 hover:text-slate-950 border border-amber-500/40 cursor-pointer whitespace-nowrap ml-1"
                title="Mandatory Training Feedback before submission"
              >
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span>Feedback ({ratedCount}/5)</span>
              </button>
            </div>

            <div className="flex items-center space-x-1 pl-2">
              <button
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex((i) => Math.max(0, i - 1))}
                className="p-1.5 rounded hover:bg-slate-800 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {currentQuestionIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="p-1.5 rounded hover:bg-slate-800"
                  title="Next Question"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setFinishModalOpen(true)}
                  className="flex items-center space-x-1.5 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm ml-1 cursor-pointer"
                  title="Complete Assessment and Open Training Feedback"
                >
                  <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                  <span>Submit Assessment</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Monaco Editor + Test Execution Output Console */}
        <div className={`w-full lg:w-7/12 flex-col h-full bg-slate-950 ${
          mobileTab === 'code' ? 'flex' : 'hidden lg:flex'
        }`}>
          {/* Code Editor Region */}
          <div className="flex-1 min-h-[300px] relative">
            <MonacoCodeEditor
              value={currentCode}
              onChange={setCurrentCode}
              language={currentLanguage}
              onLanguageChange={handleLanguageChange}
              onReset={handleResetCode}
              onClear={handleClearCode}
              disableCopyPaste={assessment.disableCopyPaste}
              onPasteBlocked={handlePasteBlocked}
            />
          </div>

          {/* Test Runner & Evaluation Console Region */}
          <div className="h-64 border-t border-slate-800 bg-slate-900/95 flex flex-col flex-shrink-0">
            {/* Console Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b border-slate-800 bg-slate-950 text-xs">
              <div className="flex items-center space-x-1 sm:space-x-2">
                <button
                  type="button"
                  onClick={() => setActiveConsoleTab('sample')}
                  className={`px-2.5 sm:px-3 py-1 rounded text-xs font-semibold transition ${
                    activeConsoleTab === 'sample'
                      ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Test Results
                </button>
                <button
                  type="button"
                  onClick={() => setActiveConsoleTab('custom')}
                  className={`px-2.5 sm:px-3 py-1 rounded text-xs font-semibold transition ${
                    activeConsoleTab === 'custom'
                      ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="hidden sm:inline">Custom Test Input</span>
                  <span className="sm:hidden">Custom</span>
                </button>
              </div>

              <div className="flex items-center space-x-2 sm:space-x-2.5">
                <button
                  type="button"
                  disabled={isRunning || isSubmitting}
                  onClick={handleRunCode}
                  className="flex items-center space-x-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-amber-400" />
                  <span>{isRunning ? 'Compiling...' : 'Run Code'}</span>
                </button>

                <button
                  type="button"
                  disabled={isRunning || isSubmitting}
                  onClick={handleSubmitCode}
                  className="flex items-center space-x-1.5 px-3 sm:px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/25 transition disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Evaluating...' : 'Submit Code'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFinishModalOpen(true)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition cursor-pointer"
                  title="Complete assessment and open mandatory training feedback"
                >
                  <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  <span>Submit Assessment</span>
                </button>
              </div>
            </div>

            {/* Console Output Viewer */}
            <div className="flex-1 p-4 overflow-y-auto font-mono text-xs">
              {activeConsoleTab === 'custom' ? (
                <div className="h-full flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase mb-1">Enter custom standard input data:</span>
                  <textarea
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Provide sample input here and click 'Run Code'..."
                    className="w-full flex-1 bg-slate-950 border border-slate-800 rounded p-2.5 text-slate-200 text-xs focus:ring-1 focus:ring-indigo-500 outline-none resize-none font-mono"
                  />
                </div>
              ) : submissionFeedback ? (
                // Evaluation Feedback against hidden test cases
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="flex items-center space-x-2">
                      {submissionFeedback.status === 'ACCEPTED' ? (
                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      )}
                      <div>
                        <span className="text-sm font-bold text-white">
                          {submissionFeedback.status.replace(/_/g, ' ')}
                        </span>
                        <p className="text-[11px] text-slate-400">
                          Passed {submissionFeedback.testCasesPassed} of {submissionFeedback.totalTestCases} test cases
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-bold text-emerald-400">
                        {submissionFeedback.marksObtained} / {submissionFeedback.totalMarks}
                      </span>
                      <span className="text-[11px] text-slate-400 block">Marks Earned</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {submissionFeedback.testCaseResults?.map((tcr: any, idx: number) => (
                      <div
                        key={idx}
                        className={`p-2 rounded border text-[11px] flex items-center justify-between ${
                          tcr.status === 'PASSED'
                            ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                            : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                        }`}
                      >
                        <span>Test Case {idx + 1} {tcr.isHidden && '(Hidden)'}</span>
                        {tcr.status === 'PASSED' ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      </div>
                    ))}
                  </div>
                </div>
              ) : sampleResults.length > 0 ? (
                // Sample Test Case Results
                <div className="space-y-3">
                  {sampleResults.map((res, idx) => {
                    const isPassed = res.status === 'PASSED';
                    const isError = res.status === 'ERROR';
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border transition-all ${
                          isPassed
                            ? 'bg-slate-950/80 border-emerald-900/40'
                            : isError
                            ? 'bg-slate-950/80 border-amber-900/40'
                            : 'bg-slate-950/80 border-rose-900/40'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-semibold mb-2">
                          <div className="flex items-center space-x-2">
                            {isPassed ? (
                              <CheckCircle className="w-4 h-4 text-emerald-400" />
                            ) : isError ? (
                              <AlertTriangle className="w-4 h-4 text-amber-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400" />
                            )}
                            <span className="text-white font-medium">Case {idx + 1}</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                isPassed
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : isError
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              }`}
                            >
                              {res.status}
                            </span>
                          </div>
                          <span className="text-slate-500 font-mono text-[10px]">{res.executionTime}ms</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">Input</span>
                            <pre className="p-2 bg-slate-900/90 border border-slate-800 rounded text-slate-300 font-mono whitespace-pre-wrap overflow-x-auto min-h-[38px]">
                              {res.input || '(empty)'}
                            </pre>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">Expected Output</span>
                            <pre className="p-2 bg-slate-900/90 border border-slate-800 rounded text-slate-300 font-mono whitespace-pre-wrap overflow-x-auto min-h-[38px]">
                              {res.expectedOutput || '(empty)'}
                            </pre>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">Actual Output</span>
                            <pre
                              className={`p-2 bg-slate-900/90 border rounded font-mono whitespace-pre-wrap overflow-x-auto min-h-[38px] ${
                                isPassed
                                  ? 'text-emerald-400 border-emerald-900/50'
                                  : isError
                                  ? 'text-amber-400 border-amber-900/50'
                                  : 'text-rose-400 border-rose-900/50'
                              }`}
                            >
                              {res.actualOutput || (isError ? '(errored before output)' : '(no output)')}
                            </pre>
                          </div>
                        </div>

                        {res.error && (
                          <div className="mt-2.5 pt-2 border-t border-slate-800/80">
                            <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider block mb-1">
                              Error Output / Traceback:
                            </span>
                            <pre className="p-2 bg-rose-950/30 border border-rose-900/50 rounded text-rose-300 text-[11px] font-mono whitespace-pre-wrap overflow-x-auto max-h-36">
                              {res.error}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                  Click 'Run Code' to test against sample test cases or 'Submit Code' for evaluation.
                </div>
              )}
            </div>
          </div>
        </div>
      </>
    )}
  </div>

      {/* MANDATORY POST-ASSESSMENT TRAINING FEEDBACK MODAL */}
      {finishModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border-2 border-amber-300 rounded-2xl max-w-2xl w-full shadow-2xl shadow-amber-500/15 overflow-hidden flex flex-col my-auto max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-amber-200 bg-gradient-to-r from-amber-50/90 via-white to-amber-50/90 flex-shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white border border-amber-400 shadow-sm">
                      Mandatory Feedback
                    </span>
                    <span className="text-[11px] font-semibold text-amber-900">
                      Agni College of Technology
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400/40" />
                    Training Feedback & Assessment Submission
                  </h3>
                </div>

                {/* Progress Indicators */}
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      ratedCount === 5
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}
                  >
                    {ratedCount}/5 Stars
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      hasWrittenSuggestions
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {hasWrittenSuggestions ? 'Written: Done' : 'Written: Pending'}
                  </span>
                </div>
              </div>

              {/* Status Banner */}
              {isTimeUp ? (
                <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center gap-2.5 shadow-sm">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>
                    <strong className="text-amber-800">Assessment Time Has Concluded.</strong> Your answers have been preserved. Submit your feedback below to generate your final marks and class rankings.
                  </span>
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  You have currently solved <span className="text-emerald-600 font-bold">{solvedCount}</span> of <span className="text-slate-900 font-bold">{questions.length}</span> questions.
                  Once submitted, you will receive your final evaluation marks, ranking, and performance scorecard.
                  <span className="block mt-1 text-amber-700 font-medium">
                    ★ Complete the 5-star ratings and written feedback below to submit:
                  </span>
                </p>
              )}
            </div>

            {/* Scrollable Questions Body */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1 bg-gradient-to-b from-amber-50/30 via-white to-amber-50/10">
              {/* Question 1 */}
              <StarRatingInput
                questionNumber={1}
                label="How would you rate your overall coding skills after the training?"
                value={feedbackRatings.q1}
                onChange={(val) => setFeedbackRatings((prev) => ({ ...prev, q1: val }))}
              />

              {/* Question 2 */}
              <StarRatingInput
                questionNumber={2}
                label="How well do you understand basic programming concepts?"
                value={feedbackRatings.q2}
                onChange={(val) => setFeedbackRatings((prev) => ({ ...prev, q2: val }))}
              />

              {/* Question 3 */}
              <StarRatingInput
                questionNumber={3}
                label="How rate yourself to solving the coding problems?"
                value={feedbackRatings.q3}
                onChange={(val) => setFeedbackRatings((prev) => ({ ...prev, q3: val }))}
              />

              {/* Question 4 */}
              <StarRatingInput
                questionNumber={4}
                label="How would you rate the difficulty level of the coding skills?"
                value={feedbackRatings.q4}
                onChange={(val) => setFeedbackRatings((prev) => ({ ...prev, q4: val }))}
              />

              {/* Question 5 */}
              <StarRatingInput
                questionNumber={5}
                label="How well can you identify and debug errors in your code?"
                value={feedbackRatings.q5}
                onChange={(val) => setFeedbackRatings((prev) => ({ ...prev, q5: val }))}
              />

              {/* Question 6 - Written Text */}
              <div className="p-4 rounded-xl bg-white border border-amber-200/90 shadow-sm transition-all hover:border-amber-400 hover:shadow-md hover:shadow-amber-100/60 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <label htmlFor="feedback-suggestions" className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                    <span className="text-amber-500 font-bold mr-1.5">Q6.</span>
                    Improvements or additional support would you suggest for aptitude and coding training
                  </label>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 transition-colors ${
                      hasWrittenSuggestions
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {hasWrittenSuggestions ? 'Written ✓' : 'Required *'}
                  </span>
                </div>

                <textarea
                  id="feedback-suggestions"
                  rows={3}
                  value={feedbackSuggestions}
                  onChange={(e) => setFeedbackSuggestions(e.target.value)}
                  placeholder="Please write your suggestions, areas where you need additional support, topics you'd like more practice on..."
                  className="w-full bg-white border border-amber-200 rounded-lg p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/20 transition resize-none"
                />
                <div className="flex justify-between items-center text-[10px] text-slate-500">
                  <span>Your written feedback helps faculty tailor upcoming training sessions.</span>
                  <span className="font-semibold text-amber-700">{feedbackSuggestions.trim().length} characters</span>
                </div>
              </div>

              {/* Validation Error Banner */}
              {feedbackError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                  <span>{feedbackError}</span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-amber-200 bg-gradient-to-r from-amber-50/80 via-white to-amber-50/80 flex items-center justify-between gap-3 flex-shrink-0">
              {!isTimeUp ? (
                <button
                  type="button"
                  onClick={() => setFinishModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white hover:bg-amber-50 text-slate-700 border border-amber-200 text-xs font-semibold transition cursor-pointer shadow-sm"
                >
                  Continue Assessment
                </button>
              ) : (
                <span className="text-[11px] text-amber-800/80 italic font-medium">
                  Time expired &mdash; Submission mandatory
                </span>
              )}

              <button
                type="button"
                onClick={handleFinishAssessmentWithFeedback}
                disabled={!isFeedbackComplete || submittingFeedback}
                title={
                  !isFeedbackComplete
                    ? 'Please rate all 5 star questions and write your suggestions before submitting.'
                    : 'Submit your assessment and view your final scorecard.'
                }
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-xs font-bold transition shadow-md cursor-pointer ${
                  isFeedbackComplete && !submittingFeedback
                    ? 'bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-extrabold shadow-amber-500/30'
                    : 'bg-amber-100/70 text-amber-800/40 border border-amber-200/80 cursor-not-allowed'
                }`}
              >
                {submittingFeedback ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-amber-900/30 border-t-amber-900 rounded-full animate-spin" />
                    <span>Submitting Feedback...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                    <span>Yes, Submit Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
