const LS = {
  get(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { }
  }
};

// ── Global Auth Gate ─────────────────────────────────────────────────────────
// Pages that don't require login (the auth pages themselves)
const AUTH_EXEMPT_PAGES = ['signin.html', 'signup.html', 'logout.html'];

(function authGate() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const isExempt = AUTH_EXEMPT_PAGES.some(p => page === p);
  if (!isExempt && LS.get('hs.isLoggedIn', false) !== true) {
    window.location.replace('signin.html');
  }
})();

// ── Auth System ──────────────────────────────────────────────────────────────

const HS_Auth = {
  isLoggedIn() {
    return LS.get('hs.isLoggedIn', false) === true;
  },

  signUp(name, email, password) {
    const users = LS.get('hs.users', []);
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists. Try signing in.' };
    }
    const user = { name, email: email.toLowerCase(), password };
    users.push(user);
    LS.set('hs.users', users);
    LS.set('hs.isLoggedIn', true);
    LS.set('hs.profile', { name, email: email.toLowerCase() });
    return { ok: true };
  },

  signIn(email, password) {
    const users = LS.get('hs.users', []);
    const user  = users.find(u =>
      u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!user) return { ok: false, error: 'Incorrect email or password. Please try again.' };
    LS.set('hs.isLoggedIn', true);
    LS.set('hs.profile', { name: user.name, email: user.email });
    return { ok: true };
  },

  signOut() {
    LS.set('hs.isLoggedIn', false);
    window.location.href = 'logout.html';
  }
};

// ── App Data ─────────────────────────────────────────────────────────────────

const RESOURCES = [
  { id: 'r1',  cat: 'notes',        title: 'Calculus Cheat Sheet',        desc: 'Limits, derivatives, integrals — all in one PDF.',          body: 'Quick reference with formulas, common derivatives, integration rules and worked examples.' },
  { id: 'r2',  cat: 'notes',        title: 'Organic Chemistry Notes',     desc: 'Reactions, mechanisms, and named reactions.',               body: 'Detailed handwritten notes covering alkanes, alkenes, alcohols, carbonyls, and key mechanisms.' },
  { id: 'r3',  cat: 'videos',       title: "Newton's Laws Explained",     desc: '12-min animated lesson on motion.',                         body: 'A clear visual lesson on inertia, F=ma, and action-reaction with everyday examples.' },
  { id: 'r4',  cat: 'videos',       title: 'Cell Biology Crash Course',   desc: 'Organelles, membranes, and respiration.',                   body: 'Animated walk-through of eukaryotic cells, organelle functions, and cellular respiration steps.' },
  { id: 'r5',  cat: 'wellness',     title: 'Beat Exam Anxiety',           desc: '5 grounding techniques that work in 60 seconds.',           body: 'Box breathing, 5-4-3-2-1 senses check, body scan, cold-water reset, and journaling prompts.' },
  { id: 'r6',  cat: 'wellness',     title: 'Sleep Like a Student Again',  desc: 'A wind-down routine for late-night learners.',              body: 'Step-by-step sleep hygiene routine including light, screens, caffeine timing, and a 4-7-8 breathing reset.' },
  { id: 'r7',  cat: 'productivity', title: 'Pomodoro That Actually Works',desc: 'Variants for ADHD, deep work, and creative tasks.',         body: 'How to adapt 25/5 timing to your brain, plus three Pomodoro variants and a focus playlist guide.' },
  { id: 'r8',  cat: 'productivity', title: 'Weekly Review in 20 Minutes', desc: 'A simple template for honest self-checks.',                 body: 'A guided weekly review template covering wins, blockers, learnings, and next week priorities.' },
  { id: 'r9',  cat: 'quizzes',      title: 'Algebra Practice Quiz',       desc: '20 questions, instant grading, hint-friendly.',             body: 'Mixed difficulty algebra quiz including linear equations, quadratics, and word problems.' },
  { id: 'r10', cat: 'quizzes',      title: 'World History MCQs',          desc: 'Test yourself on the 20th century.',                        body: 'Forty multiple-choice questions spanning World Wars, Cold War, decolonization, and global movements.' },
  { id: 'r11', cat: 'notes',        title: 'Data Structures Cheatsheet',  desc: 'Arrays, lists, trees, hash maps, complexity.',             body: 'Big-O reference, common operations, and patterns for arrays, linked lists, stacks, queues, trees, graphs.' },
  { id: 'r12', cat: 'wellness',     title: 'Daily Affirmations Pack',     desc: '30 mornings of gentle self-talk.',                          body: 'A rotating set of grounded affirmations to start the day with clarity, kindness, and intention.' },
];

const TESTIMONIALS = [
  { name: 'Ananya Kapoor', uni: 'IIT Delhi · Computer Science',  review: 'HealthSync is the only app that helped me prep for finals without burning out. The mood tracker quietly kept me honest.',            stars: 5, hue: '#7c3aed', initials: 'AK' },
  { name: 'Rohan Mehta',   uni: 'BITS Pilani · Mechanical',      review: 'The AI notes saved me hours every week. I actually look forward to my weekly review now — wild thing to say.',                   stars: 5, hue: '#2563eb', initials: 'RM' },
  { name: 'Saanvi Iyer',   uni: 'NIT Trichy · Biotechnology',    review: 'Sleep guidance turned my chaotic 2am routine into something gentle. My focus during 9am classes is night-and-day better.',      stars: 4, hue: '#db2777', initials: 'SI' },
  { name: 'Devansh Rao',   uni: 'DU · Economics',                review: 'Doubt solver explains things like a patient friend. No judgment, no fluff. Pricing is fair too.',                                 stars: 5, hue: '#059669', initials: 'DR' },
  { name: 'Priya Nair',    uni: 'Manipal · Architecture',        review: 'I used to dread study planning. The planner adapts to my deadlines and I no longer pull all-nighters before reviews.',           stars: 5, hue: '#d97706', initials: 'PN' },
  { name: 'Kabir Shah',    uni: 'IIIT Hyderabad · CSE',          review: 'The wellness side is what hooked me. It treats students like humans, not productivity machines.',                                 stars: 5, hue: '#0891b2', initials: 'KS' },
];

const SUBJECTS = {
  'Operating System': {
    'Processes & Threads': { tag: 'OS Core', body: `A process is a program in execution. A thread is the smallest unit of CPU scheduling within a process.\n\n• Process states: New → Ready → Running → Waiting → Terminated\n• PCB (Process Control Block) stores process info\n• Threads share code/data but have their own stack & registers\n• Context switching: saving one process state and loading another\n\nMulti-threading boosts performance on multi-core CPUs but introduces synchronization challenges.` },
    'CPU Scheduling':      { tag: 'OS Core', body: `The OS scheduler decides which process runs next on the CPU.\n\nCommon algorithms:\n• FCFS (First Come First Served) — simple, can cause convoy effect\n• SJF (Shortest Job First) — optimal avg wait, but starvation possible\n• Round Robin — time quantum, fair for interactive systems\n• Priority Scheduling — higher priority runs first\n• Multilevel Queue — different queues for different process types\n\nGoals: maximize CPU utilization & throughput, minimize wait/response time.` },
    'Memory Management':   { tag: 'OS Core', body: `The OS manages how memory is allocated to processes.\n\n• Contiguous allocation vs paging vs segmentation\n• Paging: divide memory into fixed-size pages & frames\n• Page table maps virtual to physical addresses\n• TLB (Translation Lookaside Buffer) caches recent translations\n• Page replacement: FIFO, LRU, Optimal\n• Virtual memory uses disk as extension of RAM\n\nThrashing happens when too much time is spent swapping pages instead of executing.` },
    'Deadlocks':           { tag: 'OS Advanced', body: `A deadlock is when processes are stuck waiting for resources held by each other.\n\nFour necessary conditions (Coffman):\n1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait\n\nHandling strategies:\n• Prevention — break one of the 4 conditions\n• Avoidance — Banker's Algorithm\n• Detection & Recovery — periodically check & kill processes\n• Ignore (Ostrich algorithm — used by most OSes)` },
    'File Systems':        { tag: 'OS Storage', body: `The file system organizes data on disk.\n\n• File: named collection of related data\n• Directory: container of files (tree, graph structures)\n• Allocation methods: contiguous, linked, indexed\n• Common file systems: NTFS, ext4, FAT32, APFS\n• Journaling protects against crashes\n• Inodes store metadata in Unix-like systems\n\nAccess methods: sequential, direct (random), indexed.` },
  },
  'JavaScript': {
    'Variables & Data Types':   { tag: 'JS Basics', body: `JavaScript has three ways to declare variables:\n\n• var — function-scoped, hoisted (avoid in modern JS)\n• let — block-scoped, can be reassigned\n• const — block-scoped, cannot be reassigned\n\nPrimitive types: string, number, boolean, null, undefined, symbol, bigint.\nReference types: object, array, function.\n\nUse typeof to check types. Note: typeof null === 'object' (legacy bug).` },
    'Functions & Closures':     { tag: 'JS Core',   body: `Functions are first-class citizens — they can be passed around like any value.\n\n• Function declarations vs expressions vs arrow functions\n• Arrow functions don't have their own 'this' or 'arguments'\n• Closure: a function remembers variables from its outer scope\n\nExample closure:\nfunction counter() {\n  let count = 0;\n  return () => ++count;\n}\nconst inc = counter();\ninc(); // 1\ninc(); // 2\n\nClosures power module patterns and private state.` },
    'Promises & Async/Await':   { tag: 'JS Async',  body: `Promises represent the eventual result of an async operation.\n\nStates: pending → fulfilled / rejected.\n\nfetch('/api').then(r => r.json()).then(console.log).catch(console.error);\n\nAsync/await is syntactic sugar over promises:\n\nasync function load() {\n  try {\n    const r = await fetch('/api');\n    const data = await r.json();\n  } catch (e) { console.error(e); }\n}\n\nUse Promise.all for parallel calls, Promise.race for first-to-finish.` },
    'DOM Manipulation':         { tag: 'JS + Browser', body: `The DOM (Document Object Model) is the tree representation of HTML.\n\n• document.querySelector / querySelectorAll\n• element.addEventListener('click', handler)\n• element.classList.add/remove/toggle\n• element.innerHTML vs textContent (textContent is safer)\n• createElement & appendChild for dynamic insertion\n\nEvent delegation: attach one listener to a parent and use e.target to handle dynamic children — much more performant.` },
    'ES6+ Features':            { tag: 'Modern JS',  body: `Modern JavaScript essentials:\n\n• Destructuring: const { name, age } = user;\n• Spread/rest: [...arr1, ...arr2]; (...args) => sum\n• Template literals: \`Hello, \${name}\`\n• Default parameters: function f(x = 10) {}\n• Optional chaining: user?.address?.city\n• Nullish coalescing: value ?? 'default'\n• Modules: import / export\n• Map, Set, WeakMap collections` },
  },
  'C': {
    'Pointers & Memory':     { tag: 'C Core',     body: `Pointers store memory addresses — the most powerful (and dangerous) feature of C.\n\nint x = 10;\nint *p = &x;     // p holds address of x\nprintf("%d", *p); // dereference: prints 10\n\n• &x — address-of operator\n• *p — dereference operator\n• Pointer arithmetic: p++ moves to next int\n• NULL pointer for "no address"\n\nDangling pointers (point to freed memory) and segmentation faults are common bugs — always initialize and free responsibly.` },
    'Arrays & Strings':      { tag: 'C Core',     body: `Arrays in C are contiguous blocks of memory.\n\nint arr[5] = {1, 2, 3, 4, 5};\n// arr is essentially a pointer to arr[0]\n\nStrings are arrays of char ending with '\\0' (null terminator):\n\nchar name[10] = "Alice"; // {'A','l','i','c','e','\\0', ...}\n\nCommon string functions (string.h):\n• strlen, strcpy, strcat, strcmp\n• Always check buffer sizes — strncpy is safer than strcpy.\n\nArrays don't store their length — you must track it separately.` },
    'Functions & Recursion': { tag: 'C Core',     body: `Functions in C must be declared before use (or via prototypes in headers).\n\nint factorial(int n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}\n\n• Pass-by-value is the default; use pointers for pass-by-reference\n• Function pointers enable callbacks: int (*op)(int, int)\n• Recursion needs a base case to avoid stack overflow\n• Tail recursion isn't optimized in standard C — prefer iteration for deep recursion.` },
    'Structures & Unions':   { tag: 'C Advanced', body: `Structures group related data of different types.\n\nstruct Student {\n  char name[50];\n  int  age;\n  float gpa;\n};\n\nstruct Student s = {"Aarav", 18, 8.9};\ns.age = 19;\n\nUnions share memory between members — only one is valid at a time. Useful for memory-saving variants.\n\ntypedef makes type names cleaner:\ntypedef struct Student Student;\nStudent s;` },
    'Dynamic Memory':        { tag: 'C Advanced', body: `Allocate memory at runtime using <stdlib.h>:\n\nint *arr = (int*)malloc(n * sizeof(int));\nif (arr == NULL) { /* handle failure */ }\n// ... use arr ...\nfree(arr);\narr = NULL;  // avoid dangling pointer\n\n• malloc — allocate n bytes\n• calloc — allocate & zero-initialize\n• realloc — resize a block\n• free — release back to OS\n\nForgetting to free causes memory leaks. Tools like Valgrind help detect them.` },
  },
  'Foundation of AI Algorithms': {
    'Search Algorithms':             { tag: 'AI Core',      body: `Searching state spaces is fundamental to AI problem-solving.\n\nUninformed search:\n• BFS — Breadth-First Search (complete, optimal for unit costs)\n• DFS — Depth-First Search (memory efficient, may not find optimal)\n• Uniform Cost Search — like BFS but with path costs\n\nInformed (heuristic) search:\n• Greedy Best-First — uses h(n) only\n• A* Search — uses f(n) = g(n) + h(n), optimal if h is admissible\n\nUsed for puzzles, route finding (Google Maps), planning.` },
    'Machine Learning Basics':       { tag: 'AI Core',      body: `ML is teaching computers to learn patterns from data.\n\nThree main types:\n• Supervised — labeled data (classification, regression)\n• Unsupervised — find structure (clustering, PCA)\n• Reinforcement — agent learns by trial & reward\n\nKey workflow:\n1. Collect & clean data\n2. Split into train / validation / test\n3. Choose model (linear, tree, neural net)\n4. Train, then evaluate on unseen data\n5. Tune hyperparameters\n\nBeware overfitting (great on train, bad on test) — use cross-validation & regularization.` },
    'Neural Networks':               { tag: 'Deep Learning', body: `A neural network is layers of connected "neurons" that learn weights via backpropagation.\n\nA single neuron computes: y = activation(w·x + b)\n\nActivation functions:\n• ReLU — max(0, x), most common\n• Sigmoid — squashes to (0,1), used for binary output\n• Softmax — multi-class probabilities\n\nTraining loop:\n1. Forward pass: compute prediction\n2. Compute loss (MSE, cross-entropy)\n3. Backpropagation: compute gradients\n4. Optimizer step (SGD, Adam) updates weights\n\nDeep networks (CNNs, RNNs, Transformers) power modern AI.` },
    'Decision Trees & Random Forests':{ tag: 'Classical ML', body: `Decision trees split data by asking yes/no questions.\n\n• Each internal node = a feature test\n• Each leaf = a prediction\n• Splits chosen to maximize information gain (entropy / Gini impurity)\n\nProblems: a single deep tree overfits.\n\nRandom Forest = many trees averaged:\n• Each tree trained on a random subset of data (bagging)\n• Each split considers a random subset of features\n• Final prediction = majority vote (classification) or average (regression)\n\nVery effective on tabular data — strong baseline before trying deep learning.` },
    'Reinforcement Learning':        { tag: 'AI Advanced',  body: `An agent learns by interacting with an environment, receiving rewards.\n\nCore concepts:\n• State (s): current situation\n• Action (a): what the agent can do\n• Reward (r): feedback signal\n• Policy (π): strategy mapping states → actions\n• Value function V(s): expected future reward from state s\n\nKey algorithms:\n• Q-Learning — learns optimal action-values\n• SARSA — on-policy version\n• Deep Q-Networks (DQN) — Q-learning with neural nets\n• Policy gradient methods (REINFORCE, PPO)\n\nFamous example: AlphaGo defeating world Go champions.` },
  },
  'Mathematics': {
    'Linear Algebra':          { tag: 'Math Foundations', body: `The math of vectors, matrices, and linear transformations — the backbone of ML & graphics.\n\n• Vectors: magnitude + direction; dot product measures similarity\n• Matrices: rectangular grid of numbers, represent linear transformations\n• Matrix multiplication: rows × columns\n• Determinant tells if a matrix is invertible (det ≠ 0)\n• Eigenvalues & eigenvectors: Av = λv — directions that don't change under A\n\nApplications: PCA, neural network forward pass, 3D rotations, Google PageRank.` },
    'Calculus':                { tag: 'Math Foundations', body: `Calculus studies change.\n\nDifferentiation (rates of change):\n• Power rule: d/dx(xⁿ) = n·xⁿ⁻¹\n• Product, quotient, chain rules\n• Partial derivatives: ∂f/∂x — vary one variable, hold others constant\n\nIntegration (accumulation):\n• Indefinite: ∫f(x)dx = F(x) + C\n• Definite: area under curve from a to b\n• Fundamental theorem connects the two\n\nGradient ∇f = vector of partials — used in gradient descent for ML training.` },
    'Probability & Statistics':{ tag: 'Math + Data',     body: `Probability quantifies uncertainty (0 to 1).\n\n• P(A ∩ B) = P(A) · P(B|A)\n• Bayes: P(A|B) = P(B|A) · P(A) / P(B)\n• Distributions: Normal, Binomial, Poisson, Uniform\n• Expected value: E[X] = Σ x·P(x)\n• Variance: σ² = E[(X − μ)²]\n\nStatistics summarises & infers from data:\n• Mean, median, mode, std dev\n• Hypothesis testing & p-values\n• Confidence intervals\n• Correlation ≠ causation` },
    'Discrete Mathematics':    { tag: 'CS Math',          body: `Discrete math underpins computer science.\n\n• Logic: AND, OR, NOT, implication, truth tables\n• Set theory: union, intersection, difference, power set\n• Functions & relations\n• Combinatorics: permutations P(n,r) = n!/(n−r)!, combinations C(n,r)\n• Graph theory: nodes, edges, paths, trees\n• Recurrence relations & induction proofs\n• Modular arithmetic (used in cryptography)` },
    'Number Theory':            { tag: 'Pure Math',        body: `Number theory studies integers and their properties.\n\n• Divisibility: a | b means b = a·k for some integer k\n• Prime numbers: only divisors are 1 and itself\n• GCD via Euclidean algorithm\n• Modular arithmetic: a ≡ b (mod n)\n• Fermat's Little Theorem: aᵖ⁻¹ ≡ 1 (mod p) when p is prime\n• Euler's totient φ(n)\n\nApplications: RSA encryption, hashing, error-correcting codes.` },
  },
};

const FEATURE_DETAILS = {
  'AI Notes Generator': { icon: 'ic-purple', svg: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4z"/>', sub: 'Turn any lecture, PDF, or recording into clean summarized notes in seconds.', points: ['Upload PDFs, slides, or audio', 'Get bullet summaries + flashcards', 'Auto-tag by subject and chapter', 'Export to your favourite apps'] },
  'Doubt Solver': { icon: 'ic-blue', svg: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>', sub: 'Type or snap a photo of any doubt — get a step-by-step explanation instantly.', points: ['Math, science, and humanities', 'Multiple solution methods', 'Patient, no-judgment explanations', 'Saves your full doubt history'] },
  'Study Planner': { icon: 'ic-pink', svg: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>', sub: 'A weekly plan that adapts to your energy levels and real deadlines.', points: ['Drag-and-drop weekly view', 'Auto-balances tough vs light subjects', 'Smart breaks built in', 'Syncs with your mood tracker'] },
  'Exam Preparation': { icon: 'ic-amber', svg: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', sub: 'Mock papers, revision sprints, and active recall — designed to actually stick.', points: ['Topic-wise mock tests', 'Adaptive difficulty', 'Spaced revision reminders', 'Performance analytics by chapter'] },
  'Stress Management': { icon: 'ic-green', svg: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>', sub: 'Two-minute resets to bring your nervous system back to calm.', points: ['Guided breathing exercises', 'Journaling prompts', 'Quick body-scan meditations', 'Stress-pattern insights'] },
  'Mood Tracker': { icon: 'ic-rose', svg: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>', sub: 'A daily mood check-in that quietly reveals patterns over time.', points: ['One-tap daily check-in', 'See weekly mood charts', 'Spot study-stress correlations', 'Private — stays on your device'] },
  'Daily Affirmations': { icon: 'ic-indigo', svg: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', sub: 'One gentle line every morning to anchor your day.', points: ['Curated for students', 'Choose your tone: gentle / bold / calm', 'Save your favourites', 'Optional morning reminder'] },
  'Sleep Guidance': { icon: 'ic-cyan', svg: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', sub: 'Wind-down routines and sleep stories tuned to your study load.', points: ['Personalised wind-down routine', 'Sleep stories & soundscapes', 'Smart bedtime suggestions', 'Tracks sleep & focus together'] },
};

const HERO_REVIEWS = [
  { name: 'Ananya K.', initials: 'AK', stars: 5, hue: '#7c3aed', text: '"Helped me prep for finals without burning out."' },
  { name: 'Rohan M.',  initials: 'RM', stars: 5, hue: '#2563eb', text: '"AI notes saved me hours every single week."' },
];

const DEFAULT_PROFILE = { name: 'Guest User', email: 'guest@healthsync.app' };
const PLAN_PRICES = { 'Free': 0, 'Student Pro': 299, 'Premium': 599 };

const AFFIRMATIONS = [
  '"Small steps still count."', '"You are allowed to rest."', '"Progress, not perfection."',
  '"Your worth is not your output."', '"Today, you choose what\'s good for you."',
  '"You\'ve done hard things before. You can do this too."',
  '"Breathe. You\'re exactly where you need to be."', '"One page, one task, one breath at a time."',
];

const QUIZ_BANK = {
  'Operating System': [
    { q: 'Which scheduling algorithm gives the optimal average waiting time?', opts: ['FCFS', 'SJF', 'Round Robin', 'Priority'], a: 1 },
    { q: 'A deadlock requires which condition?', opts: ['Preemption allowed', 'Circular wait', 'Resource sharing', 'Single process'], a: 1 },
    { q: 'TLB stands for…', opts: ['Translation Lookaside Buffer', 'Table Linked Block', 'Top Level Buffer', 'Thread Local Block'], a: 0 },
    { q: 'Page replacement algorithm with optimal performance is…', opts: ['FIFO', 'LRU', 'Optimal (Belady)', 'Random'], a: 2 },
    { q: 'Which is NOT a process state?', opts: ['Ready', 'Running', 'Compiling', 'Waiting'], a: 2 },
  ],
  'JavaScript': [
    { q: 'Which keyword creates a block-scoped variable that cannot be reassigned?', opts: ['var', 'let', 'const', 'static'], a: 2 },
    { q: 'typeof null returns…', opts: ['"null"', '"undefined"', '"object"', '"number"'], a: 2 },
    { q: 'Which method waits for ALL promises to resolve?', opts: ['Promise.race', 'Promise.all', 'Promise.any', 'Promise.first'], a: 1 },
    { q: 'Arrow functions do NOT have their own…', opts: ['parameters', 'this', 'return value', 'name'], a: 1 },
    { q: 'Optional chaining operator is…', opts: ['??', '?.', '!.', '|>'], a: 1 },
  ],
  'C': [
    { q: 'Which operator gives the address of a variable?', opts: ['*', '&', '#', '@'], a: 1 },
    { q: 'malloc returns a pointer of type…', opts: ['int*', 'char*', 'void*', 'NULL'], a: 2 },
    { q: 'Strings in C are terminated by…', opts: ['\\n', '\\0', 'EOF', '\\t'], a: 1 },
    { q: 'sizeof(int) on a typical 64-bit system is…', opts: ['1', '2', '4', '8'], a: 2 },
    { q: 'Which header defines printf?', opts: ['<stdlib.h>', '<stdio.h>', '<string.h>', '<math.h>'], a: 1 },
  ],
  'Foundation of AI Algorithms': [
    { q: 'A* search uses f(n) = g(n) + …', opts: ['c(n)', 'h(n)', 'p(n)', 'd(n)'], a: 1 },
    { q: 'Which is a SUPERVISED learning algorithm?', opts: ['K-Means', 'Linear Regression', 'PCA', 'Q-Learning'], a: 1 },
    { q: 'Most common activation function in hidden layers is…', opts: ['Sigmoid', 'Tanh', 'ReLU', 'Linear'], a: 2 },
    { q: 'Random Forest builds many…', opts: ['Neural networks', 'Decision trees', 'Linear regressors', 'SVMs'], a: 1 },
    { q: 'Reinforcement learning agent learns from…', opts: ['Labels', 'Rewards', 'Clusters', 'Embeddings'], a: 1 },
  ],
  'Mathematics': [
    { q: 'The derivative of sin(x) is…', opts: ['cos(x)', '-cos(x)', '-sin(x)', 'tan(x)'], a: 0 },
    { q: 'Eigenvectors of A satisfy…', opts: ['Av = 0', 'Av = λv', 'Av = v + λ', 'Av = vᵀ'], a: 1 },
    { q: 'Sum of angles in a triangle is…', opts: ['90°', '180°', '270°', '360°'], a: 1 },
    { q: "Bayes' theorem expresses P(A|B) using…", opts: ['P(A) only', 'P(B|A), P(A), P(B)', 'P(A∩B) only', 'Variance'], a: 1 },
    { q: 'GCD(24, 36) is…', opts: ['6', '8', '12', '24'], a: 2 },
  ],
};

// ── Utilities ─────────────────────────────────────────────────────────────────

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function wrapMatches(text, query) {
  if (!query) return escapeHtml(text);
  const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${safeQuery})`, 'ig');
  return escapeHtml(text).replace(regex, '<mark>$1</mark>');
}

const PAGE_MAP = {
  home:      'index.html',
  resources: 'resources.html',
  plans:     'plans.html',
  profile:   'profile.html',
  signin:    'signin.html',
  signup:    'signup.html',
};

function goToSlide(idOrIndex) {
  const keys = Object.keys(PAGE_MAP);
  const id = typeof idOrIndex === 'number' ? keys[idOrIndex] : idOrIndex;
  window.location.href = PAGE_MAP[id] || 'index.html';
}

// ── Init ──────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initYear();
  initNavbarScroll();
  initNavActive();
  initAuthNav();     // ← NEW: handles sign-in/sign-up vs profile display
  initProfile();
  initSearch();
  initModal();
  initChatbot();

  // index.html — Home
  if (document.getElementById('heroReviews')) {
    renderHeroReviews();
  }
  if (document.querySelector('.feature-card')) {
    initFeatureCards();
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // resources.html — Resources
  if (document.getElementById('subjectSelect')) {
    initResourcePicker();
    initSavedNotes();
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // plans.html — Plans + Testimonials
  if (document.querySelector('.pricing-grid')) {
    initPricing();
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }
  if (document.getElementById('testimonialGrid')) {
    renderTestimonials();
  }

  // profile.html — Profile page (guard: must be logged in)
  if (document.getElementById('profileBigAvatar')) {
    if (!HS_Auth.isLoggedIn()) {
      window.location.href = 'signin.html';
      return;
    }
    initProfilePage();
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // contact form (profile.html)
  if (document.getElementById('contactForm')) {
    initContactForm();
  }

  // Reveal elements on pages without dedicated init
  if (!document.querySelector('.feature-card') &&
      !document.getElementById('subjectSelect') &&
      !document.querySelector('.pricing-grid') &&
      !document.getElementById('profileBigAvatar')) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }
});

// ── Auth Nav ──────────────────────────────────────────────────────────────────

function initAuthNav() {
  const profileWrap = document.getElementById('profileWrap');
  const authNav     = document.getElementById('authNav');

  if (HS_Auth.isLoggedIn()) {
    // Logged in: show profile avatar, hide auth buttons
    profileWrap?.removeAttribute('hidden');
    authNav?.setAttribute('hidden', '');
  } else {
    // Logged out: hide profile avatar, show sign in / sign up buttons
    profileWrap?.setAttribute('hidden', '');
    authNav?.removeAttribute('hidden');
  }
}

// ── Year ──────────────────────────────────────────────────────────────────────

function initYear() {
  document.querySelectorAll('#year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

// ── Navbar scroll ─────────────────────────────────────────────────────────────

function initNavbarScroll() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const update = () => nav.classList.toggle('scrolled', window.scrollY > 12);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initNavActive() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    const isActive = href === page || (page === '' && href === 'index.html');
    link.classList.toggle('active', isActive);
  });
}

// ── Profile dropdown (navbar) ─────────────────────────────────────────────────

function initProfile() {
  const profile = HS_Auth.isLoggedIn()
    ? LS.get('hs.profile', DEFAULT_PROFILE)
    : DEFAULT_PROFILE;

  applyProfile(profile);

  const wrap = document.getElementById('profileWrap');
  const btn  = document.getElementById('profileBtn');
  const dd   = document.getElementById('profileDropdown');
  if (!wrap || !btn || !dd) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !dd.hasAttribute('hidden');
    dd.toggleAttribute('hidden', isOpen);
    btn.setAttribute('aria-expanded', String(!isOpen));
  });

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) {
      dd.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  // ── Logout button ──
  document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Log out of HealthSync? Your saved data will remain on this device.')) {
      HS_Auth.signOut(); // redirects to logout.html
    }
  });
}

function applyProfile(p) {
  const initials = (p.name || 'U').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('profileAvatar', initials);
  setEl('profileAvatarLg', initials);
  setEl('profileName', p.name);
  setEl('profileEmail', p.email);
  updateSavedBadge();
}

function updateSavedBadge() {
  const notes = LS.get('hs.notes', []);
  const saved = LS.get('hs.savedResources', []);
  const el = document.getElementById('savedCountBadge');
  if (el) el.textContent = String(notes.length + saved.length);
}

// ── Profile Page ──────────────────────────────────────────────────────────────

function initProfilePage() {
  const profile   = LS.get('hs.profile', DEFAULT_PROFILE);
  const notes     = LS.get('hs.notes', []);
  const saved     = LS.get('hs.savedResources', []);
  const moodLog   = LS.get('hs.moodLog', []);
  const plan      = LS.get('hs.selectedPlan', 'Free');
  const initials  = (profile.name || 'U').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();

  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('profileBigAvatar', initials);
  setEl('profileCardName', profile.name);
  setEl('profileCardEmail', profile.email);
  setEl('profileCardPlan', plan + ' Plan');
  setEl('statNotes', notes.length);
  setEl('statResources', saved.length);
  setEl('statMoods', moodLog.length);

  const editName  = document.getElementById('editName');
  const editEmail = document.getElementById('editEmail');
  if (editName)  editName.value  = profile.name;
  if (editEmail) editEmail.value = profile.email;

  document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
    const newName  = editName?.value.trim();
    const newEmail = editEmail?.value.trim();
    const errors = [];
    if (!newName || newName.length < 2)
      errors.push('• Name must be at least 2 characters.');
    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail))
      errors.push('• Please enter a valid email address.');
    if (errors.length) { alert('Please fix the following:\n\n' + errors.join('\n')); return; }
    const updated = { name: newName, email: newEmail };
    LS.set('hs.profile', updated);
    // Also update in users array
    const users = LS.get('hs.users', []);
    const idx   = users.findIndex(u => u.email === profile.email);
    if (idx !== -1) { users[idx].name = newName; users[idx].email = newEmail; LS.set('hs.users', users); }
    applyProfile(updated);
    setEl('profileCardName', newName);
    setEl('profileCardEmail', newEmail);
    setEl('profileBigAvatar', newName.split(' ').map(s => s[0]).slice(0,2).join('').toUpperCase());
    const succ = document.getElementById('profileSaveSuccess');
    if (succ) { succ.removeAttribute('hidden'); setTimeout(() => succ.setAttribute('hidden', ''), 3000); }
  });

  const notesWrap = document.getElementById('profileSavedNotes');
  if (notesWrap) {
    if (notes.length === 0) {
      notesWrap.innerHTML = `<div class="empty-state">No saved notes yet. Head to <a href="resources.html" style="color:var(--sage);font-weight:600;">Resources</a> to start saving.</div>`;
    } else {
      notesWrap.innerHTML = `<div class="saved-notes" style="margin:0;">` +
        notes.map(n => `
          <div class="saved-note">
            <span class="sn-tag">${escapeHtml(n.subject)}</span>
            <div class="sn-body">
              <div class="sn-title">${escapeHtml(n.title)}</div>
              <div class="sn-text">${escapeHtml(n.body)}</div>
            </div>
            <button class="sn-del" data-id="${n.id}" aria-label="Delete">×</button>
          </div>
        `).join('') + `</div>`;
      notesWrap.querySelectorAll('.sn-del').forEach(btn => {
        btn.addEventListener('click', () => {
          const updated = LS.get('hs.notes', []).filter(x => x.id !== btn.getAttribute('data-id'));
          LS.set('hs.notes', updated);
          initProfilePage();
          updateSavedBadge();
        });
      });
    }
  }

  const moodWrap = document.getElementById('profileMoodLog');
  const MOOD_EMOJIS = ['😢', '😕', '😐', '🙂', '😄'];
  if (moodWrap) {
    if (moodLog.length === 0) {
      moodWrap.innerHTML = `<div class="empty-state">No mood check-ins yet. Try the <strong>Mood Tracker</strong> feature on the Home page.</div>`;
    } else {
      moodWrap.innerHTML = `<div class="mood-history-grid">` +
        moodLog.slice(0, 14).map(m => {
          const d = new Date(m.ts);
          const dateStr = `${d.getDate()}/${d.getMonth() + 1}`;
          return `<div class="mood-chip"><div class="mc-emoji">${MOOD_EMOJIS[m.v - 1]}</div><div class="mc-date">${dateStr}</div></div>`;
        }).join('') + `</div>
        <p style="font-size:12.5px;color:var(--slate-light);margin-top:12px;">${moodLog.length} total check-in${moodLog.length !== 1 ? 's' : ''} recorded</p>`;
    }
  }
}

// ── Search ────────────────────────────────────────────────────────────────────

function initSearch() {
  const input   = document.getElementById('searchInput');
  const btn     = document.getElementById('searchBtn');
  const results = document.getElementById('searchResults');
  if (!input || !results) return;

  function runSearch() {
    const q = input.value.trim().toLowerCase();
    if (!q) { results.setAttribute('hidden', ''); return; }
    const matches = RESOURCES.filter(r =>
      r.title.toLowerCase().includes(q) || r.cat.toLowerCase().includes(q)
    );
    if (matches.length === 0) {
      results.innerHTML = `<div class="sr-empty">No results found.</div>`;
    } else {
      results.innerHTML = matches.map(r =>
        `<div class="sr-item" data-id="${r.id}"><h5>${escapeHtml(r.title)}</h5><p>${escapeHtml(r.desc)}</p></div>`
      ).join('');
      results.querySelectorAll('.sr-item').forEach(item => {
        item.addEventListener('click', () => {
          const r = RESOURCES.find(x => x.id === item.dataset.id);
          if (r) openModal(`<h2>${escapeHtml(r.title)}</h2><p class="m-sub">${escapeHtml(r.desc)}</p><p style="white-space:pre-wrap;font-size:14px;color:#4b4b6b;line-height:1.7;">${escapeHtml(r.body)}</p>`);
          results.setAttribute('hidden', '');
          input.value = '';
        });
      });
    }
    results.removeAttribute('hidden');
  }

  btn?.addEventListener('click', runSearch);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') runSearch(); });
  document.addEventListener('click', e => {
    if (!e.target.closest('.search-wrap')) results.setAttribute('hidden', '');
  });
}

// ── Resource Picker ───────────────────────────────────────────────────────────

function initResourcePicker() {
  const subjectSel = document.getElementById('subjectSelect');
  const topicSel   = document.getElementById('topicSelect');
  const loadBtn    = document.getElementById('loadNotesBtn');
  const display    = document.getElementById('notesDisplay');
  if (!subjectSel) return;

  Object.keys(SUBJECTS).forEach(subject => {
    const opt = document.createElement('option');
    opt.value = subject; opt.textContent = subject;
    subjectSel.appendChild(opt);
  });

  subjectSel.addEventListener('change', () => {
    const subject = subjectSel.value;
    topicSel.innerHTML = '<option value="">Select topic…</option>';
    if (!subject) { topicSel.disabled = true; topicSel.innerHTML = '<option value="">Pick a subject first</option>'; loadBtn.disabled = true; return; }
    Object.keys(SUBJECTS[subject]).forEach(topic => {
      const opt = document.createElement('option');
      opt.value = topic; opt.textContent = topic;
      topicSel.appendChild(opt);
    });
    topicSel.disabled = false;
    loadBtn.disabled = true;
  });

  topicSel.addEventListener('change', () => {
    loadBtn.disabled = !topicSel.value;
    if (topicSel.value) showNotes(subjectSel.value, topicSel.value);
  });

  loadBtn.addEventListener('click', () => showNotes(subjectSel.value, topicSel.value));

  function showNotes(subject, topic) {
    if (!subject || !topic) return;
    const note    = SUBJECTS[subject][topic];
    const saved   = LS.get('hs.savedResources', []);
    const key     = `${subject}::${topic}`;
    const isSaved = saved.includes(key);
    display.innerHTML = `
      <div class="note-result">
        <span class="nr-tag">${escapeHtml(note.tag)}</span>
        <h3>${escapeHtml(topic)}</h3>
        <div class="nr-meta"><span style="font-size:13.5px;color:#6b6b8a;">${escapeHtml(subject)}</span></div>
        <div class="nr-content">${escapeHtml(note.body)}</div>
        <div class="nr-actions">
          <button class="btn btn-primary sm" id="copyNoteBtn">Copy notes</button>
          <button class="btn btn-ghost sm" id="saveResBtn">${isSaved ? 'Saved ✓' : 'Save to my list'}</button>
        </div>
      </div>
    `;
    document.getElementById('copyNoteBtn').addEventListener('click', () => {
      navigator.clipboard?.writeText(`${topic} (${subject})\n\n${note.body}`);
      const b = document.getElementById('copyNoteBtn');
      const orig = b.textContent;
      b.textContent = 'Copied ✓';
      setTimeout(() => { b.textContent = orig; }, 1400);
    });
    document.getElementById('saveResBtn').addEventListener('click', () => {
      const current = LS.get('hs.savedResources', []);
      LS.set('hs.savedResources', current.includes(key) ? current.filter(x => x !== key) : [...current, key]);
      updateSavedBadge();
      showNotes(subject, topic);
    });
  }
}

// ── Feature Cards ─────────────────────────────────────────────────────────────

function initFeatureCards() {
  document.querySelectorAll('.feature-card').forEach(card => {
    const title = card.querySelector('h4')?.textContent.trim();
    const hint = document.createElement('div');
    hint.className = 'open-hint';
    hint.textContent = 'TAP TO OPEN →';
    card.appendChild(hint);
    const open = () => openFeatureModal(title);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
}

function openFeatureModal(title) {
  const feature  = FEATURE_DETAILS[title];
  if (!feature) return;
  const launcher = FEATURE_LAUNCHERS[title] || { label: 'Open', html: '', run: () => {} };
  openModal(`
    <div class="modal-icon ${feature.icon}">
      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${feature.svg}</svg>
    </div>
    <h2>${escapeHtml(title)}</h2>
    <p class="m-sub">${escapeHtml(feature.sub)}</p>
    <ul class="m-list">${feature.points.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
    <div class="feature-tool" id="featureTool">${launcher.html}</div>
    <button class="btn btn-primary w-full" id="featureLaunch">${escapeHtml(launcher.label)}</button>
  `);
  launcher.run?.();
  document.getElementById('featureLaunch')?.addEventListener('click', () => launcher.action?.());
}

const FEATURE_LAUNCHERS = {
  'AI Notes Generator': {
    label: 'Generate notes',
    html: `
      <label style="display:block;font-size:12.5px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Subject</label>
      <select id="aiSubject" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #e6e6f5;font-family:inherit;font-size:14px;outline:none;margin-bottom:10px;background:white;">
        <option value="">— Select subject —</option>
        ${Object.keys(SUBJECTS).map(s => `<option>${escapeHtml(s)}</option>`).join('')}
      </select>
      <label style="display:block;font-size:12.5px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Topic</label>
      <select id="aiTopic" disabled style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #e6e6f5;font-family:inherit;font-size:14px;outline:none;margin-bottom:12px;background:white;">
        <option value="">— Pick subject first —</option>
      </select>
      <div id="aiNotesOutput"></div>
    `,
    run() {
      document.getElementById('aiSubject').addEventListener('change', () => {
        const s = document.getElementById('aiSubject').value;
        const topicSel = document.getElementById('aiTopic');
        if (!s) { topicSel.disabled = true; topicSel.innerHTML = `<option value="">— Pick subject first —</option>`; return; }
        topicSel.disabled = false;
        topicSel.innerHTML = `<option value="">— Select topic —</option>` +
          Object.keys(SUBJECTS[s]).map(t => `<option>${escapeHtml(t)}</option>`).join('');
      });
    },
    action() {
      const s = document.getElementById('aiSubject').value;
      const t = document.getElementById('aiTopic').value;
      const out = document.getElementById('aiNotesOutput');
      if (!s) { alert('Please select a subject first.'); return; }
      if (!t) { alert('Please select a topic.'); return; }
      const note = SUBJECTS[s][t];
      out.innerHTML = `<div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:14px;padding:16px;margin-top:8px;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
          <span style="font-size:11px;font-weight:700;color:white;background:linear-gradient(135deg,#7c3aed,#2563eb);padding:3px 10px;border-radius:999px;letter-spacing:.5px;text-transform:uppercase;">${escapeHtml(note.tag)}</span>
          <span style="font-size:13px;font-weight:700;color:#4f46e5;">${escapeHtml(s)} · ${escapeHtml(t)}</span>
        </div>
        <div style="font-size:14px;color:#1e1b4b;line-height:1.7;white-space:pre-wrap;">${escapeHtml(note.body)}</div>
      </div>`;
    }
  },

  'Doubt Solver': {
    label: 'Solve my doubt',
    html: `
      <label style="display:block;font-size:12.5px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Subject (optional)</label>
      <select id="doubtSubject" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #e6e6f5;font-family:inherit;font-size:14px;outline:none;margin-bottom:10px;background:white;">
        <option value="">— Any subject —</option>
        ${Object.keys(SUBJECTS).map(s => `<option>${escapeHtml(s)}</option>`).join('')}
      </select>
      <label style="display:block;font-size:12.5px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Type your doubt</label>
      <input id="doubtInput" type="text" placeholder="e.g. What is paging?" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #e6e6f5;font-family:inherit;font-size:14px;outline:none;margin-bottom:12px;" />
      <div id="doubtOutput"></div>
    `,
    action() {
      const subj = document.getElementById('doubtSubject').value;
      const q    = document.getElementById('doubtInput').value.trim();
      const out  = document.getElementById('doubtOutput');
      if (!q) { alert('Please type a doubt first.'); return; }
      out.innerHTML = `<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;padding:16px;margin-top:8px;">
        <div style="font-size:12px;font-weight:700;color:#2563eb;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;">Step-by-step${subj ? ' · ' + escapeHtml(subj) : ''}</div>
        <div style="font-size:14px;color:#1e1b4b;line-height:1.7;white-space:pre-wrap;">${escapeHtml(solveDoubt(q, subj))}</div>
      </div>`;
    }
  },

  'Study Planner': {
    label: 'Build my week',
    html: `
      <label style="display:block;font-size:12.5px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">How many study hours per day?</label>
      <input id="planHours" type="number" min="1" max="12" value="4" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #e6e6f5;font-family:inherit;font-size:14px;outline:none;margin-bottom:10px;" />
      <label style="display:block;font-size:12.5px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Pick subjects to include</label>
      <div id="planSubjectsBox" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
        ${Object.keys(SUBJECTS).map(s => `<label style="display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;border:1px solid #e6e6f5;background:white;cursor:pointer;font-size:13px;font-weight:600;color:#4b4b6b;"><input type="checkbox" value="${escapeHtml(s)}" checked style="accent-color:#7c3aed;" />${escapeHtml(s)}</label>`).join('')}
      </div>
      <div id="planOutput"></div>
    `,
    action() {
      const hours = parseInt(document.getElementById('planHours').value, 10) || 4;
      const subs  = Array.from(document.querySelectorAll('#planSubjectsBox input:checked')).map(c => c.value);
      const out   = document.getElementById('planOutput');
      if (subs.length === 0) { alert('Pick at least one subject.'); return; }
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const plan = days.map((d, i) => ({ d, subj: subs[i % subs.length], h: (i === 5 || i === 6) ? Math.max(1, Math.floor(hours / 2)) : hours }));
      out.innerHTML = `<div style="background:#fdf2f8;border:1px solid #fbcfe8;border-radius:14px;padding:16px;margin-top:8px;">
        <div style="font-size:12px;font-weight:700;color:#be185d;text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px;">📅 Your Week</div>
        <div style="display:grid;gap:6px;">
          ${plan.map(p => `<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 10px;background:white;border-radius:8px;font-size:13.5px;"><span style="font-weight:700;color:#14143a;min-width:36px;">${p.d}</span><span style="color:#4b4b6b;flex:1;text-align:left;">${escapeHtml(p.subj)}</span><span style="color:#be185d;font-weight:700;">${p.h}h</span></div>`).join('')}
        </div>
      </div>`;
      LS.set('hs.studyPlan', plan);
    }
  },

  'Exam Preparation': {
    label: 'Start quiz',
    html: `
      <label style="display:block;font-size:12.5px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Choose a topic</label>
      <select id="quizTopic" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #e6e6f5;font-family:inherit;font-size:14px;outline:none;margin-bottom:12px;background:white;">
        <option value="">— Select a topic —</option>
        ${Object.keys(QUIZ_BANK).map(t => `<option>${escapeHtml(t)}</option>`).join('')}
      </select>
      <div id="quizArea"><p style="font-size:13.5px;color:#6b6b8a;text-align:center;padding:6px;">Pick a topic above, then tap "Start quiz".</p></div>
    `,
    action() {
      const sel       = document.getElementById('quizTopic');
      const area      = document.getElementById('quizArea');
      const launchBtn = document.getElementById('featureLaunch');
      const topic     = sel.value;
      if (!topic) { area.innerHTML = `<p style="color:#dc2626;font-size:13px;text-align:center;padding:6px;">Please select a topic first.</p>`; return; }
      const questions = QUIZ_BANK[topic];
      let qi = 0, score = 0;
      function renderQ() {
        if (qi >= questions.length) {
          area.innerHTML = `<div style="text-align:center;padding:14px 0;">
            <div style="font-size:12px;font-weight:700;color:#6b6b8a;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">${escapeHtml(topic)}</div>
            <div style="font-size:36px;font-weight:800;color:#4f46e5;font-family:'Cormorant Garamond';">${score} / ${questions.length}</div>
            <p style="color:#6b6b8a;margin-top:6px;">${score === questions.length ? 'Perfect! 🎉' : score >= Math.ceil(questions.length / 2) ? 'Solid effort — keep going.' : 'Worth a revision round.'}</p>
          </div>`;
          launchBtn.textContent = 'Try another topic';
          sel.disabled = false;
          return;
        }
        const q = questions[qi];
        area.innerHTML = `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:14px;padding:16px;">
          <div style="font-size:12px;font-weight:700;color:#92400e;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">${escapeHtml(topic)} · Q ${qi + 1}/${questions.length}</div>
          <div style="font-size:15px;color:#14143a;font-weight:600;margin-bottom:12px;">${escapeHtml(q.q)}</div>
          <div style="display:grid;gap:6px;" id="quizOpts">
            ${q.opts.map((o, i) => `<button data-i="${i}" class="btn btn-ghost sm" style="text-align:left;justify-content:flex-start;">${escapeHtml(o)}</button>`).join('')}
          </div>
        </div>`;
        area.querySelectorAll('#quizOpts button').forEach(b => {
          b.addEventListener('click', () => { if (parseInt(b.dataset.i, 10) === q.a) score++; qi++; renderQ(); });
        });
      }
      sel.disabled = true;
      renderQ();
      launchBtn.textContent = 'Reset';
      launchBtn.onclick = (e) => { e.preventDefault(); openFeatureModal('Exam Preparation'); };
    }
  },

  'Stress Management': {
    label: 'Start 4-7-8 breathing',
    html: `<div id="breathArea" style="text-align:center;padding:10px 0;"><p style="font-size:14px;color:#6b6b8a;">A 60-second guided breathing reset.</p></div>`,
    action() {
      const area = document.getElementById('breathArea');
      area.innerHTML = `
        <div id="breathCircle" style="margin:14px auto 16px;width:140px;height:140px;border-radius:50%;background:linear-gradient(135deg,#34d399,#059669);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:18px;transition:transform 4s ease;box-shadow:0 16px 32px -8px rgba(5,150,105,.4);">Inhale</div>
        <div id="breathPhase" style="font-size:15px;color:#14143a;font-weight:600;">Breathe in for 4 seconds…</div>
        <div id="breathCount" style="font-size:13px;color:#6b6b8a;margin-top:6px;">Round 1 of 3</div>
      `;
      const circle = document.getElementById('breathCircle');
      const phase  = document.getElementById('breathPhase');
      const count  = document.getElementById('breathCount');
      let round = 1;
      function breathCycle() {
        if (round > 3) { phase.textContent = '✓ Beautiful. Notice how your body feels now.'; count.textContent = ''; circle.textContent = 'Done'; circle.style.transform = 'scale(1)'; return; }
        count.textContent = `Round ${round} of 3`;
        circle.textContent = 'Inhale';
        circle.style.transition = 'transform 4s ease';
        circle.style.transform  = 'scale(1.4)';
        phase.textContent = 'Breathe in for 4 seconds…';
        setTimeout(() => { circle.textContent = 'Hold'; phase.textContent = 'Hold for 7 seconds…'; }, 4000);
        setTimeout(() => { circle.textContent = 'Exhale'; circle.style.transition = 'transform 8s ease'; circle.style.transform = 'scale(1)'; phase.textContent = 'Exhale slowly for 8 seconds…'; }, 11000);
        setTimeout(() => { round++; breathCycle(); }, 19000);
      }
      breathCycle();
      document.getElementById('featureLaunch').textContent = 'Restart breathing';
    }
  },

  'Mood Tracker': {
    label: 'Save mood',
    html: `
      <div style="text-align:center;padding:8px 0 14px;">
        <div style="font-size:13px;color:#6b6b8a;margin-bottom:10px;">How are you feeling right now?</div>
        <div id="moodOptions" style="display:flex;justify-content:center;gap:10px;">
          ${['😢 Awful', '😕 Low', '😐 Okay', '🙂 Good', '😄 Great'].map((m, i) => `<button data-mood="${i + 1}" class="mood-pick" style="font-size:22px;padding:10px 12px;border-radius:14px;border:2px solid #eef0fa;background:white;cursor:pointer;transition:all .15s;">${m.split(' ')[0]}</button>`).join('')}
        </div>
        <div id="moodHistory" style="margin-top:14px;font-size:13px;color:#6b6b8a;"></div>
      </div>
    `,
    run() {
      const log  = LS.get('hs.moodLog', []);
      const hist = document.getElementById('moodHistory');
      if (hist) hist.textContent = log.length === 0 ? 'No check-ins yet — pick one above.' : `Last 7: ${log.slice(0, 7).map(m => ['😢', '😕', '😐', '🙂', '😄'][m.v - 1]).join(' ')}`;
      document.querySelectorAll('.mood-pick').forEach(btn => {
        btn.addEventListener('click', () => { document.querySelectorAll('.mood-pick').forEach(b => b.style.borderColor = '#eef0fa'); btn.style.borderColor = '#7c3aed'; btn.dataset.selected = '1'; });
      });
    },
    action() {
      const picked = document.querySelector('.mood-pick[data-selected="1"]');
      if (!picked) { alert('Pick how you feel first.'); return; }
      const log = LS.get('hs.moodLog', []);
      log.unshift({ v: parseInt(picked.dataset.mood, 10), ts: Date.now() });
      LS.set('hs.moodLog', log.slice(0, 30));
      const hist = document.getElementById('moodHistory');
      if (hist) hist.innerHTML = `✓ Saved. Last 7: ${log.slice(0, 7).map(m => ['😢', '😕', '😐', '🙂', '😄'][m.v - 1]).join(' ')}`;
    }
  },

  'Daily Affirmations': {
    label: 'Show another',
    html: `<div id="affirmBox" style="background:linear-gradient(135deg,#ede9fe,#dbeafe);border-radius:16px;padding:24px;text-align:center;margin-bottom:6px;"><div id="affirmText" style="font-size:18px;font-weight:600;color:#4338ca;font-family:'Cormorant Garamond';line-height:1.5;"></div><div style="font-size:11px;color:#6b6b8a;margin-top:10px;letter-spacing:.5px;">— TODAY'S AFFIRMATION —</div></div>`,
    run()   { document.getElementById('affirmText').textContent = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]; },
    action() {
      const el = document.getElementById('affirmText');
      const cur = el.textContent;
      let next = cur;
      while (next === cur) next = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
      el.textContent = next;
    }
  },

  'Sleep Guidance': {
    label: 'Build wind-down routine',
    html: `
      <label style="display:block;font-size:12.5px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">When do you want to sleep tonight?</label>
      <input id="sleepTime" type="time" value="23:00" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #e6e6f5;font-family:inherit;font-size:14px;outline:none;margin-bottom:12px;" />
      <div id="sleepRoutine"></div>
    `,
    action() {
      const t = document.getElementById('sleepTime').value || '23:00';
      const [h, m] = t.split(':').map(Number);
      const minus = (mins) => {
        const tot = h * 60 + m - mins;
        const hh = ((Math.floor(tot / 60) % 24) + 24) % 24;
        const mm = ((tot % 60) + 60) % 60;
        return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      };
      const steps = [
        { time: minus(120), text: 'Last cup of caffeine deadline 🚫☕' },
        { time: minus(60),  text: 'Dim the lights, switch screens to night mode 🌙' },
        { time: minus(30),  text: 'Light stretch or short walk 🚶' },
        { time: minus(15),  text: '4-7-8 breathing × 3 rounds 🫁' },
        { time: minus(5),   text: 'Phone away, journal one line ✍️' },
        { time: t,          text: 'Lights out — sweet dreams 💤' },
      ];
      document.getElementById('sleepRoutine').innerHTML = `<div style="background:#ecfeff;border:1px solid #a5f3fc;border-radius:14px;padding:16px;">
        <div style="font-size:12px;font-weight:700;color:#0891b2;text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px;">🌙 Tonight's wind-down</div>
        <div style="display:grid;gap:8px;">
          ${steps.map(s => `<div style="display:flex;gap:12px;align-items:center;font-size:14px;"><span style="font-weight:700;color:#0891b2;min-width:48px;">${s.time}</span><span style="color:#1e1b4b;">${s.text}</span></div>`).join('')}
        </div>
      </div>`;
    }
  },
};

// ── Doubt Solver ──────────────────────────────────────────────────────────────

function solveDoubt(question, subjectHint) {
  const lower = question.toLowerCase();
  if (subjectHint && SUBJECTS[subjectHint]) {
    const topics = Object.keys(SUBJECTS[subjectHint]);
    const matched = topics.find(t => lower.includes(t.toLowerCase().split(/[ &]/)[0]));
    if (matched) return `Topic match: ${subjectHint} → ${matched}\n\n` + SUBJECTS[subjectHint][matched].body;
  }
  if (/deadlock/.test(lower))                     return SUBJECTS['Operating System']['Deadlocks'].body;
  if (/paging|memory/.test(lower))                return SUBJECTS['Operating System']['Memory Management'].body;
  if (/promise|async|await/.test(lower))          return SUBJECTS['JavaScript']['Promises & Async/Await'].body;
  if (/closure/.test(lower))                      return SUBJECTS['JavaScript']['Functions & Closures'].body;
  if (/pointer|malloc/.test(lower))               return SUBJECTS['C']['Pointers & Memory'].body;
  if (/neural|deep learning/.test(lower))         return SUBJECTS['Foundation of AI Algorithms']['Neural Networks'].body;
  if (/eigen|matrix|linear algebra/.test(lower))  return SUBJECTS['Mathematics']['Linear Algebra'].body;
  if (/derivative|integral|calculus/.test(lower)) return SUBJECTS['Mathematics']['Calculus'].body;
  return `Here's a structured way to approach "${question}":\n\nStep 1: Identify what's being asked — keywords, given info, what to find.\nStep 2: Recall the relevant concept, formula, or definition.\nStep 3: Work step-by-step, showing each transition clearly.\nStep 4: Verify by checking units, edge cases, or running a quick sanity test.\n\nTip: pick a subject above and head to Resources for full notes on the matching topic.`;
}

// ── Hero Reviews ──────────────────────────────────────────────────────────────

function renderHeroReviews() {
  const wrap = document.getElementById('heroReviews');
  if (!wrap) return;
  wrap.innerHTML = HERO_REVIEWS.map(r => `
    <div class="hero-review">
      <div class="hr-avatar" style="background: linear-gradient(135deg, ${r.hue}, #1e1b4b);">${r.initials}</div>
      <div>
        <div class="hr-stars">${'★'.repeat(r.stars)}</div>
        <p>${escapeHtml(r.text)}</p>
        <span class="hr-name">— ${escapeHtml(r.name)}</span>
      </div>
    </div>
  `).join('');
}

// ── Testimonials ──────────────────────────────────────────────────────────────

function renderTestimonials() {
  const grid = document.getElementById('testimonialGrid');
  if (!grid) return;
  grid.innerHTML = TESTIMONIALS.map(t => `
    <div class="testimonial-card">
      <div class="t-head">
        <div class="t-avatar" style="background: linear-gradient(135deg, ${t.hue}, #1e1b4b);">${t.initials}</div>
        <div>
          <div class="t-name">${t.name}</div>
          <div class="t-uni">${t.uni}</div>
        </div>
      </div>
      <div class="t-stars">${'★'.repeat(t.stars)}${'☆'.repeat(5 - t.stars)}</div>
      <p class="t-review">"${t.review}"</p>
    </div>
  `).join('');
}

// ── Modal ─────────────────────────────────────────────────────────────────────

function openModal(html) {
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalOverlay').removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').setAttribute('hidden', '');
  document.body.style.overflow = '';
}

function initModal() {
  document.getElementById('modalClose')?.addEventListener('click', closeModal);
  document.getElementById('modalOverlay')?.addEventListener('click', (e) => { if (e.target.id === 'modalOverlay') closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

// ── Saved Notes ───────────────────────────────────────────────────────────────

function initSavedNotes() {
  if (!document.getElementById('savedNotesList')) return;
  renderSavedNotesList();
  document.getElementById('saveNoteBtn')?.addEventListener('click', () => {
    const subject = document.getElementById('noteSubject').value;
    const title   = document.getElementById('noteTitle').value.trim();
    const body    = document.getElementById('noteBody').value.trim();
    if (!subject) { alert('Please select a subject first.'); return; }
    if (!title)   { alert('Please enter a note title.'); return; }
    if (!body)    { alert('Please write some note content.'); return; }
    const notes = LS.get('hs.notes', []);
    notes.unshift({ id: 'n' + Date.now(), subject, title, body, ts: Date.now() });
    LS.set('hs.notes', notes);
    document.getElementById('noteSubject').value = '';
    document.getElementById('noteTitle').value   = '';
    document.getElementById('noteBody').value    = '';
    renderSavedNotesList();
    updateSavedBadge();
  });
}

function renderSavedNotesList() {
  const wrap  = document.getElementById('savedNotesList');
  if (!wrap) return;
  const notes = LS.get('hs.notes', []);
  if (notes.length === 0) { wrap.innerHTML = ''; return; }
  wrap.innerHTML = `<h5 style="font-size:13px;color:#6b6b8a;text-transform:uppercase;letter-spacing:.5px;margin:8px 0 4px;">Your saved notes (${notes.length})</h5>` +
    notes.map(n => `
      <div class="saved-note">
        <span class="sn-tag">${escapeHtml(n.subject)}</span>
        <div class="sn-body">
          <div class="sn-title">${escapeHtml(n.title)}</div>
          <div class="sn-text">${escapeHtml(n.body)}</div>
        </div>
        <button class="sn-del" data-id="${n.id}" aria-label="Delete">×</button>
      </div>
    `).join('');
  wrap.querySelectorAll('.sn-del').forEach(btn => {
    btn.addEventListener('click', () => {
      LS.set('hs.notes', LS.get('hs.notes', []).filter(x => x.id !== btn.getAttribute('data-id')));
      renderSavedNotesList();
      updateSavedBadge();
    });
  });
}

// ── Pricing ───────────────────────────────────────────────────────────────────

function initPricing() {
  const note     = document.getElementById('selectedPlanNote');
  const selected = LS.get('hs.selectedPlan', null);
  if (selected && note) note.textContent = `Currently active plan: ${selected}`;
  document.querySelectorAll('.select-plan').forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = btn.closest('.price-card').getAttribute('data-plan');
      openPaymentModal(plan);
    });
  });
}

function openPaymentModal(plan) {
  const price = PLAN_PRICES[plan];
  if (price === 0) {
    LS.set('hs.selectedPlan', plan);
    const note = document.getElementById('selectedPlanNote');
    if (note) note.textContent = `✓ You're now on the ${plan} plan`;
    openModal(`
      <div class="pay-success">
        <div class="ps-check">✓</div>
        <h3>You're on the Free plan!</h3>
        <p>No payment needed. Start exploring HealthSync right away.</p>
        <button class="btn btn-primary" id="goExplore">Explore Resources</button>
      </div>
    `);
    document.getElementById('goExplore')?.addEventListener('click', () => { closeModal(); goToSlide('resources'); });
    return;
  }
  renderPaymentForm(plan, price);
}

function renderPaymentForm(plan, price) {
  openModal(`
    <h2>Choose payment method</h2>
    <p class="m-sub">You're upgrading to <strong>${escapeHtml(plan)}</strong>. Cancel anytime.</p>
    <div class="pay-summary">
      <div><div class="ps-plan">${escapeHtml(plan)}</div><div style="font-size:12.5px;color:#6b6b8a;">Billed monthly</div></div>
      <div class="ps-price">₹${price}<span style="font-size:13px;color:#6b6b8a;font-weight:600;">/mo</span></div>
    </div>
    <div class="pay-methods" id="payMethods">
      <label class="pay-method selected" data-pm="card">
        <span class="pm-icon" style="background:linear-gradient(135deg,#7c3aed,#2563eb);">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
        </span>
        <div><div class="pm-name">Credit / Debit Card</div><div class="pm-sub">Visa, Mastercard, Rupay</div></div>
        <input type="radio" name="pm" value="card" checked />
      </label>
      <label class="pay-method" data-pm="upi">
        <span class="pm-icon" style="background:linear-gradient(135deg,#059669,#047857);">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
        </span>
        <div><div class="pm-name">UPI</div><div class="pm-sub">GPay, PhonePe, Paytm</div></div>
        <input type="radio" name="pm" value="upi" />
      </label>
      <label class="pay-method" data-pm="netbanking">
        <span class="pm-icon" style="background:linear-gradient(135deg,#d97706,#b45309);">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/></svg>
        </span>
        <div><div class="pm-name">Net Banking</div><div class="pm-sub">All major banks</div></div>
        <input type="radio" name="pm" value="netbanking" />
      </label>
    </div>
    <div class="pay-fields" id="payFields"></div>
    <button class="btn btn-primary w-full" id="payConfirm">Pay ₹${price} &amp; Activate</button>
  `);

  const methodLabels = document.querySelectorAll('.pay-method');
  const fieldsBox    = document.getElementById('payFields');
  let currentMethod  = 'card';

  function renderFields(method) {
    currentMethod = method;
    if (method === 'card') {
      fieldsBox.innerHTML = `
        <input id="payCard" type="text" inputmode="numeric" placeholder="Card number" maxlength="19" autocomplete="cc-number" />
        <div class="row2">
          <input id="payExp"  type="text" inputmode="numeric" placeholder="MM / YY" maxlength="7" autocomplete="cc-exp" />
          <input id="payCvc"  type="text" inputmode="numeric" placeholder="CVC"     maxlength="4" autocomplete="cc-csc" />
        </div>
        <input id="payName" type="text" placeholder="Name on card" autocomplete="cc-name" />
      `;
      document.getElementById('payCard').addEventListener('input', (e) => {
        const d = e.target.value.replace(/\D/g, '').slice(0, 16);
        e.target.value = d.replace(/(.{4})/g, '$1 ').trim();
      });
      document.getElementById('payExp').addEventListener('input', (e) => {
        let d = e.target.value.replace(/\D/g, '').slice(0, 4);
        if (d.length >= 3) d = d.slice(0, 2) + ' / ' + d.slice(2);
        e.target.value = d;
      });
      document.getElementById('payCvc').addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
      });
    } else if (method === 'upi') {
      fieldsBox.innerHTML = `<input id="payUpi" type="text" placeholder="yourname@upi" autocomplete="off" />`;
    } else {
      fieldsBox.innerHTML = `
        <select id="payBank" style="padding:12px 14px;border-radius:12px;border:1px solid #e6e6f5;font-family:inherit;font-size:14px;outline:none;width:100%;">
          <option value="">Select your bank…</option>
          <option>HDFC Bank</option><option>ICICI Bank</option><option>State Bank of India</option><option>Axis Bank</option><option>Kotak Mahindra</option>
        </select>
      `;
    }
  }

  renderFields('card');
  methodLabels.forEach(label => {
    label.addEventListener('click', () => {
      methodLabels.forEach(l => l.classList.remove('selected'));
      label.classList.add('selected');
      label.querySelector('input').checked = true;
      renderFields(label.dataset.pm);
    });
  });

  document.getElementById('payConfirm')?.addEventListener('click', () => {
    if (!validatePaymentForm(currentMethod)) return;
    LS.set('hs.selectedPlan', plan);
    const note = document.getElementById('selectedPlanNote');
    if (note) note.textContent = `✓ ${plan} plan active`;
    openModal(`
      <div class="pay-success">
        <div class="ps-check">✓</div>
        <h3>Payment successful!</h3>
        <p>Welcome to <strong>${escapeHtml(plan)}</strong>. Your account is now upgraded.</p>
        <button class="btn btn-primary" id="goExplore">Start using HealthSync</button>
      </div>
    `);
    document.getElementById('goExplore')?.addEventListener('click', () => { closeModal(); goToSlide('resources'); });
  });
}

function luhnCheck(num) {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 12) return false;
  let sum = 0, alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n; alt = !alt;
  }
  return sum % 10 === 0;
}

function validatePaymentForm(method) {
  const errors = [];
  if (method === 'card') {
    const cardRaw = document.getElementById('payCard').value.trim();
    const expRaw  = document.getElementById('payExp').value.trim();
    const cvc     = document.getElementById('payCvc').value.trim();
    const name    = document.getElementById('payName').value.trim();
    const digits  = cardRaw.replace(/\s/g, '');
    if (!digits) errors.push('Card number is required.');
    else if (digits.length < 13 || digits.length > 19) errors.push('Card number must be 13–19 digits.');
    else if (!luhnCheck(digits)) errors.push("That card number doesn't look valid.");
    const expMatch = expRaw.match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!expRaw) errors.push('Expiry date is required.');
    else if (!expMatch) errors.push('Expiry must be in MM / YY format.');
    else {
      const mm = parseInt(expMatch[1], 10); const yy = parseInt(expMatch[2], 10);
      if (mm < 1 || mm > 12) { errors.push('Expiry month is invalid.'); }
      else { const now = new Date(); const cy = now.getFullYear() % 100; const cm = now.getMonth() + 1; if (yy < cy || (yy === cy && mm < cm)) errors.push('Card has expired.'); }
    }
    if (!cvc) errors.push('CVC is required.');
    else if (!/^\d{3,4}$/.test(cvc)) errors.push('CVC must be 3 or 4 digits.');
    if (!name) errors.push('Name on card is required.');
    else if (name.length < 2) errors.push('Please enter the full name on card.');
    else if (!/^[a-zA-Z\s.''-]+$/.test(name)) errors.push('Name on card should contain letters only.');
  } else if (method === 'upi') {
    const upi = document.getElementById('payUpi').value.trim();
    if (!upi) errors.push('UPI ID is required.');
    else if (!/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(upi)) errors.push('Enter a valid UPI ID (e.g. name@okhdfc).');
  } else if (method === 'netbanking') {
    if (!document.getElementById('payBank').value) errors.push('Please select your bank.');
  }
  if (errors.length) { alert(errors.join('\n')); return false; }
  return true;
}

// ── Contact Form ──────────────────────────────────────────────────────────────

function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl  = document.getElementById('cName');
    const emailEl = document.getElementById('cEmail');
    const msgEl   = document.getElementById('cMessage');
    const errors  = [];
    if (!nameEl.value.trim())   errors.push('• Name is required.');
    if (!emailEl.value.trim())  errors.push('• Email is required.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) errors.push('• Please enter a valid email address.');
    if (!msgEl.value.trim())    errors.push('• Message is required.');
    else if (msgEl.value.trim().length < 10) errors.push('• Message should be at least 10 characters.');
    if (errors.length) { alert('Please fix the following:\n\n' + errors.join('\n')); success?.setAttribute('hidden', ''); return; }
    const submissions = LS.get('hs.contact', []);
    submissions.unshift({ name: nameEl.value.trim(), email: emailEl.value.trim(), message: msgEl.value.trim(), ts: Date.now() });
    LS.set('hs.contact', submissions);
    success?.removeAttribute('hidden');
    form.reset();
    setTimeout(() => success?.setAttribute('hidden', ''), 5000);
  });
}

// ── Chatbot ───────────────────────────────────────────────────────────────────

function initChatbot() {
  const fab   = document.getElementById('chatFab');
  const panel = document.getElementById('chatPanel');
  const close = document.getElementById('chatClose');
  const form  = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  const body  = document.getElementById('chatBody');
  if (!fab || !panel) return;

  const history = LS.get('hs.chat', []);
  if (history.length === 0) {
    history.push({ from: 'bot', text: "Hi! I'm your HealthSync Assistant. Ask me about study tips, wellness, or anything on this site." });
    LS.set('hs.chat', history);
  }
  renderChat();

  fab.addEventListener('click', () => {
    if (panel.hasAttribute('hidden')) { panel.removeAttribute('hidden'); setTimeout(() => input?.focus(), 200); }
    else { panel.setAttribute('hidden', ''); }
  });
  close?.addEventListener('click', () => panel.setAttribute('hidden', ''));

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    pushMessage('user', text);
    input.value = '';
    setTimeout(() => pushMessage('bot', botReply(text)), 500);
  });

  function pushMessage(from, text) {
    const h = LS.get('hs.chat', []);
    h.push({ from, text, ts: Date.now() });
    LS.set('hs.chat', h);
    renderChat();
  }

  function renderChat() {
    const h = LS.get('hs.chat', []);
    if (body) body.innerHTML = h.map(m => `<div class="msg ${m.from}">${escapeHtml(m.text)}</div>`).join('');
    if (body) body.scrollTop = body.scrollHeight;
  }
}

function botReply(input) {
  const t = input.toLowerCase();
  if (/hi|hello|hey|namaste/.test(t))                          return "Hello! 👋 How can I help you today — studies or wellness?";
  if (/stress|anxiety|anxious|panic|overwhelm/.test(t))        return "Try the 4-7-8 breath: inhale 4s, hold 7s, exhale 8s. Repeat 4 times. Want a longer wellness routine?";
  if (/sleep|insomnia|tired/.test(t))                          return "Aim for the same wake time daily, dim screens an hour before bed, and try a 10-minute body scan. Check our 'Sleep Like a Student Again' resource.";
  if (/study|focus|concentrate|exam|prep|preparation/.test(t)) return "Try a 25/5 Pomodoro and start with the hardest topic. Our Study Planner can build a weekly schedule for you.";
  if (/note|notes/.test(t))                                    return "You can save notes by subject right on the Resources page — they stay on your device.";
  if (/plan|pricing|price|cost|subscription/.test(t))          return "We have Free, Student Pro (₹299/mo), and Premium (₹599/mo). Student Pro is our most popular pick.";
  if (/mood/.test(t))                                          return "Tracking your mood daily helps you spot patterns. Try the Mood Tracker feature on the Home page.";
  if (/affirm/.test(t))                                        return 'Today\'s affirmation: "You are doing better than you think. Small steps still count." 🌱';
  if (/sign.?in|sign.?up|log.?in|register|account/.test(t))   return "You can create a free account by clicking 'Sign Up' in the top navigation, or sign in if you already have one.";
  if (/help|what can you do|features/.test(t))                 return "I can help with study tips, stress, sleep, planning, and explaining HealthSync features. What would you like to explore?";
  if (/thank/.test(t))                                         return "You're welcome! 💜";
  if (/bye|goodbye/.test(t))                                   return "Take care of yourself. I'm here whenever you need me.";
  return "I'm a simple assistant — try asking about studying, stress, sleep, mood, notes, or pricing.";
}

function setError(fieldId, message) {
  const el = document.querySelector(`.err[data-for="${fieldId}"]`);
  if (el) el.textContent = message;
}
