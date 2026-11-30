import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  Badge,
  Tabs,
  ProgressBar,
  Modal,
} from '../../components/ui';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Code2,
  Brain,
  FileCheck2,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Database,
  Cpu,
  Globe,
  Layers,
  Award,
  BookOpen,
  Play,
  Check,
} from 'lucide-react';
import { useAiContext } from '../../contexts/AiContext';

interface CompanyTrack {
  id: string;
  name: string;
  role: string;
  tagline: string;
  badge: string;
  difficulty: 'Medium' | 'Hard';
  color: 'indigo' | 'violet' | 'blue' | 'emerald' | 'amber';
  rounds: {
    name: string;
    description: string;
    duration: string;
    questionsCount: string;
  }[];
  roadmap: {
    step: string;
    topics: string[];
    completed: boolean;
  }[];
  mockAssessmentTitle: string;
  mockDurationMinutes: number;
}

export const PlacementPrep: React.FC = () => {
  const { setPageContext } = useAiContext();
  const [activeTab, setActiveTab] = useState<'TRACKS' | 'CORE_CS' | 'ROADMAP'>('TRACKS');
  const [selectedTrack, setSelectedTrack] = useState<CompanyTrack | null>(null);
  const [activeCsSubject, setActiveCsSubject] = useState<'DBMS' | 'OS' | 'NETWORKS' | 'OOP'>('DBMS');

  React.useEffect(() => {
    setPageContext({
      category: 'Company & Interview Prep',
      topic: selectedTrack ? selectedTrack.name : activeTab === 'CORE_CS' ? activeCsSubject : 'Campus Placement Hub',
      difficulty: selectedTrack?.difficulty || 'Intermediate',
    });
  }, [activeTab, selectedTrack, activeCsSubject, setPageContext]);

  const companyTracks: CompanyTrack[] = [
    {
      id: 'tcs',
      name: 'TCS NQT',
      role: 'Ninja & Digital / Prime',
      tagline: 'Tata Consultancy Services National Qualifier Test recruitment track',
      badge: 'High Hiring Volume',
      difficulty: 'Medium',
      color: 'indigo',
      rounds: [
        {
          name: 'Part A: Foundation Section',
          description: 'Numerical Ability, Reasoning Ability, and Verbal Ability',
          duration: '75 mins',
          questionsCount: '65 Questions',
        },
        {
          name: 'Part B: Advanced Section',
          description: 'Advanced Quantitative, Advanced Reasoning, and Hands-on Coding (2 Problems)',
          duration: '90 mins',
          questionsCount: '25 MCQs + 2 Coding',
        },
      ],
      roadmap: [
        { step: 'Quantitative Foundations', topics: ['Percentages', 'Time & Work', 'Speed Distance & Time', 'Profit/Loss'], completed: true },
        { step: 'Logical Patterns', topics: ['Coding-Decoding', 'Blood Relations', 'Data Interpretation'], completed: true },
        { step: 'Verbal Fluency', topics: ['Sentence Completion', 'Spotting Errors', 'Para Jumbles'], completed: false },
        { step: 'Hands-on Coding', topics: ['Array Manipulations', 'String Matching', 'Basic Math Algorithms'], completed: false },
      ],
      mockAssessmentTitle: 'TCS NQT Full-Length Timed Mock 2026',
      mockDurationMinutes: 120,
    },
    {
      id: 'infosys',
      name: 'Infosys SP & DSE',
      role: 'Specialist Programmer & Digital Specialist Engineer',
      tagline: 'Infosys Certification and algorithmic technical hiring track',
      badge: 'High Package',
      difficulty: 'Hard',
      color: 'violet',
      rounds: [
        {
          name: 'Section 1: Mathematical Thinking',
          description: 'High-level combinatorics, number theory, and probability',
          duration: '40 mins',
          questionsCount: '15 Questions',
        },
        {
          name: 'Section 2: Hands-on Algorithmic Coding',
          description: 'Dynamic Programming, Trees & Graphs, Greedy problems',
          duration: '180 mins',
          questionsCount: '3 Complex Coding Problems',
        },
      ],
      roadmap: [
        { step: 'Advanced Data Structures', topics: ['Binary Trees', 'Segment Trees', 'Disjoint Set Union'], completed: true },
        { step: 'Dynamic Programming', topics: ['0/1 Knapsack', 'Longest Common Subsequence', 'Matrix Chain'], completed: false },
        { step: 'Graph Theory', topics: ['BFS/DFS', "Dijkstra's", 'Topological Sort'], completed: false },
      ],
      mockAssessmentTitle: 'Infosys DSE/SP Algorithmic Mock 2026',
      mockDurationMinutes: 150,
    },
    {
      id: 'wipro',
      name: 'Wipro Elite NLTH',
      role: 'Project Engineer (Elite & Turbo)',
      tagline: 'Wipro National Level Talent Hunt assessment standard',
      badge: 'Core Assessment',
      difficulty: 'Medium',
      color: 'blue',
      rounds: [
        {
          name: 'Aptitude Test',
          description: 'Quantitative, Logical Reasoning, and Verbal Ability',
          duration: '48 mins',
          questionsCount: '48 Questions',
        },
        {
          name: 'Written Communication',
          description: 'Essay writing / Business communication test',
          duration: '20 mins',
          questionsCount: '1 Topic',
        },
        {
          name: 'Coding Challenge',
          description: 'Data structures and basic problem-solving in Python/Java/C++',
          duration: '60 mins',
          questionsCount: '2 Coding Problems',
        },
      ],
      roadmap: [
        { step: 'Speed Math & Mental Tricks', topics: ['Ratio & Proportion', 'Divisibility', 'Averages'], completed: true },
        { step: 'Deductive Logic', topics: ['Syllogisms', 'Seating Arrangements', 'Direction Sense'], completed: true },
        { step: 'Coding Practice', topics: ['Palindrome Strings', 'Array Sorting', 'Matrix Calculations'], completed: true },
      ],
      mockAssessmentTitle: 'Wipro Elite NLTH Standard Practice Mock',
      mockDurationMinutes: 90,
    },
    {
      id: 'accenture',
      name: 'Accenture Cognitive',
      role: 'Associate Software Engineer (ASE & FSE)',
      tagline: 'Accenture Cognitive and Technical Assessment Pattern',
      badge: 'Rapid Elimination',
      difficulty: 'Medium',
      color: 'emerald',
      rounds: [
        {
          name: 'Cognitive & Technical Assessment',
          description: 'English, Critical Thinking, Abstract Reasoning, MS Office, Pseudo Code & Networking',
          duration: '90 mins',
          questionsCount: '90 MCQs',
        },
        {
          name: 'Coding Assessment',
          description: '2 Coding questions to be solved in chosen programming language',
          duration: '45 mins',
          questionsCount: '2 Coding Questions',
        },
      ],
      roadmap: [
        { step: 'Pseudo-Code Decoding', topics: ['Loop Invariants', 'Bitwise Operators', 'Recursion Trees'], completed: true },
        { step: 'Abstract Reasoning', topics: ['Spatial Visualizations', 'Pattern Matching', 'Analogies'], completed: false },
        { step: 'Technical Fundamentals', topics: ['Cloud Basics', 'Computer Networks', 'Cyber Security'], completed: false },
      ],
      mockAssessmentTitle: 'Accenture Cognitive & Technical Mock Test',
      mockDurationMinutes: 90,
    },
    {
      id: 'amazon',
      name: 'Amazon SDE',
      role: 'Software Development Engineer I (Campus)',
      tagline: 'Amazon campus placement and internships track with Leadership Principles',
      badge: 'FAANG / Tier-1',
      difficulty: 'Hard',
      color: 'amber',
      rounds: [
        {
          name: 'Online Assessment 1 (OA1)',
          description: 'Code Debugging & Code Quality Assessment',
          duration: '20 mins',
          questionsCount: '7 Debugging Scenarios',
        },
        {
          name: 'Online Assessment 2 (OA2)',
          description: 'Data Structures, Algorithms & Work Style Assessment',
          duration: '105 mins',
          questionsCount: '2 Complex Problems + Survey',
        },
      ],
      roadmap: [
        { step: 'Algorithmic Mastery', topics: ['Binary Search', 'Sliding Window', 'Heaps & Priority Queues'], completed: true },
        { step: 'Tree & Graph Traversal', topics: ['LCA', 'Lowest Cost Path', 'Trie Structure'], completed: false },
        { step: 'Leadership Principles', topics: ['Customer Obsession', 'Ownership', 'Bias for Action'], completed: true },
      ],
      mockAssessmentTitle: 'Amazon SDE-1 Algorithmic Mock Assessment',
      mockDurationMinutes: 120,
    },
  ];

  const coreCsModules = {
    DBMS: {
      title: 'Database Management Systems (DBMS)',
      icon: <Database className="w-5 h-5 text-indigo-400" />,
      concepts: [
        { name: 'SQL Query Mastery', desc: 'SELECT, JOIN (INNER, LEFT, RIGHT, FULL), GROUP BY, HAVING, Subqueries, Window Functions (ROW_NUMBER, DENSE_RANK).' },
        { name: 'Normalization', desc: '1NF, 2NF, 3NF, BCNF, avoiding insertion, deletion, and update anomalies.' },
        { name: 'ACID Properties & Transactions', desc: 'Atomicity, Consistency, Isolation, Durability, Two-Phase Locking (2PL), Concurrency Control.' },
        { name: 'Indexing & B+ Trees', desc: 'Clustered vs Non-Clustered Indexes, Query execution plans, hashing techniques.' },
      ],
      faqs: [
        { q: 'What is the difference between DELETE, TRUNCATE, and DROP?', a: 'DELETE is a DML command that removes specific rows (can be rolled back). TRUNCATE is a DDL command that resets the table storage quickly. DROP removes both data and table schema.' },
        { q: 'What is the purpose of foreign key constraints?', a: 'To enforce referential integrity between two relational tables, ensuring child records reference valid primary keys.' },
      ],
    },
    OS: {
      title: 'Operating Systems (OS)',
      icon: <Cpu className="w-5 h-5 text-violet-400" />,
      concepts: [
        { name: 'Processes vs Threads', desc: 'Process Control Block (PCB), Context Switching, Multithreading models, User vs Kernel threads.' },
        { name: 'CPU Scheduling Algorithms', desc: 'FCFS, SJF, Round Robin, Priority Scheduling, Preemptive vs Non-Preemptive scheduling.' },
        { name: 'Deadlocks & Prevention', desc: 'Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait. Bankers Algorithm.' },
        { name: 'Memory Management & Paging', desc: 'Virtual Memory, TLB, Page Faults, Page Replacement algorithms (FIFO, LRU, Optimal).' },
      ],
      faqs: [
        { q: 'What causes thrashing in an operating system?', a: 'When the CPU spends more time swapping pages in and out of memory than executing processes, usually due to insufficient RAM.' },
        { q: 'What is a race condition and how is it resolved?', a: 'When multiple threads access shared resources concurrently and the outcome depends on execution timing. Resolved using mutexes, semaphores, or locks.' },
      ],
    },
    NETWORKS: {
      title: 'Computer Networks (CN)',
      icon: <Globe className="w-5 h-5 text-blue-400" />,
      concepts: [
        { name: 'OSI & TCP/IP Model', desc: '7 layers of OSI (Physical, Data Link, Network, Transport, Session, Presentation, Application) and their protocols.' },
        { name: 'TCP vs UDP', desc: 'Connection-oriented reliable delivery with 3-way handshake vs connectionless fast datagrams.' },
        { name: 'Routing & IP Addressing', desc: 'IPv4 vs IPv6, Subnetting, CIDR, NAT, Distance Vector vs Link State routing.' },
        { name: 'HTTP, HTTPS & TLS', desc: 'Stateless protocol, HTTP methods (GET, POST, PUT, DELETE), SSL/TLS handshake and asymmetric encryption.' },
      ],
      faqs: [
        { q: 'What happens when you enter a URL in the browser?', a: '1. DNS lookup resolves hostname to IP. 2. TCP 3-way handshake opens connection. 3. TLS handshake secures channel. 4. HTTP GET request sent. 5. Server responds with HTML/CSS/JS. 6. Browser renders page.' },
        { q: 'How does the TCP 3-Way Handshake work?', a: 'Client sends SYN. Server replies with SYN-ACK. Client sends ACK. Connection is established.' },
      ],
    },
    OOP: {
      title: 'Object-Oriented Programming (OOP)',
      icon: <Layers className="w-5 h-5 text-emerald-400" />,
      concepts: [
        { name: 'The 4 Pillars of OOP', desc: 'Encapsulation (data hiding), Abstraction (hiding implementation), Inheritance (code reuse), Polymorphism (multiple forms).' },
        { name: 'Polymorphism: Compile vs Runtime', desc: 'Method Overloading (compile-time) vs Method Overriding (runtime with virtual functions/interfaces).' },
        { name: 'Abstract Classes vs Interfaces', desc: 'Abstract classes can hold state and method definitions; interfaces define pure behavioral contracts.' },
        { name: 'SOLID Design Principles', desc: 'Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.' },
      ],
      faqs: [
        { q: 'What is the Diamond Problem and how is it solved?', a: 'Ambiguity arising when a class inherits from two classes that have a common parent. Solved in C++ using virtual inheritance; in Java via interfaces and default methods.' },
      ],
    },
  };

  return (
    <div className="space-y-6">
      {/* Light-Blue Header Banner (Zero Black/Gray) */}
      <div className="bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 border border-sky-200 dark:border-slate-800 rounded-3xl p-6 relative overflow-hidden shadow-xs">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-blue-700 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1.5">
              <Briefcase className="w-4 h-4" />
              <span>Campus Placement Hub</span>
              <span>•</span>
              <span>Industry Recruitment Prep</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Placement Preparation Tracks
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Curated preparation roadmaps, company-specific test patterns, and core computer science interview essentials for top tech and service organizations.
            </p>
          </div>

          <div className="bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 rounded-2xl px-4 py-3 flex items-center space-x-3 text-xs max-w-sm shadow-xs">
            <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <span className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
              <strong className="text-slate-900 dark:text-slate-200">Practice Notice:</strong> All mock tests and modules are educational simulations modeled after recruitment syllabi and are not official company exams.
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs
        tabs={[
          { id: 'TRACKS', label: 'Company-Specific Tracks', icon: <Building2 className="w-4 h-4" /> },
          { id: 'CORE_CS', label: 'Technical Interview Essentials (CS)', icon: <Cpu className="w-4 h-4" /> },
          { id: 'ROADMAP', label: 'Preparation Roadmap', icon: <BookOpen className="w-4 h-4" /> },
        ]}
        activeTab={activeTab}
        onChange={(tab: any) => setActiveTab(tab)}
        variant="pills"
      />

      {/* TAB 1: COMPANY-SPECIFIC TRACKS (Animated Inside-Out) */}
      {activeTab === 'TRACKS' && (
        <div key="tab-tracks" className="space-y-6 animate-inside-out">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {companyTracks.map((track) => {
              const completedSteps = track.roadmap.filter((r) => r.completed).length;
              const progressPct = Math.round((completedSteps / track.roadmap.length) * 100);

              return (
                <Card
                  key={track.id}
                  hover
                  className="flex flex-col justify-between"
                >
                  <div>
                    {/* Track Header */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <Badge variant="indigo" size="xs">
                          {track.badge}
                        </Badge>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1.5">{track.name}</h3>
                        <p className="text-xs font-semibold text-blue-600 dark:text-indigo-400">{track.role}</p>
                      </div>
                      <Badge
                        variant={track.difficulty === 'Medium' ? 'medium' : 'hard'}
                        size="xs"
                      >
                        {track.difficulty}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                      {track.tagline}
                    </p>

                    {/* Rounds Breakdown (Light Sky Surface) */}
                    <div className="space-y-2 mb-4 bg-sky-50/75 dark:bg-slate-950/60 p-3.5 rounded-2xl border border-sky-100 dark:border-slate-800/80">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-slate-500 block">
                        Assessment Structure
                      </span>
                      {track.rounds.map((round, rIdx) => (
                        <div key={rIdx} className="text-xs border-b border-sky-100 dark:border-slate-800/50 last:border-0 pb-1.5 last:pb-0">
                          <div className="flex items-center justify-between text-slate-800 dark:text-slate-300 font-semibold">
                            <span>{round.name}</span>
                            <span className="text-blue-600 dark:text-slate-500 font-mono text-[11px]">{round.duration}</span>
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">{round.description}</span>
                        </div>
                      ))}
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <ProgressBar
                        value={progressPct}
                        label="Track Progress"
                        color={track.color}
                        size="sm"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-sky-100 dark:border-slate-800/80 flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      icon={<Play className="w-3.5 h-3.5" />}
                      onClick={() => setSelectedTrack(track)}
                    >
                      View Details & Mock
                    </Button>
                    <Link
                      to="/student/aptitude"
                      className="px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-blue-700 border border-sky-200 text-xs font-semibold transition"
                      title="Practice relevant Aptitude questions"
                    >
                      <Brain className="w-4 h-4" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: TECHNICAL INTERVIEW ESSENTIALS (CORE CS, Animated Inside-Out) */}
      {activeTab === 'CORE_CS' && (
        <div key="tab-core-cs" className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-inside-out">
          {/* Subject Selector Sidebar */}
          <div className="space-y-2">
            {[
              { id: 'DBMS', label: 'Database Systems (DBMS)', icon: <Database className="w-4 h-4" /> },
              { id: 'OS', label: 'Operating Systems (OS)', icon: <Cpu className="w-4 h-4" /> },
              { id: 'NETWORKS', label: 'Computer Networks (CN)', icon: <Globe className="w-4 h-4" /> },
              { id: 'OOP', label: 'Object-Oriented (OOP)', icon: <Layers className="w-4 h-4" /> },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveCsSubject(item.id as any)}
                className={`w-full flex items-center space-x-3 p-3.5 rounded-2xl text-xs font-bold transition-all duration-200 text-left cursor-pointer ${
                  activeCsSubject === item.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 scale-[1.01]'
                    : 'bg-white hover:bg-sky-50 text-slate-700 border border-sky-200'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Subject Content */}
          <div key={activeCsSubject} className="lg:col-span-3 space-y-5 animate-inside-out">
            <Card>
              <div className="flex items-center space-x-3 pb-4 border-b border-sky-100 dark:border-slate-800 mb-4">
                <div className="p-2.5 rounded-xl bg-sky-100/80 border border-sky-200">
                  {coreCsModules[activeCsSubject].icon}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {coreCsModules[activeCsSubject].title}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">High-frequency campus interview concepts</span>
                </div>
              </div>

              {/* Core Concepts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-6">
                {coreCsModules[activeCsSubject].concepts.map((concept, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-sky-50/75 dark:bg-slate-950/60 border border-sky-100 dark:border-slate-800/80 space-y-1.5"
                  >
                    <span className="text-xs font-bold text-blue-700 dark:text-indigo-400 block">{concept.name}</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{concept.desc}</p>
                  </div>
                ))}
              </div>

              {/* Top Interview Questions */}
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Frequently Asked Interview Questions</span>
              </h4>

              <div className="space-y-3">
                {coreCsModules[activeCsSubject].faqs.map((faq, fIdx) => (
                  <div
                    key={fIdx}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800/80 space-y-2"
                  >
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      Q: {faq.q}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-sky-50/70 dark:bg-slate-950/80 p-3 rounded-xl border border-sky-100 dark:border-slate-800">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: STEP-BY-STEP ROADMAP (Animated Inside-Out) */}
      {activeTab === 'ROADMAP' && (
        <Card key="tab-roadmap" className="space-y-6 animate-inside-out">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">4-Phase Placement Readiness Roadmap</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Follow this structured sequence from first principles to full-length assessment mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                step: 'Phase 1',
                title: 'Aptitude Fundamentals',
                desc: 'Master Percentages, Time & Work, Speed Distance, Syllogisms, and Blood Relations.',
                hours: '15-20 Hours',
                targetLink: '/student/aptitude',
                btnText: 'Practice Aptitude',
              },
              {
                step: 'Phase 2',
                title: 'Core Data Structures',
                desc: 'Arrays, Strings, HashMaps, Two Pointers, Binary Search, and Basic Recursion.',
                hours: '25-30 Hours',
                targetLink: '/student/practice',
                btnText: 'Coding Arena',
              },
              {
                step: 'Phase 3',
                title: 'CS Fundamentals',
                desc: 'DBMS Normalization & SQL Queries, Operating System Paging & Threads, OOP Principles.',
                hours: '15 Hours',
                targetLink: '#',
                onClick: () => setActiveTab('CORE_CS'),
                btnText: 'Review Core CS',
              },
              {
                step: 'Phase 4',
                title: 'Full-Length Timed Mocks',
                desc: 'Take combined Aptitude + Coding assessments under strict timer & anti-cheating controls.',
                hours: 'Weekly Mocks',
                targetLink: '/student/assessments',
                btnText: 'View Assessments',
              },
            ].map((phase, pIdx) => (
              <div
                key={pIdx}
                className="p-5 rounded-2xl bg-sky-50/75 dark:bg-slate-950/60 border border-sky-200 dark:border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-indigo-400 uppercase tracking-wider">
                      {phase.step}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{phase.hours}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">{phase.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{phase.desc}</p>
                </div>

                {phase.onClick ? (
                  <Button variant="secondary" size="sm" onClick={phase.onClick}>
                    {phase.btnText}
                  </Button>
                ) : (
                  <Link
                    to={phase.targetLink}
                    className="w-full text-center py-2 px-3 rounded-xl bg-white hover:bg-sky-100 text-blue-700 border border-sky-200 text-xs font-bold transition shadow-2xs"
                  >
                    {phase.btnText}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Company Track Detail Modal */}
      {selectedTrack && (
        <Modal
          isOpen={Boolean(selectedTrack)}
          onClose={() => setSelectedTrack(null)}
          title={`${selectedTrack.name} — Recruitment Preparation Blueprint`}
          size="lg"
        >
          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedTrack.tagline}
              </p>
            </div>

            {/* Rounds List */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-indigo-400 block">
                Exam Pattern & Syllabus Breakdown
              </span>
              {selectedTrack.rounds.map((r, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-slate-950 border border-sky-200 dark:border-slate-800">
                  <div className="flex items-center justify-between font-bold text-xs text-slate-900 dark:text-white">
                    <span>{r.name}</span>
                    <span className="text-amber-600 dark:text-amber-400 font-mono">{r.duration}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{r.description}</p>
                  <span className="text-[11px] text-slate-500 block mt-1 font-mono">
                    {r.questionsCount}
                  </span>
                </div>
              ))}
            </div>

            {/* Preparation Checklist */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                Recommended Preparation Topics
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedTrack.roadmap.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-sky-50/70 dark:bg-slate-950/80 border border-sky-200 dark:border-slate-800 text-xs">
                    <span className="font-bold text-slate-900 dark:text-slate-200 block mb-1">{item.step}</span>
                    <span className="text-[11px] text-slate-600 dark:text-slate-400">{item.topics.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mock Test Launch Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-100 to-indigo-100 dark:from-indigo-950/50 dark:to-violet-950/50 border border-sky-200 dark:border-indigo-500/30 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  {selectedTrack.mockAssessmentTitle}
                </span>
                <span className="text-[11px] text-slate-600 dark:text-slate-400">
                  {selectedTrack.mockDurationMinutes} mins timed simulation matching syllabus
                </span>
              </div>
              <Link
                to="/student/assessments"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs transition shadow-md shadow-blue-500/20 whitespace-nowrap"
              >
                Launch Mock
              </Link>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
