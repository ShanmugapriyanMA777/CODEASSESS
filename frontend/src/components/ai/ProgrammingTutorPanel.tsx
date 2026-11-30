import React, { useState } from 'react';
import { MonacoCodeEditor } from '../editor/MonacoCodeEditor';
import { AiMessageRenderer } from './AiMessageRenderer';
import { aiApi } from '../../services/aiApi';
import {
  Play,
  Bug,
  BookOpen,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  Bookmark,
} from 'lucide-react';

const STARTER_BY_LANG: Record<string, string> = {
  python: `def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = low + (high - low) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\nnums = list(map(int, input().split()))\ntarget = int(input())\nprint(binary_search(nums, target))`,
  c: `#include <stdio.h>\n\nint main(void) {\n    int a, b;\n    if (scanf("%d %d", &a, &b) == 2) {\n        printf("%d\\n", a + b);\n    }\n    return 0;\n}`,
  cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    if (cin >> n) {\n        cout << (n % 2 == 0 ? "EVEN" : "ODD") << endl;\n    }\n    return 0;\n}`,
  java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextInt()) {\n            int n = sc.nextInt();\n            System.out.println(n * n);\n        }\n    }\n}`,
};

interface TestCaseRow {
  input: string;
  expected_output: string;
}

interface ProgrammingTutorPanelProps {
  onSaved?: () => void;
}

export const ProgrammingTutorPanel: React.FC<ProgrammingTutorPanelProps> = ({ onSaved }) => {
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(STARTER_BY_LANG.python);
  const [genPrompt, setGenPrompt] = useState('');
  const [testCases, setTestCases] = useState<TestCaseRow[]>([
    { input: '2 5 8 12 16 23\n12', expected_output: '3' },
    { input: '1 3 5 7\n4', expected_output: '-1' },
  ]);
  const [busyAction, setBusyAction] = useState<'run' | 'debug' | 'explain' | 'generate' | null>(null);
  const [execSummary, setExecSummary] = useState<any | null>(null);
  const [aiMarkdown, setAiMarkdown] = useState<string>('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleLanguageChange = (nextLang: string) => {
    setLanguage(nextLang);
    setCode(STARTER_BY_LANG[nextLang] || STARTER_BY_LANG.python);
    setExecSummary(null);
  };

  const handleRunCode = async () => {
    setBusyAction('run');
    setErrorBanner(null);
    try {
      const res = await aiApi.evaluateCode({
        language,
        code,
        test_cases: testCases.map((tc) => ({
          input: tc.input,
          expected_output: tc.expected_output.trim() === '' ? undefined : tc.expected_output,
        })),
        topic: 'Programming Tutor Sandbox',
      });
      if (res.success) setExecSummary(res.data);
    } catch (err: any) {
      setErrorBanner(err.response?.data?.message || 'Code execution failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDebugCode = async () => {
    setBusyAction('debug');
    setErrorBanner(null);
    try {
      const res = await aiApi.debugCode({
        language,
        code,
        stdin: testCases[0]?.input || '',
      });
      if (res.success) {
        setAiMarkdown(res.data.debug_markdown || '');
        if (res.data.sandbox_result) {
          setExecSummary({
            compiled: res.data.sandbox_result.compiled,
            isolation_mode: res.data.sandbox_result.isolation_mode,
            results: [
              {
                case_index: 1,
                status: res.data.sandbox_result.status === 'Accepted' ? 'PASSED' : 'ERROR',
                execution_status: res.data.sandbox_result.status,
                actual_output: res.data.sandbox_result.stdout,
                stderr: res.data.sandbox_result.stderr,
                execution_time_ms: res.data.sandbox_result.execution_time_ms,
              },
            ],
          });
        }
      }
    } catch (err: any) {
      setErrorBanner(err.response?.data?.message || 'Debug analysis failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExplainCode = async () => {
    setBusyAction('explain');
    setErrorBanner(null);
    try {
      const res = await aiApi.explainCode({ language, code });
      if (res.success) {
        setAiMarkdown(res.data.explanation_markdown || '');
      }
    } catch (err: any) {
      setErrorBanner(err.response?.data?.message || 'Code explanation failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleGenerateCode = async () => {
    if (!genPrompt.trim()) return;
    setBusyAction('generate');
    setErrorBanner(null);
    try {
      const res = await aiApi.generateCode({ prompt: genPrompt.trim(), language });
      if (res.success) {
        setAiMarkdown(res.data.markdown || '');
        if (res.data.code) setCode(res.data.code);
      }
    } catch (err: any) {
      setErrorBanner(err.response?.data?.message || 'Code generation failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveExplanation = async () => {
    if (!aiMarkdown) return;
    await aiApi.saveExplanation({
      title: `${language.toUpperCase()} Tutor Explanation`,
      domain: 'programming',
      topic: language,
      content: aiMarkdown,
    });
    setSavedNotice(true);
    onSaved?.();
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto p-4 space-y-4 bg-sky-50/20 dark:bg-slate-950">
      {/* Generate from Prompt Strip */}
      <div className="flex flex-col sm:flex-row gap-2 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-sky-200 dark:border-slate-800">
        <input
          type="text"
          value={genPrompt}
          onChange={(e) => setGenPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void handleGenerateCode()}
          placeholder="Generate a program (e.g., Write binary search or merge sort in Python/C/C++/Java)..."
          className="flex-1 px-3 py-2 text-xs rounded-xl border border-sky-200 dark:border-slate-700 bg-transparent"
        />
        <button
          type="button"
          onClick={() => void handleGenerateCode()}
          disabled={!!busyAction || !genPrompt.trim()}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          {busyAction === 'generate' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>Generate Code</span>
        </button>
      </div>

      {/* Editor + Actions + Test Cases */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[420px]">
        <div className="lg:col-span-7 flex flex-col rounded-2xl overflow-hidden border border-sky-200 dark:border-slate-800 bg-slate-900">
          <div className="px-3 py-2 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-100"
            >
              <option value="python">Python</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
            </select>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleRunCode()}
                disabled={!!busyAction}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {busyAction === 'run' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Run Code</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDebugCode()}
                disabled={!!busyAction}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {busyAction === 'debug' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Bug className="w-3.5 h-3.5" />}
                <span>Debug Code</span>
              </button>
              <button
                type="button"
                onClick={() => void handleExplainCode()}
                disabled={!!busyAction}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {busyAction === 'explain' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookOpen className="w-3.5 h-3.5" />}
                <span>Explain Code</span>
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-[340px]">
            <MonacoCodeEditor
              value={code}
              onChange={setCode}
              language={language}
              onLanguageChange={handleLanguageChange}
              onReset={() => setCode(STARTER_BY_LANG[language] || '')}
              onClear={() => setCode('')}
            />
          </div>
        </div>

        {/* Right: Test Cases + Sandbox Output Panel */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Test Cases
              </h3>
              <button
                type="button"
                onClick={() => setTestCases((p) => [...p, { input: '', expected_output: '' }])}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Case
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {testCases.map((tc, i) => (
                <div key={i} className="p-2 rounded-xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>Case #{i + 1}</span>
                    {testCases.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setTestCases((p) => p.filter((_, idx) => idx !== i))}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <textarea
                      rows={2}
                      value={tc.input}
                      onChange={(e) =>
                        setTestCases((p) => p.map((x, idx) => (idx === i ? { ...x, input: e.target.value } : x)))
                      }
                      placeholder="stdin..."
                      className="text-[11px] font-mono p-1.5 rounded border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <textarea
                      rows={2}
                      value={tc.expected_output}
                      onChange={(e) =>
                        setTestCases((p) => p.map((x, idx) => (idx === i ? { ...x, expected_output: e.target.value } : x)))
                      }
                      placeholder="expected output..."
                      className="text-[11px] font-mono p-1.5 rounded border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sandbox Output Panel */}
          <div className="flex-1 bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-2 overflow-y-auto max-h-60">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Output Panel
              </h3>
              {execSummary?.isolation_mode && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 dark:bg-slate-800 text-blue-700 dark:text-sky-300">
                  {execSummary.isolation_mode}
                </span>
              )}
            </div>

            {errorBanner && <p className="text-xs text-rose-600 font-semibold">{errorBanner}</p>}

            {!execSummary ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Click <strong>Run Code</strong> or <strong>Debug Code</strong> to execute against test cases.
              </p>
            ) : (
              <div className="space-y-2">
                {execSummary.results?.map((r: any) => (
                  <div
                    key={r.case_index}
                    className={`p-2.5 rounded-xl border text-xs ${
                      r.status === 'PASSED'
                        ? 'border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20'
                        : 'border-rose-200 bg-rose-50/50 dark:bg-rose-950/20'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold mb-1">
                      <span className="flex items-center gap-1">
                        {r.status === 'PASSED' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        )}
                        Case {r.case_index}: {r.execution_status}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{r.execution_time_ms}ms</span>
                    </div>
                    {r.actual_output !== undefined && (
                      <pre className="text-[11px] font-mono whitespace-pre-wrap bg-white/80 dark:bg-slate-950 p-1.5 rounded border border-slate-200 dark:border-slate-800">
                        {r.actual_output || '(no stdout)'}
                      </pre>
                    )}
                    {r.stderr && (
                      <pre className="mt-1 text-[11px] font-mono whitespace-pre-wrap text-rose-700 dark:text-rose-300 bg-rose-100/50 dark:bg-rose-950/40 p-1.5 rounded">
                        {r.stderr}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Explanation / Debugging Breakdown */}
      {aiMarkdown && (
        <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between border-b border-sky-100 dark:border-slate-800 pb-2">
            <span className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-sky-300">
              Programming Tutor Explanation
            </span>
            <button
              type="button"
              onClick={() => void handleSaveExplanation()}
              className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{savedNotice ? 'Saved!' : 'Save Explanation'}</span>
            </button>
          </div>
          <AiMessageRenderer content={aiMarkdown} />
        </div>
      )}
    </div>
  );
};
