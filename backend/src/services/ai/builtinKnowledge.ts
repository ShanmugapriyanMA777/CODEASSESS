/**
 * Built-in Zero-API-Key Encyclopedic Curriculum Modules & Concept Solutions
 * Covers Quantitative Formulas, Coding/DSA, AI/ML, English Grammar, Probability/Bayes,
 * Software Engineering, Science, and Interview Frameworks.
 */

export interface BuiltinConceptModule {
  id: string;
  title: string;
  category: string;
  subCategory: string;
  keywords: string[];
  summary: string;
  formulaLatex?: string;
  shortcut?: string;
  explanationMarkdown: string;
  stepByStepMarkdown: string;
  commonMistakes: string[];
  codeSnippet?: { language: string; code: string; complexity: string };
}

export const BUILTIN_CONCEPT_MODULES: BuiltinConceptModule[] = [
  {
    id: 'two-sum-hashmap',
    title: 'Two Sum — Optimal Hash Map Pattern',
    category: 'Programming & DSA',
    subCategory: 'Arrays & Hashing',
    keywords: ['two sum', 'two-sum', 'hashmap', 'hash map', 'target sum', 'pair sum', 'complement'],
    summary: 'Find indices of two numbers in an array that add up to target in O(n) time using a hash map.',
    formulaLatex: '\\text{complement} = \\text{target} - \\text{nums}[i]',
    shortcut: 'Store seen values as {value: index} while scanning left-to-right; check complement BEFORE inserting.',
    explanationMarkdown: `### Concept: Two Sum Optimal Hash Map Approach

Instead of checking all $\\binom{n}{2}$ pairs in $O(n^2)$ time, invert the question at every index $i$:
> *"Have I already seen $\\text{target} - \\text{nums}[i]$ earlier in the array?"*

1. Initialize an empty dictionary \`seen = {}\` mapping \`value -> index\`.
2. Iterate once through \`nums\` with index \`i\` and value \`num\`.
3. Compute \`complement = target - num\`.
4. If \`complement\` is in \`seen\`, immediately return \`[seen[complement], i]\`.
5. Otherwise store \`seen[num] = i\`.`,
    stepByStepMarkdown: `### Step-by-Step Trace (\`nums = [2, 7, 11, 15]\`, \`target = 9\`)
1. **Start:** \`seen = {}\`.
2. **Step 1 (\`i = 0, num = 2\`):** Complement is $9 - 2 = 7$. Is \`7\` in \`seen\`? No. Store \`seen[2] = 0\`.
3. **Step 2 (\`i = 1, num = 7\`):** Complement is $9 - 7 = 2$. Is \`2\` in \`seen\`? **Yes, at index 0!**
4. **Result:** Return \`[0, 1]\` because \`nums[0] + nums[1] = 2 + 7 = 9\`.`,
    commonMistakes: [
      'Inserting `seen[num] = i` BEFORE checking for `complement`, which causes using the same element twice (e.g. `nums=[3,3], target=6` or `nums=[3,2,4], target=6`).',
      'Sorting the array when original indices are requested (sorting changes indices unless you pair `(val, idx)`).',
    ],
    codeSnippet: {
      language: 'python',
      complexity: 'Time: $O(n)$ average (single pass hash lookup) | Space: $O(n)$ for the hash map',
      code: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,
    },
  },
  {
    id: 'binary-search',
    title: 'Binary Search & Logarithmic Search Space',
    category: 'Programming & DSA',
    subCategory: 'Searching',
    keywords: ['binary search', 'lower bound', 'upper bound', 'sorted array', 'o(log n)', 'mid'],
    summary: 'Divide a sorted search space in half each step for O(log n) lookup.',
    formulaLatex: '\\text{mid} = \\text{low} + \\lfloor (\\text{high} - \\text{low}) / 2 \\rfloor',
    shortcut: 'Use `low + (high - low) // 2` instead of `(low + high) // 2` to prevent 32-bit integer overflow in C++/Java.',
    explanationMarkdown: `### Concept: Binary Search

Binary Search works on **monotonic predicates** (such as sorted arrays). Each comparison halves the remaining search interval:
- Compare \`arr[mid]\` with \`target\`.
- If equal -> found at \`mid\`.
- If \`arr[mid] < target\` -> discard left half (\`low = mid + 1\`).
- If \`arr[mid] > target\` -> discard right half (\`high = mid - 1\`).`,
    stepByStepMarkdown: `### Step-by-Step Execution
1. Initialize pointers \`low = 0\`, \`high = n - 1\`.
2. While \`low <= high\`: compute \`mid = low + (high - low) // 2\`.
3. Shrink interval by discarding the irrelevant half based on \`arr[mid]\`.
4. If loop ends without match, return \`-1\`.`,
    commonMistakes: [
      'Using `while low < high` when returning inside the loop and missing the `low == high` element.',
      'Forgetting `+ 1` or `- 1` on `mid`, causing infinite loops when only 2 elements remain.',
    ],
    codeSnippet: {
      language: 'python',
      complexity: 'Time: $O(\\log n)$ | Space: $O(1)$ iterative ($O(\\log n)$ recursive stack)',
      code: `def binary_search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    },
  },
  {
    id: 'dynamic-programming',
    title: 'Dynamic Programming (Memoization & Tabulation)',
    category: 'Programming & DSA',
    subCategory: 'Dynamic Programming',
    keywords: ['dynamic programming', 'knapsack', 'lcs', 'memoization', 'tabulation', 'fibonacci', 'dp'],
    summary: 'Optimize overlapping subproblems with optimal substructure by caching results.',
    shortcut: 'Ask: (1) What is the state dp[i]? (2) What is the recurrence relation? (3) What are the base cases?',
    explanationMarkdown: `### Dynamic Programming (DP)

DP applies when a problem has two properties:
1. **Optimal Substructure:** Optimal solution builds from optimal solutions of subproblems.
2. **Overlapping Subproblems:** Naive recursion recomputes identical states exponentially often.

- **Top-Down (Memoization):** Recursion + cache (\`@lru_cache\` or memo dictionary).
- **Bottom-Up (Tabulation):** Iterative table fill from base case upward (avoids recursion limit and often reduces space to $O(1)$ or $O(n)$).`,
    stepByStepMarkdown: `### Step-by-Step 0/1 Knapsack Framework
1. Define state \`dp[w]\` = maximum value achievable with capacity \`w\`.
2. Initialize \`dp = [0] * (W + 1)\`.
3. For each item \`(wt, val)\`, iterate \`w\` backwards from \`W\` down to \`wt\` so each item is used at most once.
4. Transition: \`dp[w] = max(dp[w], dp[w - wt] + val)\`.`,
    commonMistakes: [
      'Iterating capacity forward in 1D 0/1 Knapsack (that solves Unbounded Knapsack instead!).',
      'Missing base cases like `dp[0] = 0` or negative index checks.',
    ],
    codeSnippet: {
      language: 'python',
      complexity: 'Time: $O(N \\cdot W)$ | Space: $O(W)$ with 1D array optimization',
      code: `def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    dp = [0] * (capacity + 1)
    for wt, val in zip(weights, values):
        for w in range(capacity, wt - 1, -1):
            dp[w] = max(dp[w], dp[w - wt] + val)
    return dp[capacity]`,
    },
  },
  {
    id: 'bayes-theorem',
    title: "Bayes' Theorem & Conditional Probability",
    category: 'Mathematics',
    subCategory: 'Probability',
    keywords: ['bayes', 'bayes theorem', 'bayesian', 'conditional probability', 'posterior', 'prior', 'likelihood'],
    summary: 'Update the probability of a hypothesis H given observed evidence E.',
    formulaLatex: 'P(A \\mid B) = \\frac{P(B \\mid A) \\cdot P(A)}{P(B)}',
    shortcut: 'Remember: Posterior = (Likelihood × Prior) / Evidence, where P(B) expands via Total Probability.',
    explanationMarkdown: `### Bayes' Theorem

Bayes' Theorem connects the conditional probability $P(A \\mid B)$ to its reverse conditional $P(B \\mid A)$:

$$P(A \\mid B) = \\frac{P(B \\mid A) \\cdot P(A)}{P(B)}$$

Where:
- $P(A)$: **Prior** probability of hypothesis $A$ before seeing evidence $B$.
- $P(B \\mid A)$: **Likelihood** of observing evidence $B$ if $A$ is true.
- $P(B)$: **Total Probability** of evidence: $P(B \\mid A)P(A) + P(B \\mid \\neg A)P(\\neg A)$.
- $P(A \\mid B)$: **Posterior** probability of $A$ given evidence $B$.`,
    stepByStepMarkdown: `### Worked Example (Diagnostic Screening)
Suppose 1% of a population has a condition ($P(D)=0.01$). A test catches 99% of true positives ($P(+\\mid D)=0.99$) and has a 2% false positive rate ($P(+\\mid \\neg D)=0.02$). If a person tests positive, find $P(D\\mid +)$:
1. **Step 1 (Prior & Complement):** $P(D) = 0.01$, $P(\\neg D) = 0.99$.
2. **Step 2 (Total Probability of Positive Test):**
   $$P(+) = (0.99 \\times 0.01) + (0.02 \\times 0.99) = 0.0099 + 0.0198 = 0.0297$$
3. **Step 3 (Apply Bayes' Formula):**
   $$P(D \\mid +) = \\frac{0.0099}{0.0297} = \\frac{1}{3} \\approx 33.33\\%$$`,
    commonMistakes: [
      'Confusing $P(A \\mid B)$ with $P(B \\mid A)$ (the Prosecutor Fallacy / Base-Rate Neglect).',
      'Forgetting to include the false-positive branch $P(B \\mid \\neg A)P(\\neg A)$ inside $P(B)$.',
    ],
  },
  {
    id: 'english-grammar-sva',
    title: 'Subject-Verb Agreement & Placement Grammar Rules',
    category: 'Verbal Ability & Grammar',
    subCategory: 'Grammar & Error Spotting',
    keywords: ['neither', 'either', 'nor', 'grammar', 'subject verb', 'error', 'sentence', 'was there', 'were there', 'tense', 'preposition'],
    summary: 'Rules for Neither/Nor, Either/Or proximity agreement, collective nouns, and exam error spotting.',
    shortcut: 'With Neither A nor B / Either A or B, always match the verb strictly to Subject B (closest to the verb)!',
    explanationMarkdown: `### Core Subject-Verb Agreement Rules

1. **Correlative Conjunctions (\`Neither ... nor\`, \`Either ... or\`, \`Not only ... but also\`):**
   The verb agrees with the **nearest subject** (Proximity Rule).
   - *Incorrect:* Neither he nor his friends **was** there.
   - *Correct:* Neither he nor his friends **were** there. *(closest subject = "friends" -> plural verb **were**)*
   - *Correct:* Neither his friends nor he **was** there. *(closest subject = "he" -> singular verb **was**)*
2. **Paired Phrases (\`along with\`, \`as well as\`, \`together with\`, \`in addition to\`):**
   The verb agrees with the **first subject** only (words inside \`as well as ...\` are parenthetical).
   - *Correct:* The captain, as well as the players, **is** practicing.
3. **Indefinite Pronouns (\`Each\`, \`Every\`, \`Everyone\`, \`Someone\`, \`Neither of\`, \`One of\`):**
   Always take a **singular verb**.
   - *Correct:* One of my friends **lives** in Chennai.`,
    stepByStepMarkdown: `### Step-by-Step Sentence Error Spotting Method
1. **Step 1:** Locate the main verb and ask "Who or what is performing this action?"
2. **Step 2:** Identify correlative connectors (\`neither...nor\`, \`as well as\`, \`one of\`).
3. **Step 3:** Apply agreement rule:
   - \`neither A nor B\` -> check **B** only.
   - \`A as well as B\` -> check **A** only.
4. **Step 4:** Verify tense consistency (\`since\` + point in time takes Perfect tense; \`for\` + duration).`,
    commonMistakes: [
      'Matching the verb to the noun immediately inside a prepositional phrase ("A bouquet of roses *are*" -> WRONG; "A bouquet ... *is*" -> CORRECT).',
      'Forgetting that "neither ... nor" reverses agreement depending on which subject comes second.',
    ],
  },
  {
    id: 'ai-ml-fundamentals',
    title: 'AI, Machine Learning, Neural Networks & RAG Foundations',
    category: 'AI & Machine Learning',
    subCategory: 'ML & LLM Architecture',
    keywords: ['machine learning', 'neural network', 'transformer', 'backpropagation', 'rag', 'gradient descent', 'overfitting', 'bias variance', 'supervised', 'unsupervised'],
    summary: 'Core Machine Learning paradigms, loss optimization, evaluation metrics, Transformers, and RAG.',
    formulaLatex: '\\text{Attention}(Q,K,V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V',
    shortcut: 'High training error = High Bias (Underfitting); High test error gap = High Variance (Overfitting).',
    explanationMarkdown: `### AI & Machine Learning Core Architecture

1. **Learning Paradigms:**
   - **Supervised Learning:** Labeled $(x, y)$ pairs (Linear/Logistic Regression, SVM, Decision Trees, XGBoost).
   - **Unsupervised Learning:** Unlabeled structure discovery (K-Means Clustering, PCA dimensionality reduction).
2. **Bias-Variance Tradeoff & Metrics:**
   - **Precision** $= \\frac{TP}{TP + FP}$ (important when false alarms are costly).
   - **Recall** $= \\frac{TP}{TP + FN}$ (important in medical screening / fraud detection).
   - **F1 Score** $= 2 \\cdot \\frac{\\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}}$.
3. **Retrieval-Augmented Generation (RAG):**
   Combines semantic + keyword retrieval over indexed document chunks with grounded reasoning so answers cite verified course notes rather than relying purely on static weights.`,
    stepByStepMarkdown: `### How RAG Pipeline Works Step-by-Step
1. **Ingest:** Extract text (PDF/DOCX/OCR), detect sections, split into overlapping semantic chunks.
2. **Embed & Index:** Convert chunks to dense vector embeddings and store alongside lexical metadata.
3. **Hybrid Retrieval:** Embed user query, compute cosine similarity + keyword density, filter above relevance threshold.
4. **Grounded Synthesis:** Supply top-$k$ chunks to the tutor engine with strict citation tracking.`,
    commonMistakes: [
      'Evaluating imbalanced datasets (like 99% negative fraud) using plain Accuracy instead of Precision/Recall/F1.',
      'Data leakage: normalizing or fitting scalers on the entire dataset before train/test split.',
    ],
  },
  {
    id: 'bigo-complexity-cheat-sheet',
    title: 'Asymptotic Complexity & Big-O Reference',
    category: 'Programming & DSA',
    subCategory: 'Complexity Analysis',
    keywords: ['big o', 'time complexity', 'space complexity', 'asymptotic', 'sorting', 'merge sort', 'quicksort', 'complexity'],
    summary: 'Standard time and space complexities for arrays, hash tables, trees, graphs, and sorting algorithms.',
    formulaLatex: 'O(1) < O(\\log n) < O(n) < O(n \\log n) < O(n^2) < O(2^n) < O(n!)',
    shortcut: 'Rule of thumb for coding contests (1 sec ~ 10^7-10^8 ops): n <= 10^5 allows O(n log n); n <= 10^3 allows O(n^2); n <= 20 allows O(2^n).',
    explanationMarkdown: `### Big-O Complexity Guide

| Data Structure / Algorithm | Average Time | Worst Time | Extra Space |
|---|---|---|---|
| Hash Table Lookup | $O(1)$ | $O(n)$ | $O(n)$ |
| Binary Search | $O(\\log n)$ | $O(\\log n)$ | $O(1)$ |
| Merge Sort | $O(n \\log n)$ | $O(n \\log n)$ | $O(n)$ |
| Quick Sort | $O(n \\log n)$ | $O(n^2)$ | $O(\\log n)$ |
| BFS / DFS on Graph | $O(V + E)$ | $O(V + E)$ | $O(V)$ |
| Dijkstra (Min-Heap) | $O((V+E)\\log V)$ | $O((V+E)\\log V)$ | $O(V)$ |`,
    stepByStepMarkdown: `### How to Analyze Loop Complexity
1. **Single Loop \`for i in range(n)\`:** $O(n)$.
2. **Halving Loop \`i = i // 2\`:** $O(\\log n)$.
3. **Nested Loop \`for i .. n: for j .. n\`:** $O(n^2)$ (even if inner loop starts at \`i + 1\`, sum is $\\frac{n(n-1)}{2} = O(n^2)$).
4. **Two Pointers / Sliding Window:** Even with an inner \`while\`, if each pointer moves monotonically at most $n$ times total, complexity is $O(n)$ amortized!`,
    commonMistakes: [
      'Assuming an inner `while` loop automatically implies $O(n^2)$ — check total pointer movements!',
      'Ignoring recursive call-stack depth or string slicing copies ($O(k)$ inside a loop).',
    ],
  },
  {
    id: 'software-engineering-git',
    title: 'Software Engineering, SDLC, Testing & REST APIs',
    category: 'Core Computer Science',
    subCategory: 'Software Engineering',
    keywords: ['software engineering', 'sdlc', 'agile', 'scrum', 'rest', 'api', 'git', 'testing', 'ci/cd', 'unit test'],
    summary: 'SDLC models, Agile/Scrum ceremonies, Testing Pyramid, HTTP/REST verbs & status codes.',
    shortcut: 'REST idempotency: GET, PUT, DELETE are idempotent; POST creates new resources and is NOT idempotent.',
    explanationMarkdown: `### Software Engineering Essentials

1. **SDLC Models:** Waterfall (sequential, rigid) vs Agile/Scrum (iterative sprints, daily standups, retrospectives, backlog refinement).
2. **REST API HTTP Methods & Status Codes:**
   - \`GET\` (200 OK), \`POST\` (201 Created), \`PUT/PATCH\` (200 OK), \`DELETE\` (200/204).
   - Client Errors: \`400\` Bad Request, \`401\` Unauthorized, \`403\` Forbidden, \`404\` Not Found.
   - Server Errors: \`500\` Internal Error, \`503\` Service Unavailable.
3. **Testing Pyramid:** Many fast Unit Tests at base -> Integration/API tests in middle -> Focused End-to-End tests at top.`,
    stepByStepMarkdown: `### Clean Pull Request & Debugging Checklist
1. **Reproduce reliably** with a minimal failing input or test case.
2. **Isolate layer:** UI state vs API payload vs DB query.
3. **Fix root cause** rather than masking symptoms.
4. **Verify edge cases** and run automated unit + integration tests.`,
    commonMistakes: [
      'Confusing `401 Unauthorized` (not logged in / missing token) with `403 Forbidden` (logged in, lacking role permissions).',
    ],
  },
];
