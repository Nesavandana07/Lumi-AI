import { InterviewModuleId } from '../types';

export interface InterviewModuleMeta {
  id: InterviewModuleId;
  title: string;
  shortTitle: string;
  description: string;
  duration: string;
  difficulty: string;
  skills: string[];
  accent: string;
  iconBg: string;
  instructions: string[];
}

export const INTERVIEW_MODULES: InterviewModuleMeta[] = [
  {
    id: 'resume',
    title: 'Resume Screening & ATS Analysis',
    shortTitle: 'Resume & ATS',
    description: 'Scan your resume against target roles, audit keywords, formatting, and get AI-rewritten impact bullets.',
    duration: '5 min',
    difficulty: 'Essential',
    skills: ['ATS Parsing', 'Keyword Match', 'Impact Metrics'],
    accent: 'from-violet-600 to-indigo-600',
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
    instructions: [
      'Select your target engineering role (Frontend, Full Stack, Backend, or Data/ML).',
      'Paste your resume text or upload a .txt/.md file, or load a sample resume to explore.',
      'Click Analyze Resume to generate an ATS compatibility scorecard and rewrite tips.',
    ],
  },
  {
    id: 'aptitude',
    title: 'Aptitude & Online Assessment',
    shortTitle: 'Aptitude Test',
    description: 'Timed assessment covering quantitative reasoning, logic puzzles, data interpretation, and verbal clarity.',
    duration: '12 min',
    difficulty: 'Timed',
    skills: ['Quantitative', 'Logical', 'Verbal'],
    accent: 'from-blue-600 to-violet-600',
    iconBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
    instructions: [
      'Answer 8 curated placement questions before the countdown timer reaches zero.',
      'Use the question palette to jump between items or flag questions for review.',
      'Submit anytime to unlock step-by-step solutions and category accuracy charts.',
    ],
  },
  {
    id: 'gd',
    title: 'Group Discussion Arena',
    shortTitle: 'Group Discussion',
    description: 'Debate live topics with 3 AI peers (Aarav, Maya, Rohan) while Lumi tracks clarity, etiquette, and balance.',
    duration: '10 min',
    difficulty: 'Interactive',
    skills: ['Collaboration', 'Persuasion', 'Listening'],
    accent: 'from-purple-600 to-fuchsia-600',
    iconBg: 'bg-purple-500/15 text-purple-600 dark:text-purple-300',
    instructions: [
      'Pick a trending tech or workplace discussion topic.',
      'Read peer viewpoints and contribute structured, respectful arguments.',
      'End the GD to see your Participation, Leadership, Listening, and Clarity report.',
    ],
  },
  {
    id: 'technical',
    title: 'Technical Interview Drill',
    shortTitle: 'Technical Round',
    description: 'Master DSA, System Design, OOP, DBMS, and API architecture with keyword checks and ideal answers.',
    duration: '20 min',
    difficulty: 'Advanced',
    skills: ['DSA', 'System Design', 'CS Fundamentals'],
    accent: 'from-indigo-600 to-blue-600',
    iconBg: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300',
    instructions: [
      'Filter by topic or practice a complete mixed engineering round.',
      'Draft your answer and use optional hints from Lumi if you get stuck.',
      'Evaluate your response for technical depth or launch live in the AI Interview Room.',
    ],
  },
  {
    id: 'behavioral',
    title: 'Managerial & Behavioral Interview',
    shortTitle: 'Behavioral (STAR)',
    description: 'Structure compelling leadership and conflict stories using guided Situation, Task, Action, and Result fields.',
    duration: '15 min',
    difficulty: 'Strategic',
    skills: ['Ownership', 'STAR Method', 'Conflict'],
    accent: 'from-violet-600 to-purple-500',
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
    instructions: [
      'Choose a leadership, deadline pressure, or disagreement scenario.',
      'Fill in each STAR block separately — watch the completeness meter climb.',
      'Generate your AI evaluation covering specificity, metrics, and ownership.',
    ],
  },
  {
    id: 'hr',
    title: 'HR & Culture Fit Interview',
    shortTitle: 'HR Round',
    description: 'Nail self-introductions, career vision, strengths/weaknesses, and compensation conversations with tone analysis.',
    duration: '10 min',
    difficulty: 'Foundational',
    skills: ['Confidence', 'Culture Fit', 'Tone'],
    accent: 'from-sky-500 to-indigo-600',
    iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
    instructions: [
      'Select an HR prompt and craft a natural 60–90 second response.',
      'Lumi automatically flags filler words, tone warmth, and clarity.',
      'Compare with the polished benchmark script and review your final HR report.',
    ],
  },
];

export const RESUME_ROLES: Record<string, { label: string; keywords: string[] }> = {
  fullstack: {
    label: 'Full Stack Engineer',
    keywords: ['react', 'typescript', 'node', 'rest', 'sql', 'docker', 'git', 'testing', 'api', 'cloud', 'performance', 'ci/cd'],
  },
  frontend: {
    label: 'Frontend Engineer',
    keywords: ['react', 'typescript', 'javascript', 'css', 'tailwind', 'accessibility', 'performance', 'vite', 'redux', 'testing', 'responsive', 'web vitals'],
  },
  backend: {
    label: 'Backend / SDE',
    keywords: ['java', 'python', 'microservices', 'sql', 'redis', 'kafka', 'docker', 'kubernetes', 'rest', 'grpc', 'latency', 'scalability'],
  },
  data: {
    label: 'Data / ML Engineer',
    keywords: ['python', 'sql', 'pytorch', 'pandas', 'etl', 'airflow', 'feature engineering', 'statistics', 'llm', 'deployment', 'evaluation', 'spark'],
  },
};

export const SAMPLE_RESUME = `Aarav Sharma — Full Stack Software Engineer
Email: aarav.sharma@example.com | GitHub: github.com/aaravdev | LinkedIn: linkedin.com/in/aaravsharma

SUMMARY
Product-focused Software Engineer with 2+ years building scalable web applications using React, TypeScript, Node.js, and SQL databases. Passionate about clean architecture, web performance, and AI developer tools.

EXPERIENCE
Software Engineer Intern — CloudNova Labs (2025 – Present)
• Built a real-time analytics dashboard in React & TypeScript serving 18,000+ monthly active users, improving page performance by 42%.
• Designed REST API endpoints in Node.js with PostgreSQL indexing, cutting p95 query latency from 480ms to 110ms.
• Containerized microservices with Docker and automated Git CI/CD pipelines, reducing deployment time by 60%.

PROJECTS
Lumi AI Study Planner
• Developed an AI-assisted spaced repetition platform using Python, React, and REST APIs.
• Added unit testing and responsive mobile UI achieving 94 Lighthouse score.

EDUCATION
B.Tech in Computer Science — GPA 8.9/10 (2022 – 2026)

SKILLS
React, TypeScript, JavaScript, Python, Node.js, SQL, PostgreSQL, Docker, Git, REST APIs`;

export interface AptitudeQuestion {
  id: string;
  category: 'Quantitative' | 'Logical' | 'Verbal' | 'Data Interpretation';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  {
    id: 'q1',
    category: 'Quantitative',
    question: 'A server handles 240 requests in 15 seconds. At the same rate, how many requests will it handle in 2 minutes?',
    options: ['1,440', '1,800', '1,920', '2,160'],
    correctIndex: 2,
    explanation: 'Rate = 240 / 15 = 16 req/sec. In 120 seconds: 16 × 120 = 1,920 requests.',
  },
  {
    id: 'q2',
    category: 'Logical',
    question: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
    options: ['95', '126', '127', '129'],
    correctIndex: 2,
    explanation: 'Each term follows 2n + 1: 63 × 2 + 1 = 127.',
  },
  {
    id: 'q3',
    category: 'Quantitative',
    question: 'If a laptop price increases by 20% and then decreases by 20%, what is the net percentage change?',
    options: ['0% change', '4% decrease', '4% increase', '2% decrease'],
    correctIndex: 1,
    explanation: '100 → 120 → 120 × 0.8 = 96. Net change is a 4% decrease.',
  },
  {
    id: 'q4',
    category: 'Verbal',
    question: 'Choose the best replacement: "Neither the backend engineers nor the lead architect ___ approved the schema."',
    options: ['have', 'has', 'are', 'were'],
    correctIndex: 1,
    explanation: 'With "neither…nor", the verb agrees with the nearest subject ("lead architect" → singular "has").',
  },
  {
    id: 'q5',
    category: 'Logical',
    question: 'All microservices use JSON. Some JSON payloads are encrypted. Which conclusion must be true?',
    options: [
      'All microservices are encrypted',
      'Some microservices may use encrypted payloads',
      'No JSON payload is encrypted',
      'Every encrypted file is a microservice',
    ],
    correctIndex: 1,
    explanation: 'Since "some JSON" overlaps with "encrypted", overlap with microservices is possible (not guaranteed).',
  },
  {
    id: 'q6',
    category: 'Data Interpretation',
    question: 'Team A shipped 45 PRs (60% frontend), Team B shipped 50 PRs (40% frontend). Total frontend PRs?',
    options: ['42', '45', '47', '51'],
    correctIndex: 2,
    explanation: 'Team A: 0.6 × 45 = 27. Team B: 0.4 × 50 = 20. Total = 47 frontend PRs.',
  },
  {
    id: 'q7',
    category: 'Quantitative',
    question: 'Working alone, Dev completes a sprint task in 6 hours and Priya in 12 hours. Together, how long?',
    options: ['3 hours', '4 hours', '4.5 hours', '5 hours'],
    correctIndex: 1,
    explanation: 'Combined rate = 1/6 + 1/12 = 3/12 = 1/4 task/hour → 4 hours.',
  },
  {
    id: 'q8',
    category: 'Verbal',
    question: 'Select the word closest in meaning to "pragmatic":',
    options: ['Idealistic', 'Practical', 'Ambiguous', 'Hesitant'],
    correctIndex: 1,
    explanation: 'Pragmatic means dealing with problems sensibly and practically based on real conditions.',
  },
];

export const GD_TOPICS = [
  {
    id: 'ai-jobs',
    title: 'Will AI Assistants Replace Junior Developers?',
    context: 'Debate productivity gains vs. entry-level mentorship, code review judgment, and evolving engineering skills.',
    peers: [
      { name: 'Maya', role: 'Optimist', message: 'AI speeds up boilerplate hugely! Junior devs can focus earlier on architecture, product impact, and testing.' },
      { name: 'Rohan', role: 'Realist', message: 'True, yet if juniors skip debugging fundamentals, who becomes a reliable senior engineer five years from now?' },
      { name: 'Aarav', role: 'Synthesizer', message: 'Maybe companies should shift onboarding toward system literacy and AI code auditing rather than syntax drills.' },
    ],
  },
  {
    id: 'remote-work',
    title: 'Hybrid vs. Fully Remote Engineering Teams',
    context: 'Weigh deep focus, global hiring access, onboarding friction, and team culture.',
    peers: [
      { name: 'Maya', role: 'Remote Advocate', message: 'Remote work removes commutes and lets startups hire top talent globally without geographical barriers.' },
      { name: 'Rohan', role: 'Hybrid Supporter', message: 'Early-career engineers absorb context so much faster through whiteboarding and spontaneous desk chats.' },
      { name: 'Aarav', role: 'Balanced View', message: 'Async documentation fixes most remote gaps, while quarterly offsites rebuild trust and creative momentum.' },
    ],
  },
  {
    id: 'open-source',
    title: 'Should AI Models Be Open-Weight by Default?',
    context: 'Explore innovation velocity, auditability, security risks, and commercial incentives.',
    peers: [
      { name: 'Maya', role: 'Openness Lead', message: 'Open weights let universities audit bias and prevent capability monopolies across just a few corporations.' },
      { name: 'Rohan', role: 'Safety Focused', message: 'Once powerful weights leak, you cannot patch misuse as easily as behind a monitored API boundary.' },
      { name: 'Aarav', role: 'Policy Bridge', message: 'Tiered release evaluations could let researchers inspect models early while safeguarding high-risk thresholds.' },
    ],
  },
];

export interface TechnicalPrompt {
  id: string;
  topic: 'DSA' | 'System Design' | 'DBMS' | 'OOP' | 'Web & APIs';
  question: string;
  hint: string;
  keywords: string[];
  idealAnswer: string;
}

export const TECHNICAL_PROMPTS: TechnicalPrompt[] = [
  {
    id: 'tech-1',
    topic: 'DSA',
    question: 'Explain the difference between Hash Map collision handling via chaining vs. open addressing.',
    hint: 'Think about memory layout, cache locality, and what happens under high load factors.',
    keywords: ['bucket', 'linked list', 'probing', 'load factor', 'cache', 'resize', 'o(1)', 'collision'],
    idealAnswer:
      'Separate chaining stores a linked list or tree at each bucket, tolerating high load factors gracefully with extra pointer allocations. Open addressing keeps all entries inside one flat array using linear/quadratic probing or double hashing, yielding superior CPU cache locality but degrading sharply past ~0.7 load factor, requiring resizing and tombstone markers on deletes.',
  },
  {
    id: 'tech-2',
    topic: 'System Design',
    question: 'How would you design a scalable URL shortener handling 10,000 reads/second?',
    hint: 'Cover ID generation (Base62), read-heavy caching, database sharding, and HTTP redirect status codes.',
    keywords: ['base62', 'cache', 'redis', 'database', 'sharding', '301', '302', 'load balancer', 'ttl'],
    idealAnswer:
      'Generate unique 7-character Base62 codes via distributed counters/Snowflake IDs. Place a CDN/load balancer in front of stateless redirect servers backed by a Redis cache (80/20 read skew fits nicely in RAM) and a sharded NoSQL or PostgreSQL store. Use HTTP 302 if analytics tracking is required, or 301 for maximum browser caching.',
  },
  {
    id: 'tech-3',
    topic: 'DBMS',
    question: 'What are ACID properties in relational databases and why is Isolation nuanced?',
    hint: 'Name all four letters and mention phantom reads or isolation levels like Read Committed vs Serializable.',
    keywords: ['atomicity', 'consistency', 'isolation', 'durability', 'transaction', 'dirty read', 'serializable', 'wal'],
    idealAnswer:
      'Atomicity guarantees all-or-nothing transactions, Consistency enforces schema/business invariants, Isolation prevents concurrent transactions from corrupting each other, and Durability persists committed writes (e.g., via Write-Ahead Logs). Isolation involves performance tradeoffs across Read Uncommitted, Read Committed, Repeatable Read, and Serializable to balance anomalies like dirty/phantom reads against lock contention.',
  },
  {
    id: 'tech-4',
    topic: 'Web & APIs',
    question: 'Compare REST vs. GraphQL for a dashboard serving web and mobile clients.',
    hint: 'Consider over-fetching, under-fetching, HTTP caching, and schema evolution.',
    keywords: ['over-fetching', 'under-fetching', 'cache', 'endpoint', 'schema', 'versioning', 'query', 'n+1'],
    idealAnswer:
      'REST exposes resource URLs with standard HTTP verbs and effortless CDN/browser caching, ideal for stable APIs. GraphQL uses a single typed schema allowing mobile clients to request exact fields, eliminating over-fetching/under-fetching across nested data—at the cost of more complex caching and N+1 resolver tuning via DataLoaders.',
  },
  {
    id: 'tech-5',
    topic: 'OOP',
    question: 'Why do senior engineers favor composition over inheritance?',
    hint: 'Think about tight coupling, fragile base class problems, and runtime flexibility.',
    keywords: ['coupling', 'flexible', 'interface', 'reuse', 'fragile', 'dependency', 'test', 'behavior'],
    idealAnswer:
      'Deep inheritance hierarchies create tight coupling and the fragile base class problem where parent changes break subclasses unexpectedly. Composition assembles small, single-responsibility interfaces via dependency injection, allowing behavior swaps at runtime and cleaner unit testing.',
  },
];

export const BEHAVIORAL_PROMPTS = [
  {
    id: 'beh-1',
    title: 'Handling a Tight Deadline',
    prompt: 'Tell me about a time you faced an aggressive deadline with incomplete requirements. How did you deliver?',
    competency: 'Ownership & Prioritization',
  },
  {
    id: 'beh-2',
    title: 'Resolving Team Conflict',
    prompt: 'Describe a technical disagreement with a teammate or stakeholder and how you reached consensus.',
    competency: 'Collaboration & Empathy',
  },
  {
    id: 'beh-3',
    title: 'Recovering from a Mistake',
    prompt: 'Share a bug, outage, or decision you got wrong. What did you own and change afterward?',
    competency: 'Accountability & Growth',
  },
  {
    id: 'beh-4',
    title: 'Leading Without Authority',
    prompt: 'Give an example of improving a process or unblocking a project even though it was not officially your job.',
    competency: 'Leadership Initiative',
  },
];

export const HR_PROMPTS = [
  {
    id: 'hr-1',
    question: 'Tell me about yourself and why software engineering excites you.',
    targetKeywords: ['built', 'project', 'impact', 'learning', 'team', 'goal', 'experience'],
    sample:
      'I am a final-year CS student specializing in full-stack engineering and AI developer tools. Last summer I built a React and Node analytics dashboard serving 18,000 monthly users and cut API latency by 42%. I love turning messy problems into clean, intuitive software and am excited to contribute to a product-driven engineering team.',
  },
  {
    id: 'hr-2',
    question: 'What is one genuine weakness you are actively improving?',
    targetKeywords: ['improve', 'feedback', 'practice', 'now', 'result', 'progress', 'balance'],
    sample:
      'Earlier I tried perfecting code details before sharing drafts, which occasionally delayed feedback. After mentor feedback, I started posting small RFCs and early PRs within the first day. That habit cut rework nearly in half and improved alignment across my team.',
  },
  {
    id: 'hr-3',
    question: 'Where do you see yourself in three years, and why our company?',
    targetKeywords: ['grow', 'scale', 'ownership', 'mentor', 'product', 'mission', 'impact'],
    sample:
      'In three years I aim to grow into a strong engineer who owns end-to-end systems, mentors newer teammates, and drives measurable user impact. Your focus on reliable, human-centered AI aligns directly with the products I love building.',
  },
  {
    id: 'hr-4',
    question: 'How do you handle salary expectations for this role?',
    targetKeywords: ['research', 'market', 'range', 'value', 'flexible', 'total', 'growth'],
    sample:
      'Based on my market research for similar roles and the scope of impact here, I am looking for a competitive total compensation package aligned with your engineering band. I am flexible and excited to focus on overall growth and finding the right mutual fit first.',
  },
];

export interface LiveInterviewQuestion {
  id: string;
  track: 'Technical' | 'Behavioral' | 'HR';
  question: string;
  keywords: string[];
  tip: string;
}

export const LIVE_ROOM_QUESTIONS: LiveInterviewQuestion[] = [
  {
    id: 'lr-1',
    track: 'HR',
    question: 'Welcome! To kick off our session, walk me through your background and one project you are most proud of.',
    keywords: ['built', 'users', 'impact', 'stack', 'team', 'result', 'learned', 'performance'],
    tip: 'Use Present → Past → Future in under 90 seconds with one measurable metric.',
  },
  {
    id: 'lr-2',
    track: 'Technical',
    question: 'Suppose our dashboard API takes 3 seconds to load. How would you diagnose and optimize it end to end?',
    keywords: ['index', 'cache', 'redis', 'query', 'latency', 'profile', 'pagination', 'cdn', 'n+1'],
    tip: 'Measure first (APM/tracing), check DB queries & indexes, add caching, and optimize payloads.',
  },
  {
    id: 'lr-3',
    track: 'Behavioral',
    question: 'Tell me about a time you disagreed with a teammate about a technical approach. How did you resolve it?',
    keywords: ['situation', 'listened', 'data', 'tradeoff', 'prototype', 'agreed', 'outcome', 'team'],
    tip: 'Keep it blame-free, emphasize objective tradeoffs and shared team outcomes.',
  },
  {
    id: 'lr-4',
    track: 'Technical',
    question: 'Explain how you decide between a SQL relational database and a NoSQL document store for a new product.',
    keywords: ['acid', 'schema', 'joins', 'scale', 'transactions', 'consistency', 'flexibility', 'query'],
    tip: 'Highlight structured relations/transactions (SQL) vs. flexible schema/horizontal write scale (NoSQL).',
  },
  {
    id: 'lr-5',
    track: 'HR',
    question: 'Why are you excited to join a fast-moving AI product team, and what questions do you have for us?',
    keywords: ['mission', 'users', 'ship', 'feedback', 'learn', 'culture', 'impact', 'roadmap'],
    tip: 'Tie your excitement to specific engineering challenges and close with thoughtful questions.',
  },
];
