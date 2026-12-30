import { AssessmentQuestion } from '../types';

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // HTML and CSS (5)
  {
    id: 'dna-hc-1',
    category: 'HTML and CSS',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'Which semantic HTML element best wraps the primary, unique content of a document?',
    options: ['<section>', '<main>', '<div class="content">', '<article>'],
    correctIndex: 1,
    explanation:
      '<main> marks the dominant content unique to the page and allows screen readers to jump straight past repeated navigation.',
  },
  {
    id: 'dna-hc-2',
    category: 'HTML and CSS',
    type: 'mcq',
    difficulty: 'Medium',
    prompt: 'In CSS Flexbox, which property controls alignment along the cross axis?',
    options: ['justify-content', 'align-items', 'flex-direction', 'place-content'],
    correctIndex: 1,
    explanation:
      'justify-content aligns items along the main axis, whereas align-items aligns flex children along the perpendicular cross axis.',
  },
  {
    id: 'dna-hc-3',
    category: 'HTML and CSS',
    type: 'true-false',
    difficulty: 'Easy',
    prompt: 'Setting box-sizing: border-box includes padding and border inside the declared width of an element.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'With border-box, declared width and height include content, padding, and border, making responsive grids predictable.',
  },
  {
    id: 'dna-hc-4',
    category: 'HTML and CSS',
    type: 'scenario',
    difficulty: 'Hard',
    prompt:
      'A sticky header sits inside a parent container with overflow: hidden, and scrolling the page stops the header from sticking. What is the cleanest fix?',
    options: [
      'Change the header to position: static',
      'Remove overflow: hidden or switch it to overflow-x: clip on the ancestor',
      'Increase z-index to 9999 on the sticky header',
      'Wrap the header in a flex column container',
    ],
    correctIndex: 1,
    explanation:
      'overflow: hidden creates a new scroll container that constrains position: sticky. Switching to overflow: clip avoids clipping sticky behavior.',
  },
  {
    id: 'dna-hc-5',
    category: 'HTML and CSS',
    type: 'mcq',
    difficulty: 'Medium',
    prompt: 'Which CSS Grid track expression creates as many 260px+ columns as fit in the container?',
    options: [
      'repeat(3, minmax(260px, 1fr))',
      'repeat(auto-fit, minmax(260px, 1fr))',
      'grid-auto-flow: dense',
      'minmax(auto, 260px)',
    ],
    correctIndex: 1,
    explanation:
      'repeat(auto-fit, minmax(260px, 1fr)) dynamically wraps tracks as viewport width changes while sharing leftover space evenly.',
  },

  // JavaScript (5)
  {
    id: 'dna-js-1',
    category: 'JavaScript',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'What is the primary purpose of a closure in JavaScript?',
    options: [
      'To freeze objects so properties cannot be changed',
      'To allow an inner function to retain access to its outer lexical scope',
      'To execute asynchronous code synchronously',
      'To convert JSON strings into class instances',
    ],
    correctIndex: 1,
    explanation:
      'A closure bundles a function with references to its lexical environment, letting it read or update outer variables after the outer call returns.',
  },
  {
    id: 'dna-js-2',
    category: 'JavaScript',
    type: 'scenario',
    difficulty: 'Medium',
    prompt:
      'You fire three independent fetch requests and want all results or rejection reasons without failing fast on the first error. Which helper fits best?',
    options: ['Promise.all', 'Promise.race', 'Promise.allSettled', 'Promise.any'],
    correctIndex: 2,
    explanation:
      'Promise.allSettled waits for every promise to complete and returns status objects for both fulfilled and rejected outcomes.',
  },
  {
    id: 'dna-js-3',
    category: 'JavaScript',
    type: 'true-false',
    difficulty: 'Medium',
    prompt: 'Microtasks queued by Promise.then always run before macrotasks queued by setTimeout(..., 0) once the call stack clears.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'The event loop drains the entire microtask queue after each turn before picking up the next macrotask such as setTimeout.',
  },
  {
    id: 'dna-js-4',
    category: 'JavaScript',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'Which array method returns a new array without mutating the original?',
    options: ['splice()', 'sort()', 'filter()', 'push()'],
    correctIndex: 2,
    explanation:
      'filter() creates and returns a shallow new array of matching items, while splice(), sort(), and push() mutate in place.',
  },
  {
    id: 'dna-js-5',
    category: 'JavaScript',
    type: 'scenario',
    difficulty: 'Hard',
    prompt:
      'A search input triggers an expensive local filter on every single keystroke. Which pattern delays execution until the user pauses typing for 250ms?',
    options: ['Memoization', 'Debouncing', 'Currying', 'Event delegation'],
    correctIndex: 1,
    explanation:
      'Debouncing resets a timer on each input event and invokes the handler only after the specified quiet window elapses.',
  },

  // React (5)
  {
    id: 'dna-re-1',
    category: 'React',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'Why should list items in React receive a stable unique key prop rather than the array index when items can be reordered?',
    options: [
      'Keys style each list row automatically',
      'Keys help React match existing DOM nodes and preserve component state during reconciliation',
      'Without keys, TypeScript refuses to compile JSX',
      'Array indexes prevent click handlers from firing',
    ],
    correctIndex: 1,
    explanation:
      'Stable IDs prevent React from associating state or animations with the wrong item when rows are inserted, removed, or reordered.',
  },
  {
    id: 'dna-re-2',
    category: 'React',
    type: 'scenario',
    difficulty: 'Medium',
    prompt:
      'A useEffect registers a window resize listener but never removes it. Over multiple mounts, memory usage climbs. What solves this?',
    options: [
      'Move the listener inside useMemo',
      'Return a cleanup function from useEffect that calls removeEventListener',
      'Disable React Strict Mode',
      'Use an empty object as the dependency array',
    ],
    correctIndex: 1,
    explanation:
      'Returning a cleanup function ensures React removes the event listener before re-running the effect or unmounting the component.',
  },
  {
    id: 'dna-re-3',
    category: 'React',
    type: 'true-false',
    difficulty: 'Easy',
    prompt: 'Calling setState with a mutated reference to the same array reliably triggers a React re-render.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'React compares state references with Object.is; mutating an array in place preserves the reference and skips re-rendering.',
  },
  {
    id: 'dna-re-4',
    category: 'React',
    type: 'mcq',
    difficulty: 'Medium',
    prompt: 'When deriving a filtered list from existing state and props, what is the recommended React approach?',
    options: [
      'Mirror it into a second useState and sync it with useEffect',
      'Compute it directly during render (and optionally memoize if expensive)',
      'Store the filtered copy on window',
      'Trigger a manual setInterval sync',
    ],
    correctIndex: 1,
    explanation:
      'Deriving values during render avoids stale state, redundant renders, and unnecessary effect synchronization.',
  },
  {
    id: 'dna-re-5',
    category: 'React',
    type: 'scenario',
    difficulty: 'Hard',
    prompt:
      'Two sibling components need to read and update the same active filter state, and prop drilling is only 1 level deep. What is cleanest?',
    options: [
      'Create a global store with five middleware plugins',
      'Lift the state to their nearest shared parent and pass props down',
      'Duplicate the state in both siblings and emit custom DOM events',
      'Store it in sessionStorage and poll every 100ms',
    ],
    correctIndex: 1,
    explanation:
      'Lifting state to the nearest common parent keeps data flow explicit, simple, and free of unnecessary abstraction.',
  },

  // Backend Development (4)
  {
    id: 'dna-be-1',
    category: 'Backend Development',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'Which HTTP status code properly indicates that a new resource was created successfully?',
    options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
    correctIndex: 1,
    explanation:
      '201 Created explicitly communicates that the request resulted in a newly created resource, often accompanied by a Location header.',
  },
  {
    id: 'dna-be-2',
    category: 'Backend Development',
    type: 'scenario',
    difficulty: 'Medium',
    prompt:
      'A client sends the exact same payment PUT request twice due to a network timeout. What property ensures the server treats it safely?',
    options: ['Caching', 'Idempotency', 'Streaming', 'Compression'],
    correctIndex: 1,
    explanation:
      'An idempotent operation yields the same server state whether executed once or multiple times, preventing duplicate side effects.',
  },
  {
    id: 'dna-be-3',
    category: 'Backend Development',
    type: 'true-false',
    difficulty: 'Easy',
    prompt: 'Passwords stored in a database should use a strong salted slow hash like Argon2 or bcrypt rather than plain SHA-256.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'Fast hashes like SHA-256 are vulnerable to brute-force GPU cracking; Argon2 and bcrypt add adaptive cost and per-user salts.',
  },
  {
    id: 'dna-be-4',
    category: 'Backend Development',
    type: 'mcq',
    difficulty: 'Hard',
    prompt: 'Which status code should an API return when an authenticated user lacks permission for a specific admin resource?',
    options: ['400 Bad Request', '401 Unauthorized', '403 Forbidden', '404 Not Found'],
    correctIndex: 2,
    explanation:
      '401 means authentication is missing or invalid; 403 means identity is known but authorization is denied.',
  },

  // Databases (4)
  {
    id: 'dna-db-1',
    category: 'Databases',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'In relational databases, what enforces that a child row references an existing row in a parent table?',
    options: ['Unique constraint', 'Foreign key constraint', 'View', 'Trigger index'],
    correctIndex: 1,
    explanation:
      'A foreign key constraint maintains referential integrity between related tables.',
  },
  {
    id: 'dna-db-2',
    category: 'Databases',
    type: 'scenario',
    difficulty: 'Medium',
    prompt:
      'A query filtering on user_id and sorting by created_at DESC scans millions of rows slowly. What helps most?',
    options: [
      'Convert all columns to TEXT',
      'Add a composite index on (user_id, created_at DESC)',
      'Disable primary keys during reads',
      'Replace WHERE with HAVING',
    ],
    correctIndex: 1,
    explanation:
      'A composite index matching the equality predicate and sort order lets the database jump straight to the matching sorted slice.',
  },
  {
    id: 'dna-db-3',
    category: 'Databases',
    type: 'true-false',
    difficulty: 'Easy',
    prompt: 'An INNER JOIN returns rows only when matching values exist in both joined tables.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'INNER JOIN excludes unmatched rows from either side, unlike LEFT JOIN which preserves all left-table rows.',
  },
  {
    id: 'dna-db-4',
    category: 'Databases',
    type: 'mcq',
    difficulty: 'Medium',
    prompt: 'Which SQL clause filters aggregated groups produced by GROUP BY?',
    options: ['WHERE', 'HAVING', 'DISTINCT', 'LIMIT'],
    correctIndex: 1,
    explanation:
      'WHERE filters individual rows before grouping; HAVING filters grouped rows after aggregate functions execute.',
  },

  // Data Structures and Algorithms (5)
  {
    id: 'dna-dsa-1',
    category: 'Data Structures and Algorithms',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'What is the average time complexity for lookup in a well-sized hash table?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 0,
    explanation:
      'Direct hash bucket indexing gives constant O(1) expected lookup time when load factor stays bounded.',
  },
  {
    id: 'dna-dsa-2',
    category: 'Data Structures and Algorithms',
    type: 'mcq',
    difficulty: 'Medium',
    prompt: 'Which data structure is most natural for implementing Breadth-First Search (BFS)?',
    options: ['Stack', 'Queue', 'Min-Heap', 'Trie'],
    correctIndex: 1,
    explanation:
      'A FIFO queue visits vertices strictly in expanding distance layers from the source node.',
  },
  {
    id: 'dna-dsa-3',
    category: 'Data Structures and Algorithms',
    type: 'scenario',
    difficulty: 'Medium',
    prompt:
      'You need to find the longest substring without repeating characters in O(n) time. Which pattern applies directly?',
    options: ['Sliding window with a hash set/map', 'Binary search tree rotation', 'Bubble sort', 'Depth-first backtracking'],
    correctIndex: 0,
    explanation:
      'Expanding the right boundary while shrinking the left boundary past duplicates keeps each character visited at most twice.',
  },
  {
    id: 'dna-dsa-4',
    category: 'Data Structures and Algorithms',
    type: 'true-false',
    difficulty: 'Easy',
    prompt: 'Binary search works accurately on an unsorted array of integers.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'Binary search relies on monotonic ordering to discard half the search space at each step.',
  },
  {
    id: 'dna-dsa-5',
    category: 'Data Structures and Algorithms',
    type: 'mcq',
    difficulty: 'Hard',
    prompt: 'What is the worst-case time complexity of Merge Sort on an array of n items?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
    correctIndex: 1,
    explanation:
      'Merge Sort always splits the array in half (log n levels) and performs linear O(n) merging at each level.',
  },

  // Git and GitHub (4)
  {
    id: 'dna-git-1',
    category: 'Git and GitHub',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'Which command displays the current branch, staged changes, and untracked files?',
    options: ['git branch', 'git status', 'git init', 'git diff --stat'],
    correctIndex: 1,
    explanation:
      'git status summarizes working tree, staging index, and tracking state relative to the current branch.',
  },
  {
    id: 'dna-git-2',
    category: 'Git and GitHub',
    type: 'true-false',
    difficulty: 'Medium',
    prompt: 'git revert creates a new commit that undoes an earlier commit without rewriting shared branch history.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'Unlike git reset --hard, git revert safely appends an inverse commit suitable for shared main branches.',
  },
  {
    id: 'dna-git-3',
    category: 'Git and GitHub',
    type: 'scenario',
    difficulty: 'Medium',
    prompt:
      'You are midway through a feature edit and must switch branches quickly to inspect a hotfix without committing half-done work. What should you run?',
    options: ['git stash push', 'git clean -fd', 'git reset --hard HEAD', 'git clone'],
    correctIndex: 0,
    explanation:
      'git stash temporarily shelves uncommitted changes and restores a clean working directory until you pop them back.',
  },
  {
    id: 'dna-git-4',
    category: 'Git and GitHub',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: 'What is the primary purpose of a Pull Request on GitHub?',
    options: [
      'Deleting old repository tags',
      'Proposing changes for code review, checks, and discussion before merging',
      'Compressing binary assets automatically',
      'Deploying directly without version history',
    ],
    correctIndex: 1,
    explanation:
      'Pull requests provide a structured collaborative review surface before integrating branch commits into the base branch.',
  },

  // Problem Solving (4)
  {
    id: 'dna-ps-1',
    category: 'Problem Solving',
    type: 'scenario',
    difficulty: 'Easy',
    prompt:
      'Before coding a function that computes order totals from user input, what is the strongest first engineering step?',
    options: [
      'Immediately optimize for parallel execution',
      'Clarify edge cases like empty lists, negative values, rounding, and currency units',
      'Add a caching layer before writing tests',
      'Rewrite the entire module in a different language',
    ],
    correctIndex: 1,
    explanation:
      'Explicitly clarifying constraints and edge cases prevents costly rework and subtle correctness bugs.',
  },
  {
    id: 'dna-ps-2',
    category: 'Problem Solving',
    type: 'mcq',
    difficulty: 'Medium',
    prompt: 'A production bug only occurs on Tuesdays with specific timezones. Which debugging habit isolates it fastest?',
    options: [
      'Change random lines until it disappears',
      'Write a minimal deterministic reproduction with fixed test timestamps',
      'Disable error logs',
      'Increase server RAM immediately',
    ],
    correctIndex: 1,
    explanation:
      'Deterministic minimal reproductions strip away unrelated noise and prove when the underlying root cause is fixed.',
  },
  {
    id: 'dna-ps-3',
    category: 'Problem Solving',
    type: 'true-false',
    difficulty: 'Easy',
    prompt: 'Measuring actual runtime bottlenecks before optimizing avoids wasting effort on cold code paths.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'Profiling identifies real hotspots rather than relying on assumptions that often optimize insignificant code.',
  },
  {
    id: 'dna-ps-4',
    category: 'Problem Solving',
    type: 'scenario',
    difficulty: 'Hard',
    prompt:
      'You are given a large ambiguous feature specification due in one week. How should you structure execution?',
    options: [
      'Build every nice-to-have animation first',
      'Slice the scope into a vertical MVP path, confirm priorities, and ship incrementally',
      'Keep everything on one huge branch until day seven',
      'Avoid writing down assumptions so you stay flexible',
    ],
    correctIndex: 1,
    explanation:
      'Vertical slicing de-risks core value early and keeps stakeholders aligned on measurable milestones.',
  },
];
