export interface ComplexityConceptSection {
  id: string;
  subtopic: string;
  summary: string;
  keyPoints: string[];
  codeExample: {
    title: string;
    snippet: string;
    complexity: string;
  };
}

export interface BigORow {
  notation: string;
  name: string;
  maxNIn1Sec: string;
  exampleAlgorithms: string;
  tier: 'emerald' | 'sky' | 'indigo' | 'amber' | 'rose';
}

export interface ComplexityQuizItem {
  id: string;
  title: string;
  snippet: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const BIG_O_BENCHMARKS: BigORow[] = [
  {
    notation: 'O(1)',
    name: 'Constant',
    maxNIn1Sec: 'Unlimited',
    exampleAlgorithms: 'Array index lookup, stack push/pop, XOR swap, mod check',
    tier: 'emerald',
  },
  {
    notation: 'O(log n)',
    name: 'Logarithmic',
    maxNIn1Sec: 'Up to 10^18',
    exampleAlgorithms: 'Binary Search, Binary Exponentiation, GCD (Euclidean), Heap push/pop',
    tier: 'emerald',
  },
  {
    notation: 'O(n)',
    name: 'Linear',
    maxNIn1Sec: '~10^7 – 10^8',
    exampleAlgorithms: "Two Pointers, Sliding Window, Kadane's Algorithm, BFS / DFS",
    tier: 'sky',
  },
  {
    notation: 'O(n log n)',
    name: 'Linearithmic',
    maxNIn1Sec: '~10^5 – 10^6',
    exampleAlgorithms: 'Merge Sort, Heap Sort, Divide & Conquer, Dijkstra (E log V)',
    tier: 'indigo',
  },
  {
    notation: 'O(n^2)',
    name: 'Quadratic',
    maxNIn1Sec: '~2,000 – 5,000',
    exampleAlgorithms: 'Bubble/Selection/Insertion Sort, DP on 2D grid/substrings (LCS, Edit Distance)',
    tier: 'amber',
  },
  {
    notation: 'O(2^n)',
    name: 'Exponential',
    maxNIn1Sec: 'n <= 22',
    exampleAlgorithms: 'Subsets generation, recursive Fibonacci without memoization, Hamiltonian checks',
    tier: 'rose',
  },
  {
    notation: 'O(n!)',
    name: 'Factorial',
    maxNIn1Sec: 'n <= 10',
    exampleAlgorithms: 'All string/array permutations, N-Queens backtracking search',
    tier: 'rose',
  },
];

export const COMPLEXITY_SECTIONS: ComplexityConceptSection[] = [
  {
    id: 'time-complexity',
    subtopic: 'Time complexity',
    summary:
      'Time complexity measures how the number of elementary operations grows with input size n — independent of CPU speed or compiler flags.',
    keyPoints: [
      'Count dominant operations inside the innermost repeating structure as a function T(n).',
      '10^7 to 10^8 simple operations execute cleanly in roughly 1 second in Java/C++/Python contest environments.',
      'Drop lower-order terms and constant multipliers: 3n^2 + 12n + 50 simplifies to O(n^2).',
    ],
    codeExample: {
      title: 'Two-Sum Hash Lookup vs Brute Force',
      snippet: `# Brute Force: n*(n-1)/2 pairs => O(n^2)\n# Hash Map: single pass dictionary lookup => O(n)`,
      complexity: 'Time: O(n) | Speedup: 1000x+ at n = 10^4',
    },
  },
  {
    id: 'space-complexity',
    subtopic: 'Space complexity',
    summary:
      'Space complexity equals Auxiliary Space (extra variables, arrays, hash maps, call stack) plus the memory occupied by the input itself.',
    keyPoints: [
      'In interview evaluation, "O(1) space" almost always refers to Auxiliary Space (modifying arrays/pointers in place).',
      'Recursive functions consume call-stack memory equal to their maximum recursion depth h -> O(h) space even without extra arrays.',
      'Iterative pointer algorithms (Floyd Cycle Detection, Reversal) reduce O(n) recursion stack down to O(1) space.',
    ],
    codeExample: {
      title: 'Auxiliary Space vs Input Space',
      snippet: `def reverse_in_place(arr):\n    l, r = 0, len(arr) - 1\n    while l < r:\n        arr[l], arr[r] = arr[r], arr[l]\n        l += 1; r -= 1`,
      complexity: 'Auxiliary Space: O(1) | Total Space: O(n)',
    },
  },
  {
    id: 'big-o-notation',
    subtopic: 'Big-O notation',
    summary:
      'Asymptotic notations describe upper, lower, and tight growth bounds: Big-O (<= upper bound), Big-Omega (>= lower bound), Big-Theta (== tight bound).',
    keyPoints: [
      'O(f(n)): Upper bound — algorithm takes at most c * f(n) steps for sufficiently large n (worst-case guarantee).',
      'Omega(f(n)): Lower bound — algorithm takes at least c * f(n) steps (best-case floor).',
      'Theta(f(n)): Tight bound when upper and lower asymptotic rates match (e.g., Merge Sort is always Theta(n log n)).',
    ],
    codeExample: {
      title: 'Order of Growth Comparison',
      snippet: `O(1) < O(log log n) < O(log n) < O(sqrt(n)) < O(n) < O(n log n) < O(n^2) < O(n^3) < O(2^n) < O(n!)`,
      complexity: 'Standard Placement Hierarchy',
    },
  },
  {
    id: 'best-average-worst',
    subtopic: 'Best, average and worst cases',
    summary:
      'An algorithm can run vastly faster on favorable inputs than pathological inputs. Placement interviewers evaluate Worst Case unless stated otherwise.',
    keyPoints: [
      'Linear Search: Best = O(1) (target at index 0), Average = O(n), Worst = O(n) (missing or last element).',
      'Quick Sort: Best/Average = O(n log n) (balanced pivot), Worst = O(n^2) (already sorted input with bad endpoint pivot).',
      'Bubble / Insertion Sort: Best = O(n) on already-sorted input; Worst = O(n^2) on reverse-sorted input.',
    ],
    codeExample: {
      title: 'Sorting Case Breakdown',
      snippet: `Merge Sort -> Best: O(n log n) | Avg: O(n log n) | Worst: O(n log n) | Space: O(n)\nQuick Sort -> Best: O(n log n) | Avg: O(n log n) | Worst: O(n^2) | Space: O(log n)`,
      complexity: 'Deterministic vs Randomized Bounds',
    },
  },
  {
    id: 'loop-analysis',
    subtopic: 'Complexity analysis of loops',
    summary:
      'Identify how the loop variable updates (additive vs multiplicative) and whether the inner loop depends on the outer loop index.',
    keyPoints: [
      'Additive step (i += k) running 0..n executes n/k iterations -> O(n).',
      'Multiplicative step (i *= 2 or i //= 2) reaches bound in log2(n) steps -> O(log n).',
      'Independent nested loops multiply (O(n) * O(m) = O(nm)); harmonic nested loops (j += i) sum to n(1 + 1/2 + ... + 1/n) = O(n log n).',
    ],
    codeExample: {
      title: 'Harmonic & Logarithmic Loop Patterns',
      snippet: `for i in range(1, n + 1):\n    for j in range(i, n + 1, i):  # j jumps by i -> n/1 + n/2 + ... + 1\n        ops += 1                  # Total = O(n log n)!`,
      complexity: 'Time: O(n log n) (Sieve / Divisor Pattern)',
    },
  },
  {
    id: 'recursive-complexity',
    subtopic: 'Recursive complexity',
    summary:
      'Solve recursive runtimes using Recursion Trees or the Master Theorem: T(n) = a * T(n / b) + f(n) for divide-and-conquer, or depth * branching factor for backtracking.',
    keyPoints: [
      'Binary Search: T(n) = T(n/2) + O(1) -> O(log n) time, O(log n) recursive stack space.',
      'Merge Sort: T(n) = 2T(n/2) + O(n) -> log n levels each doing n work -> O(n log n).',
      'Branching recursion (naive Fibonacci / subsets): T(n) = 2T(n-1) + O(1) -> O(2^n) calls, O(n) stack height.',
    ],
    codeExample: {
      title: 'Quick Recurrence Reference',
      snippet: `T(n) = T(n-1) + c     => O(n)\nT(n) = T(n/2) + c     => O(log n)\nT(n) = 2T(n/2) + n    => O(n log n)\nT(n) = 2T(n-1) + c    => O(2^n)`,
      complexity: 'Master Theorem + Tree Method',
    },
  },
  {
    id: 'comparing-algorithms',
    subtopic: 'Comparing algorithms',
    summary:
      'Derive the target Big-O complexity directly from constraint bounds n in online assessment & coding problem statements before writing code.',
    keyPoints: [
      'n <= 12 -> O(n!) permutations/backtracking is safe.',
      'n <= 20 -> O(2^n) bitmask/subset DP is safe.',
      'n <= 10^3 -> O(n^2) DP/nested loops passes.',
      'n <= 10^5 -> Must use O(n) or O(n log n); O(n^2) causes Time Limit Exceeded (TLE)!',
      'n <= 10^12+ -> Requires O(sqrt(n)), O(log n), or O(1) mathematical formula.',
    ],
    codeExample: {
      title: 'Constraint-to-Algorithm Rule of Thumb',
      snippet: `n = 10^5 in Placement OA => Avoid O(n^2) (~10^10 ops = TLE).\nAim for Two Pointers O(n), Sorting O(n log n), or HashMap O(n).`,
      complexity: 'Prevents TLE on Hidden Cases',
    },
  },
];

export const COMPLEXITY_QUIZZES: ComplexityQuizItem[] = [
  {
    id: 'cq-1',
    title: 'Inner Loop Shrinking by Half',
    snippet: `int c = 0;\nfor (int i = n; i > 0; i /= 2) {\n    for (int j = 0; j < i; j++) {\n        c++;\n    }\n}`,
    question: 'What is the worst-case time complexity of this nested loop?',
    options: ['O(n log n)', 'O(n)', 'O(n^2)', 'O(log n)'],
    correctIndex: 1,
    explanation: 'Total inner iterations = n + n/2 + n/4 + n/8 + ... < 2n. Geometric series sums cleanly to Theta(n).',
  },
  {
    id: 'cq-2',
    title: 'Square Root Bound',
    snippet: `i = 1\nwhile i * i <= n:\n    i += 1`,
    question: 'How many times does the while loop execute in terms of n?',
    options: ['O(n)', 'O(log n)', 'O(sqrt(n))', 'O(n^2)'],
    correctIndex: 2,
    explanation: 'The loop terminates when i^2 > n, which means i ~ sqrt(n). Used in Prime Check & Divisors (BAS007/BAS008).',
  },
  {
    id: 'cq-3',
    title: 'Sliding Window Inner While Loop',
    snippet: `int l = 0;\nfor (int r = 0; r < n; r++) {\n    sum += a[r];\n    while (sum > target) {\n        sum -= a[l++];\n    }\n}`,
    question: 'What is the time complexity of this variable sliding window?',
    options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(k)'],
    correctIndex: 2,
    explanation: 'Pointer r moves at most n times and pointer l also moves forward at most n times across the entire run -> 2n operations = O(n).',
  },
  {
    id: 'cq-4',
    title: 'Recursive Binary Search Space',
    snippet: `int bs(int a[], int l, int r, int x) {\n    if (l > r) return -1;\n    int m = l + (r - l) / 2;\n    if (a[m] == x) return m;\n    return a[m] < x ? bs(a, m+1, r, x) : bs(a, l, m-1, x);\n}`,
    question: 'What is the auxiliary space complexity of recursive vs iterative Binary Search?',
    options: [
      'Recursive O(1), Iterative O(1)',
      'Recursive O(log n), Iterative O(1)',
      'Recursive O(n), Iterative O(log n)',
      'Recursive O(n log n), Iterative O(1)',
    ],
    correctIndex: 1,
    explanation: 'Recursive calls push O(log n) stack frames before reaching the base case, whereas an iterative while loop uses O(1) auxiliary space.',
  },
  {
    id: 'cq-5',
    title: 'Constraint Mapping for n = 2 * 10^5',
    snippet: `Constraints: 1 <= N <= 2 * 10^5`,
    question: 'Which maximum time complexity guarantees passing all hidden test cases within 1 second?',
    options: ['O(n^2)', 'O(n^2 log n)', 'O(n log n) or O(n)', 'O(2^n)'],
    correctIndex: 2,
    explanation: 'At N = 2e5, N * log2(N) ~ 3.5e6 operations (passes easily), whereas N^2 ~ 4e10 causes Time Limit Exceeded.',
  },
];
