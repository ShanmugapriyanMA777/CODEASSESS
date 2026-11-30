import React from 'react';
import { Card, Button } from '../../components/ui';
import { Brain, Lightbulb, Zap } from 'lucide-react';

// Simple placeholder data for mock test
const mockQuestions = [
  {
    id: 'q1',
    question: 'What is the sum of the first 10 natural numbers?',
    options: [
      { id: 'a', text: '45' },
      { id: 'b', text: '55' },
      { id: 'c', text: '65' },
      { id: 'd', text: '75' },
    ],
    correctOption: 'b',
    explanation: 'Sum = n(n+1)/2 = 10*11/2 = 55.',
    shortcutMethod: 'Use formula n(n+1)/2 for quick sum.',
  },
  {
    id: 'q2',
    question: 'If x + y = 10 and x - y = 4, what is x?',
    options: [
      { id: 'a', text: '7' },
      { id: 'b', text: '8' },
      { id: 'c', text: '9' },
      { id: 'd', text: '10' },
    ],
    correctOption: 'c',
    explanation: 'Adding equations gives 2x = 14 → x = 7.',
    shortcutMethod: 'Add and subtract the two equations to isolate variables.',
  },
];

export const MockTest: React.FC<{questions?: typeof mockQuestions}> = ({questions = mockQuestions}) => {
  const [index, setIndex] = React.useState(0);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [showResult, setShowResult] = React.useState(false);

  const current = questions[index];

  const handleSubmit = () => {
    if (!selected) return;
    setShowResult(true);
  };

  const handleNext = () => {
    setIndex((i) => Math.min(i + 1, questions.length - 1));
    setSelected(null);
    setShowResult(false);
  };

  const handlePrev = () => {
    setIndex((i) => Math.max(i - 1, 0));
    setSelected(null);
    setShowResult(false);
  };

  return (
    <Card className="p-6 space-y-4 bg-slate-900/80 border border-slate-800 rounded-xl">
      <h3 className="text-lg font-bold text-white">Mock Test – Question {index + 1}/{questions.length}</h3>
      <p className="text-slate-300">{current.question}</p>
      <div className="grid gap-2">
        {current.options.map((opt) => (
          <button
            key={opt.id}
            disabled={showResult}
            onClick={() => setSelected(opt.id)}
            className={`p-2 rounded-md border transition ${
              selected === opt.id ? 'bg-indigo-500/15 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-200'}`}
          >
            {opt.id.toUpperCase()}. {opt.text}
          </button>
        ))}
      </div>
      {showResult ? (
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <span className="text-amber-200">Explanation: {current.explanation}</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-indigo-400" />
            <span className="text-indigo-200">Shortcut: {current.shortcutMethod}</span>
          </div>
          <div className={`mt-2 font-bold ${selected === current.correctOption ? 'text-emerald-400' : 'text-rose-400'}`}>
            {selected === current.correctOption ? 'Correct! 🎉' : `Incorrect (Correct: ${current.correctOption.toUpperCase()})`}
          </div>
        </div>
      ) : null}
      <div className="flex justify-between mt-4">
        <Button variant="outline" onClick={handlePrev} disabled={index === 0}>Previous</Button>
        {showResult ? (
          <Button variant={index === questions.length - 1 ? 'primary' : 'outline'} onClick={handleNext}>
            {index === questions.length - 1 ? 'Finish' : 'Next'}
          </Button>
        ) : (
          <Button variant="primary" onClick={handleSubmit} disabled={!selected}>Submit</Button>
        )}
      </div>
    </Card>
  );
};
