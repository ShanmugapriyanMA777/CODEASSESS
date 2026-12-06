export type CodingLanguage = 'python' | 'java' | 'cpp' | 'c';

export interface CodingSectionMeta {
  key: 'A' | 'B' | 'C' | 'D';
  title: string;
  subtitle: string;
  color: string;
}

export interface CodingTopicMeta {
  number: number;
  id: string;
  sectionKey: 'A' | 'B' | 'C' | 'D';
  title: string;
  shortTitle: string;
  difficultyFocus: string;
  description: string;
  subtopics: string[];
}

export interface CodingExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface CodingTestCase {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface CodingLanguageSolution {
  code: string;
  kind: 'standalone' | 'matched_function' | 'matched_helper' | 'batch_helpers' | 'conceptual';
  label: string;
  hasExactMatch?: boolean;
}

export interface CodingProblem {
  id: string;
  code: string;
  slug: string;
  sectionKey: 'A' | 'B' | 'C' | 'D';
  topicId: string;
  batchLabel: string;
  subtopic: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  judgeMode: 'stdin' | 'reference';
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: CodingExample[];
  testCases: CodingTestCase[];
  defaultCustomInput: string;
  complexity: {
    time: string;
    space: string;
  };
  solutions: Record<CodingLanguage, CodingLanguageSolution>;
  sourceNote?: string;
}

export interface CodingTopicHelper {
  topicId: string;
  batchLabel: string;
  files: Partial<Record<CodingLanguage, string | null>>;
  readmeNote: string;
  sharedModules: Partial<Record<'java' | 'cpp' | 'c', string>>;
}

export interface CodingDataset {
  version: string;
  title: string;
  totalProblems: number;
  sections: CodingSectionMeta[];
  topics: CodingTopicMeta[];
  topicHelpers: Record<string, CodingTopicHelper>;
  problems: CodingProblem[];
}

export interface CodingSubmissionRecord {
  id: string;
  problemId: string;
  language: CodingLanguage;
  status: string;
  passed: number;
  total: number;
  runtimeMs: number;
  code: string;
  timestamp: string;
}

export function buildStarterCode(problem: CodingProblem, lang: CodingLanguage): string {
  const safeFn =
    problem.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 28) || 'solve';

  if (problem.judgeMode === 'stdin') {
    switch (lang) {
      case 'python':
        return `import sys\n\ndef solve():\n    # ${problem.code}: ${problem.title}\n    # Expected Time: ${problem.complexity.time} | Space: ${problem.complexity.space}\n    data = sys.stdin.read().strip().splitlines()\n    # Write your solution here\n\nif __name__ == '__main__':\n    solve()\n`;
      case 'java':
        return `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // ${problem.code}: ${problem.title}\n        // Write your solution here\n    }\n}\n`;
      case 'cpp':
        return `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // ${problem.code}: ${problem.title}\n    // Write your solution here\n    return 0;\n}\n`;
      case 'c':
        return `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    // ${problem.code}: ${problem.title}\n    // Write your solution here\n    return 0;\n}\n`;
    }
  }

  switch (lang) {
    case 'python':
      return `# ${problem.code}: ${problem.title}\nclass Solution:\n    def ${safeFn}(self, *args):\n        # Write your implementation here\n        pass\n\nif __name__ == '__main__':\n    print("Ready to test: ${problem.title.replace(/"/g, '')}")\n`;
    case 'java':
      return `import java.util.*;\n\npublic class Main {\n    // ${problem.code}: ${problem.title}\n    public static void solve() {\n        // Write your implementation here\n    }\n\n    public static void main(String[] args) {\n        solve();\n    }\n}\n`;
    case 'cpp':
      return `#include <bits/stdc++.h>\nusing namespace std;\n\n// ${problem.code}: ${problem.title}\nint main() {\n    // Write your implementation here\n    return 0;\n}\n`;
    case 'c':
      return `#include <stdio.h>\n#include <stdlib.h>\n\n// ${problem.code}: ${problem.title}\nint main(void) {\n    // Write your implementation here\n    return 0;\n}\n`;
  }
}
