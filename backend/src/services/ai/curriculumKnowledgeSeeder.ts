import fs from 'fs';
import path from 'path';
import { prisma } from '../../prisma.js';
import { vectorSearchService } from './vectorSearchService.js';
import { ParsedPage } from './documentParserService.js';
import { BUILTIN_CONCEPT_MODULES } from './builtinKnowledge.js';

export const DEFAULT_AI_CATEGORIES = [
  { name: 'Quantitative Aptitude', slug: 'quantitative-aptitude', description: 'Percentages, ratios, profit & loss, speed/distance, probability, permutations.', sortOrder: 1 },
  { name: 'Logical Reasoning', slug: 'logical-reasoning', description: 'Coding-decoding, syllogisms, blood relations, directions, puzzles, data sufficiency.', sortOrder: 2 },
  { name: 'Verbal Ability & Grammar', slug: 'verbal-ability', description: 'English grammar, error spotting, comprehension, vocabulary, para-jumbles.', sortOrder: 3 },
  { name: 'Data Interpretation', slug: 'data-interpretation', description: 'Tables, bar charts, pie charts, line graphs, caselets.', sortOrder: 4 },
  { name: 'Programming & DSA', slug: 'programming-dsa', description: 'Python, Java, C, C++, JavaScript, arrays, trees, graphs, dynamic programming.', sortOrder: 5 },
  { name: 'Core Computer Science', slug: 'core-cs', description: 'DBMS, Operating Systems, Computer Networks, OOP, Software Engineering.', sortOrder: 6 },
  { name: 'AI & Machine Learning', slug: 'ai-ml', description: 'Supervised learning, neural networks, RAG, transformers, statistics.', sortOrder: 7 },
  { name: 'Company & Interview Prep', slug: 'company-prep', description: 'TCS NQT, Infosys SP/DSE, Wipro Elite, Accenture, Amazon SDE, mock interviews.', sortOrder: 8 },
  { name: 'Mathematics', slug: 'mathematics', description: 'Calculus, linear algebra, discrete mathematics, probability & equations.', sortOrder: 9 },
  { name: 'General Academics', slug: 'general-academics', description: 'Study planning, uploaded notes, scientific concepts, general educational doubts.', sortOrder: 10 },
];

export const CORE_CS_AND_COMPANY_KNOWLEDGE: {
  title: string;
  category: string;
  subCategory: string;
  difficulty: string;
  sourceType: string;
  markdown: string;
}[] = [
  {
    title: 'Database Management Systems (DBMS) Placement Guide',
    category: 'Core Computer Science',
    subCategory: 'DBMS',
    difficulty: 'Intermediate',
    sourceType: 'TUTORIAL',
    markdown: `# Database Management Systems (DBMS)

## SQL Query Mastery
- SELECT, JOIN (INNER, LEFT, RIGHT, FULL), GROUP BY, HAVING, Subqueries, and Window Functions (ROW_NUMBER, DENSE_RANK, RANK).
- DELETE vs TRUNCATE vs DROP:
  - DELETE is a DML command that removes specific rows matching a WHERE clause and can be rolled back.
  - TRUNCATE is a DDL command that removes all rows from a table rapidly by deallocating data pages.
  - DROP removes both table data and schema definition completely.

## Normalization
- 1NF: Atomic column values, no repeating groups.
- 2NF: In 1NF and no partial dependency on composite primary keys.
- 3NF: In 2NF and no transitive dependency between non-key attributes.
- BCNF (Boyce-Codd Normal Form): Every determinant is a candidate key.

## ACID Properties & Transactions
- Atomicity: All operations succeed or none are applied (rollback).
- Consistency: Transactions move the database from one valid state to another preserving constraints.
- Isolation: Concurrent transactions execute without interfering with each other.
- Durability: Committed data persists even after crashes.

## Indexing & B+ Trees
- Clustered index defines physical row order; non-clustered index holds pointers to rows.
- B+ Trees keep all record pointers in leaf nodes linked sequentially for fast range scans.`,
  },
  {
    title: 'Operating Systems (OS) Interview Essentials',
    category: 'Core Computer Science',
    subCategory: 'Operating Systems',
    difficulty: 'Intermediate',
    sourceType: 'TUTORIAL',
    markdown: `# Operating Systems (OS)

## Processes vs Threads
- A process is an independent executing program with isolated virtual address space and Process Control Block (PCB).
- Threads share memory (heap, code, open files) inside the same process and keep separate stacks and registers, making context switches lighter.

## CPU Scheduling Algorithms
- FCFS (First Come First Serve), SJF (Shortest Job First), SRTF (preemptive), Round Robin (time quantum), Priority Scheduling.
- Convoy Effect occurs in FCFS when short CPU bursts wait behind a long CPU-bound process.

## Deadlocks & Banker's Algorithm
- Four Coffman conditions required simultaneously for deadlock: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.
- Prevent deadlocks by breaking at least one condition (e.g., strict lock ordering breaks Circular Wait).

## Virtual Memory & Paging
- Translation Lookaside Buffer (TLB) caches recent virtual-to-physical page translations.
- Page replacement policies: FIFO (suffers Belady's anomaly), LRU (Least Recently Used), Optimal.
- Thrashing occurs when active working sets exceed physical RAM and the OS spends more time paging than executing.`,
  },
  {
    title: 'Computer Networks & Web Protocols Reference',
    category: 'Core Computer Science',
    subCategory: 'Computer Networks',
    difficulty: 'Intermediate',
    sourceType: 'TUTORIAL',
    markdown: `# Computer Networks (CN)

## OSI 7-Layer & TCP/IP Model
- Layers: 1 Physical, 2 Data Link (MAC, ARP), 3 Network (IP, ICMP, Routing), 4 Transport (TCP, UDP), 5 Session, 6 Presentation, 7 Application (HTTP, DNS, SMTP).

## TCP vs UDP
- TCP provides connection-oriented, ordered, reliable byte streams using a 3-way handshake (SYN, SYN-ACK, ACK), flow control, and congestion control.
- UDP provides connectionless, low-overhead datagrams suited for DNS queries, VoIP, and real-time gaming.

## What Happens When You Enter a URL in a Browser
1. DNS resolution translates domain name to IP address.
2. Client opens a TCP connection via 3-way handshake.
3. TLS handshake negotiates cipher suite and verifies server certificate for HTTPS.
4. Browser sends HTTP GET request and receives HTML response.
5. Browser constructs DOM/CSSOM and renders the page.`,
  },
  {
    title: 'Object-Oriented Programming & SOLID Principles',
    category: 'Core Computer Science',
    subCategory: 'OOP & Design',
    difficulty: 'Intermediate',
    sourceType: 'TUTORIAL',
    markdown: `# Object-Oriented Programming (OOP)

## Four Pillars of OOP
- Encapsulation: Bundling data and methods inside a class while restricting direct internal access.
- Abstraction: Exposing essential interfaces while hiding implementation details.
- Inheritance: Reusing and extending behavior from base classes.
- Polymorphism: Compile-time (method overloading) and runtime (method overriding / dynamic dispatch).

## SOLID Design Principles
- Single Responsibility Principle (SRP): A class should have one reason to change.
- Open/Closed Principle (OCP): Open for extension, closed for modification.
- Liskov Substitution Principle (LSP): Subtypes must substitute safely for base types.
- Interface Segregation Principle (ISP): Prefer small focused interfaces over fat ones.
- Dependency Inversion Principle (DIP): Depend on abstractions, not concrete implementations.`,
  },
  {
    title: 'Company Placement Tracks: TCS NQT, Infosys SP/DSE, Wipro, Accenture, Amazon SDE',
    category: 'Company & Interview Prep',
    subCategory: 'Placement Tracks',
    difficulty: 'Intermediate',
    sourceType: 'COMPANY_PREP',
    markdown: `# CodeAssess Company Placement Tracks

## TCS NQT (Ninja, Digital & Prime)
- Part A Foundation (75 mins, 65 Questions): Numerical Ability, Reasoning Ability, Verbal Ability.
- Part B Advanced (90 mins, 25 MCQs + 2 Coding): Advanced Quantitative, Advanced Reasoning, Hands-on Coding (arrays, strings, math algorithms).
- Key Preparation Focus: Percentages, Time & Work, Speed/Distance, Coding-Decoding, Blood Relations, Error Spotting.

## Infosys SP & DSE (Specialist Programmer / Digital Specialist Engineer)
- Section 1 Mathematical Thinking (40 mins, 15 Questions): Combinatorics, number theory, probability.
- Section 2 Hands-on Algorithmic Coding (180 mins, 3 Complex Problems): Dynamic Programming (0/1 Knapsack, LCS), Binary Trees, Segment Trees, Graph BFS/DFS, Dijkstra, Topological Sort.

## Wipro Elite NLTH
- Round 1 Aptitude (48 mins, 48 Questions): Quantitative, Logical, Verbal.
- Round 2 Written Communication (20 mins): Essay / Business communication.
- Round 3 Coding Challenge (60 mins, 2 Problems): Array sorting, palindromes, matrix manipulation.

## Accenture Cognitive & Technical Assessment
- Round 1 (90 mins, 90 MCQs): English, Critical Thinking, Abstract Reasoning, Pseudo Code, Networking, Cloud & Cybersecurity basics.
- Round 2 (45 mins, 2 Coding Questions).

## Amazon SDE-1 Campus Track
- OA1 (20 mins, 7 Debugging Scenarios): Fix logical/edge-case bugs.
- OA2 (105 mins, 2 Algorithmic Coding Problems + Work Style Assessment): Binary Search, Sliding Window, Heaps, Trees/LCA, Graphs, plus Amazon Leadership Principles (Customer Obsession, Ownership, Bias for Action).`,
  },
];

export async function ensureDefaultAiCategories() {
  for (const cat of DEFAULT_AI_CATEGORIES) {
    await prisma.aiKnowledgeCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder },
      create: cat,
    });
  }
}

export async function syncPlatformKnowledgeToRag(uploadedById?: string) {
  await ensureDefaultAiCategories();

  const results: { title: string; status: string; chunks: number; embedded: number }[] = [];

  // 1. Index Core CS & Company Preparation guides
  for (const item of CORE_CS_AND_COMPANY_KNOWLEDGE) {
    const res = await vectorSearchService.ingestDocument({
      title: item.title,
      category: item.category,
      subCategory: item.subCategory,
      difficulty: item.difficulty,
      sourceType: item.sourceType,
      scope: 'GLOBAL',
      fileName: `${item.subCategory.toLowerCase().replace(/\s+/g, '_')}.md`,
      pages: [{ pageNumber: 1, text: item.markdown }],
      uploadedById,
    });
    results.push({
      title: item.title,
      status: res.duplicate ? 'SKIPPED_DUPLICATE' : res.document.status,
      chunks: res.chunksCreated,
      embedded: res.embeddedCount,
    });
  }

  // 2. Index existing AptitudeQuestion Bank from Database grouped by category
  const aptQuestions = await prisma.aptitudeQuestion.findMany({
    where: { isPublished: true },
    orderBy: [{ category: 'asc' }, { subCategory: 'asc' }],
  });

  if (aptQuestions.length > 0) {
    const grouped = new Map<string, typeof aptQuestions>();
    for (const q of aptQuestions) {
      const cat = q.category || 'QUANTITATIVE';
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat)!.push(q);
    }

    for (const [rawCat, list] of grouped.entries()) {
      const readableCat =
        rawCat === 'QUANTITATIVE'
          ? 'Quantitative Aptitude'
          : rawCat === 'LOGICAL'
          ? 'Logical Reasoning'
          : rawCat === 'VERBAL'
          ? 'Verbal Ability & Grammar'
          : rawCat === 'DATA_INTERPRETATION'
          ? 'Data Interpretation'
          : 'Quantitative Aptitude';

      const mdSections: string[] = [`# CodeAssess ${readableCat} Solved Question Bank\n`];
      for (const q of list) {
        let optsStr = '';
        try {
          const opts = JSON.parse(q.optionsJson) as { id: string; text: string }[];
          optsStr = opts.map((o) => `- ${o.id}: ${o.text}`).join('\n');
        } catch (_) {}

        mdSections.push(
          `## ${q.subCategory} (${q.difficulty})\n` +
            `**Question:** ${q.question}\n${optsStr}\n` +
            `**Correct Answer:** ${q.correctOption}\n` +
            (q.explanation ? `**Explanation:** ${q.explanation}\n` : '') +
            (q.shortcutMethod ? `**Shortcut Method:** ${q.shortcutMethod}\n` : '')
        );
      }

      const res = await vectorSearchService.ingestDocument({
        title: `CodeAssess ${readableCat} Bank (${list.length} Solved Items)`,
        category: readableCat,
        subCategory: 'Solved Question Bank',
        difficulty: 'Intermediate',
        sourceType: 'QUESTION_BANK',
        scope: 'GLOBAL',
        pages: [{ pageNumber: 1, text: mdSections.join('\n\n') }],
        uploadedById,
      });

      results.push({
        title: `CodeAssess ${readableCat} Bank`,
        status: res.duplicate ? 'SKIPPED_DUPLICATE' : res.document.status,
        chunks: res.chunksCreated,
        embedded: res.embeddedCount,
      });
    }
  }

  // 3. Index existing Coding Question Bank from Database
  const codingQuestions = await prisma.question.findMany({
    where: { isPublished: true },
    orderBy: { category: 'asc' },
  });

  if (codingQuestions.length > 0) {
    const md = [
      '# CodeAssess Programming & DSA Question Bank\n',
      ...codingQuestions.map(
        (q) =>
          `## ${q.title} (${q.category} - ${q.difficulty})\n` +
          `${q.description}\n` +
          `**Input Format:** ${q.inputFormat}\n` +
          `**Output Format:** ${q.outputFormat}\n` +
          `**Constraints:** ${q.constraints}\n` +
          (q.explanation ? `**Approach / Explanation:** ${q.explanation}\n` : '')
      ),
    ].join('\n\n');

    const res = await vectorSearchService.ingestDocument({
      title: `CodeAssess Coding Arena Problem Bank (${codingQuestions.length} Problems)`,
      category: 'Programming & DSA',
      subCategory: 'Coding Problems',
      difficulty: 'Intermediate',
      sourceType: 'QUESTION_BANK',
      scope: 'GLOBAL',
      pages: [{ pageNumber: 1, text: md }],
      uploadedById,
    });

    results.push({
      title: 'CodeAssess Coding Arena Problem Bank',
      status: res.duplicate ? 'SKIPPED_DUPLICATE' : res.document.status,
      chunks: res.chunksCreated,
      embedded: res.embeddedCount,
    });
  }

  // 4. Index Frontend Curriculum Chapters + Textbook Knowledge Packs (R.S. Aggarwal Quant/Reasoning, S.P. Bakshi English)
  const knowledgeFiles = [
    'codeassess_curriculum.json',
    'book_quant_agg_rag.json',
    'book_reasoning_agg_rag.json',
    'book_english_bakshi_rag.json',
  ];
  let loadedAnyJsonPack = false;

  for (const fileName of knowledgeFiles) {
    const candidates = [
      path.resolve(process.cwd(), 'assets/knowledge', fileName),
      path.resolve(process.cwd(), 'backend/assets/knowledge', fileName),
    ];
    const fp = candidates.find((p) => fs.existsSync(p));
    if (!fp) continue;
    loadedAnyJsonPack = true;
    try {
      const items = JSON.parse(fs.readFileSync(fp, 'utf-8')) as {
        title: string;
        category: string;
        subCategory: string;
        difficulty: string;
        sourceType: string;
        markdown: string;
      }[];
      for (const item of items) {
        const res = await vectorSearchService.ingestDocument({
          title: item.title,
          category: item.category,
          subCategory: item.subCategory,
          difficulty: item.difficulty || 'Beginner',
          sourceType: item.sourceType || 'LESSON',
          scope: 'GLOBAL',
          fileName,
          pages: [{ pageNumber: 1, text: item.markdown }],
          uploadedById,
        });
        results.push({
          title: item.title,
          status: res.duplicate ? 'SKIPPED_DUPLICATE' : res.document.status,
          chunks: res.chunksCreated,
          embedded: res.embeddedCount,
        });
      }
    } catch (err: any) {
      console.warn(`Knowledge pack parse warning (${fileName}):`, err.message);
    }
  }

  if (!loadedAnyJsonPack) {
    // Attempt dynamic import of frontend aptitude study guides if co-located in repo
    const logicalDataCandidates = [
      path.resolve(process.cwd(), '../frontend/src/data/aptitude/logicalReasoningData.ts'),
    ];
    for (const p of logicalDataCandidates) {
      if (fs.existsSync(p)) {
        try {
          const mod = await import(/* @vite-ignore */ `file://${p.replace(/\\/g, '/')}`);
          if (Array.isArray(mod.LOGICAL_REASONING_TOPICS)) {
            const pages: ParsedPage[] = mod.LOGICAL_REASONING_TOPICS.map((t: any, idx: number) => ({
              pageNumber: idx + 1,
              text: t.markdown || t.title,
            }));
            const res = await vectorSearchService.ingestDocument({
              title: 'Complete Logical Reasoning Study Guide (24SD311)',
              category: 'Logical Reasoning',
              subCategory: 'Complete Study Guide',
              difficulty: 'Beginner',
              sourceType: 'LESSON',
              scope: 'GLOBAL',
              pages,
              uploadedById,
            });
            results.push({
              title: 'Complete Logical Reasoning Study Guide (24SD311)',
              status: res.duplicate ? 'SKIPPED_DUPLICATE' : res.document.status,
              chunks: res.chunksCreated,
              embedded: res.embeddedCount,
            });
          }
        } catch (_) {}
      }
    }
  }

  // 5. Index Built-in Encyclopedic Concept Modules (DSA, AI/ML, Bayes, Grammar, SWE)
  for (const mod of BUILTIN_CONCEPT_MODULES) {
    const md = [
      `# ${mod.title}`,
      mod.summary,
      mod.formulaLatex ? `**Key Formula:** $$${mod.formulaLatex}$$` : '',
      mod.explanationMarkdown,
      mod.stepByStepMarkdown,
      mod.shortcut ? `**Shortcut / Exam Tip:** ${mod.shortcut}` : '',
      mod.codeSnippet
        ? `\`\`\`${mod.codeSnippet.language}\n${mod.codeSnippet.code}\n\`\`\`\n**Complexity:** ${mod.codeSnippet.complexity}`
        : '',
      mod.commonMistakes.length > 0
        ? `## Common Mistakes\n${mod.commonMistakes.map((m) => `- ${m}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const res = await vectorSearchService.ingestDocument({
      title: mod.title,
      category: mod.category,
      subCategory: mod.subCategory,
      difficulty: 'Intermediate',
      sourceType: 'CONCEPT_GUIDE',
      scope: 'GLOBAL',
      fileName: `${mod.id}.md`,
      pages: [{ pageNumber: 1, text: md }],
      uploadedById,
    });
    results.push({
      title: mod.title,
      status: res.duplicate ? 'SKIPPED_DUPLICATE' : res.document.status,
      chunks: res.chunksCreated,
      embedded: res.embeddedCount,
    });
  }

  return results;
}
