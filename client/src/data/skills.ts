import { CareerGoal, SkillCategory } from '../types';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'HTML and CSS',
  'JavaScript',
  'React',
  'Backend Development',
  'Databases',
  'Data Structures and Algorithms',
  'Git and GitHub',
  'Problem Solving',
];

export const CAREER_GOALS: {
  id: CareerGoal;
  tagline: string;
  focus: string;
}[] = [
  {
    id: 'Frontend Developer',
    tagline: 'Interfaces, design systems, and responsive web performance',
    focus: 'React, TypeScript, CSS architecture, accessibility',
  },
  {
    id: 'Backend Developer',
    tagline: 'APIs, distributed services, authentication, and storage',
    focus: 'Node.js, databases, REST/GraphQL, system reliability',
  },
  {
    id: 'Full Stack Developer',
    tagline: 'End-to-end product delivery from UI to database',
    focus: 'React, API design, SQL modeling, Git workflows',
  },
  {
    id: 'Software Engineer',
    tagline: 'Core algorithms, maintainable systems, and engineering rigor',
    focus: 'DSA, problem solving, backend architecture, testing',
  },
  {
    id: 'Data Analyst',
    tagline: 'Structured querying, metric modeling, and insight storytelling',
    focus: 'SQL, data structures, analytical problem solving',
  },
  {
    id: 'UI/UX Designer',
    tagline: 'Interaction craft, layout hierarchy, and frontend fidelity',
    focus: 'HTML/CSS, design thinking, component ergonomics',
  },
];

export const TECHNOLOGY_OPTIONS: string[] = [
  'HTML5',
  'CSS3',
  'Tailwind CSS',
  'JavaScript',
  'TypeScript',
  'React',
  'Next.js',
  'Node.js',
  'Express',
  'PostgreSQL',
  'MongoDB',
  'SQL',
  'Python',
  'Java',
  'C++',
  'Git',
  'Docker',
  'REST APIs',
  'GraphQL',
  'Figma',
];

export const ROLE_TARGETS: Record<CareerGoal, Record<SkillCategory, number>> = {
  'Frontend Developer': {
    'HTML and CSS': 85,
    JavaScript: 85,
    React: 85,
    'Backend Development': 50,
    Databases: 45,
    'Data Structures and Algorithms': 65,
    'Git and GitHub': 75,
    'Problem Solving': 75,
  },
  'Backend Developer': {
    'HTML and CSS': 45,
    JavaScript: 75,
    React: 45,
    'Backend Development': 88,
    Databases: 85,
    'Data Structures and Algorithms': 78,
    'Git and GitHub': 80,
    'Problem Solving': 82,
  },
  'Full Stack Developer': {
    'HTML and CSS': 78,
    JavaScript: 84,
    React: 82,
    'Backend Development': 80,
    Databases: 78,
    'Data Structures and Algorithms': 72,
    'Git and GitHub': 80,
    'Problem Solving': 78,
  },
  'Software Engineer': {
    'HTML and CSS': 55,
    JavaScript: 75,
    React: 60,
    'Backend Development': 78,
    Databases: 75,
    'Data Structures and Algorithms': 88,
    'Git and GitHub': 82,
    'Problem Solving': 88,
  },
  'Data Analyst': {
    'HTML and CSS': 40,
    JavaScript: 55,
    React: 35,
    'Backend Development': 55,
    Databases: 88,
    'Data Structures and Algorithms': 72,
    'Git and GitHub': 65,
    'Problem Solving': 86,
  },
  'UI/UX Designer': {
    'HTML and CSS': 88,
    JavaScript: 65,
    React: 65,
    'Backend Development': 35,
    Databases: 30,
    'Data Structures and Algorithms': 45,
    'Git and GitHub': 70,
    'Problem Solving': 80,
  },
};

export const SKILL_RECOMMENDATIONS: Record<
  SkillCategory,
  {
    lowSummary: string;
    midSummary: string;
    highSummary: string;
    actions: string[];
  }
> = {
  'HTML and CSS': {
    lowSummary:
      'Strengthen semantic HTML landmarks, CSS Flexbox/Grid layouts, and responsive breakpoint habits.',
    midSummary:
      'Refine accessible forms, fluid typography, CSS custom properties, and layout debugging.',
    highSummary:
      'Your markup and styling foundation is strong. Focus on performance and reusable design tokens.',
    actions: [
      'Build a responsive dashboard grid using CSS Grid and subgrid without fixed widths',
      'Audit keyboard focus states, landmark tags, and contrast ratios on an existing project',
      'Practice responsive fluid scales with clamp() and logical CSS properties',
    ],
  },
  JavaScript: {
    lowSummary:
      'Review closures, async/await, event loop ordering, and immutable array transformations.',
    midSummary:
      'Deepen mastery of promises, error boundaries, debouncing, and modular ES6+ architecture.',
    highSummary:
      'Solid JavaScript fluency. Maintain sharpness with edge-case runtime behavior and profiling.',
    actions: [
      'Implement debounce, throttle, and Promise.allSettled from scratch',
      'Trace microtask vs macrotask execution order on 10 tricky snippets',
      'Refactor imperative loops into readable map/filter/reduce pipelines',
    ],
  },
  React: {
    lowSummary:
      'Practice React hooks, component composition, lifted state, and clean effect dependencies.',
    midSummary:
      'Improve state architecture with reducers, custom hooks, memoization boundaries, and form validation.',
    highSummary:
      'Strong React proficiency. Explore complex data-flow patterns and rendering performance audits.',
    actions: [
      'Extract shared state logic into two reusable custom hooks',
      'Build a validated multi-step form with clean error and focus handling',
      'Profile unnecessary re-renders and split heavy dashboard widgets cleanly',
    ],
  },
  'Backend Development': {
    lowSummary:
      'Start with HTTP semantics, REST resource design, middleware pipelines, and authentication fundamentals.',
    midSummary:
      'Practice request validation, centralized error handling, pagination, and secure session design.',
    highSummary:
      'Well-grounded backend skills. Explore rate limiting, idempotency, and observability patterns.',
    actions: [
      'Design a REST API contract with proper status codes, pagination, and error envelopes',
      'Write middleware for structured input validation and role-based access checks',
      'Document how JWT refresh cycles differ from server-side cookie sessions',
    ],
  },
  Databases: {
    lowSummary:
      'Focus on relational modeling, primary/foreign keys, SELECT joins, and normalization fundamentals.',
    midSummary:
      'Practice composite indexes, query plans, transactions, and aggregation queries.',
    highSummary:
      'Strong database literacy. Keep exploring migration safety and indexing trade-offs.',
    actions: [
      'Normalize a flat spreadsheet schema into 3NF relational tables with clear keys',
      'Write 5 analytical SQL queries using GROUP BY, HAVING, and window functions',
      'Compare B-tree index selectivity for read-heavy versus write-heavy workloads',
    ],
  },
  'Data Structures and Algorithms': {
    lowSummary:
      'Practice arrays, strings, hash maps, sliding windows, and Big-O complexity intuition.',
    midSummary:
      'Strengthen trees, graph traversals (BFS/DFS), binary search variants, and recursion patterns.',
    highSummary:
      'Consistent DSA readiness. Sharpen dynamic programming state transitions under timed pressure.',
    actions: [
      'Solve 5 array and hash map problems focusing on O(n) single-pass trade-offs',
      'Implement BFS and DFS on an adjacency list and trace visited-set edge cases',
      'Practice two timed binary-search-on-answer challenges each week',
    ],
  },
  'Git and GitHub': {
    lowSummary:
      'Build daily habits around feature branches, descriptive commits, staging diffs, and pull requests.',
    midSummary:
      'Practice interactive rebasing, resolving merge conflicts cleanly, and code review etiquette.',
    highSummary:
      'Reliable version control hygiene. Mentor peers on PR clarity and bisect debugging.',
    actions: [
      'Practice resolving a deliberate merge conflict across two feature branches',
      'Use git stash, git cherry-pick, and git log --oneline --graph on a test repo',
      'Write a concise pull request template highlighting scope and test evidence',
    ],
  },
  'Problem Solving': {
    lowSummary:
      'Adopt a repeatable breakdown: clarify inputs, write brute-force first, test edge cases, then optimize.',
    midSummary:
      'Practice decomposing ambiguous requirements into small testable hypotheses before coding.',
    highSummary:
      'Strong analytical structure. Focus on communicating trade-offs concisely during interviews.',
    actions: [
      'Narrate your assumptions and constraints aloud before writing the first line of code',
      'List empty, single-item, duplicate, and boundary inputs for every practice task',
      'Review one solved problem weekly and identify an alternative design trade-off',
    ],
  },
};

export const SHORT_SKILL_LABELS: Record<SkillCategory, string> = {
  'HTML and CSS': 'HTML/CSS',
  JavaScript: 'JavaScript',
  React: 'React',
  'Backend Development': 'Backend',
  Databases: 'Databases',
  'Data Structures and Algorithms': 'DSA',
  'Git and GitHub': 'Git',
  'Problem Solving': 'Logic',
};

export const PROFICIENCY_LEVEL = (score: number): { label: string; colorClass: string } => {
  if (score >= 85) return { label: 'Advanced', colorClass: 'text-emerald-600 dark:text-emerald-400' };
  if (score >= 70) return { label: 'Proficient', colorClass: 'text-cyan-600 dark:text-cyan-400' };
  if (score >= 50) return { label: 'Developing', colorClass: 'text-violet-600 dark:text-violet-400' };
  if (score > 0) return { label: 'Foundation', colorClass: 'text-amber-600 dark:text-amber-400' };
  return { label: 'Unassessed', colorClass: 'text-ss-muted' };
};
