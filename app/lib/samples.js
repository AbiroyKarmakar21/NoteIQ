export const SAMPLE_NOTES = [
  {
    id: "biology",
    label: "Cell Biology",
    text: `Mitochondria are double-membrane organelles known as the powerhouse of the cell because they generate most of the cell's supply of ATP through oxidative phosphorylation. Their inner membrane folds into structures called cristae, which greatly increase surface area for the electron transport chain. Mitochondria also possess their own circular DNA (mtDNA) and 70S ribosomes, supporting the endosymbiotic theory that they evolved from ancient aerobic prokaryotes engulfed by ancestral eukaryotes.

In contrast, chloroplasts found in plant cells and algae perform photosynthesis. They contain chlorophyll pigments inside flattened membranous sacs called thylakoids, stacked into grana. Light-dependent reactions occur in the thylakoid membranes and produce ATP and NADPH, while the light-independent Calvin cycle takes place in the surrounding stroma to fix carbon dioxide into glucose.`,
  },
  {
    id: "history",
    label: "Industrial Rev.",
    text: `The First Industrial Revolution began in Great Britain in the mid-18th century (roughly 1760–1840). Key drivers included abundant coal and iron ore deposits, a well-developed banking system, patent protections, and rising agricultural productivity from the Agricultural Revolution, which freed labor for urban factories. Early breakthroughs centered on the textile industry, including James Hargreaves's Spinning Jenny (1764) and Richard Arkwright's water frame.

James Watt's improved steam engine (patented 1769, with a separate condenser) unlocked industrial power away from fast-moving rivers, accelerating coal mining, iron smelting, and steam-powered locomotives such as George Stephenson's Rocket. While manufacturing output surged and cities expanded rapidly, factory workers often endured long shifts, unsafe conditions, and child labor—prompting early labor unions and reform legislation such as the Factory Acts.`,
  },
  {
    id: "js",
    label: "JS Essentials",
    text: `In JavaScript, closures occur when a function retains access to variables from its outer lexical scope even after that outer function has finished executing. Closures are commonly used for data privacy, factory functions, and preserving state in callbacks or event handlers.

JavaScript executes code on a single main thread using an event loop. Synchronous code runs on the call stack first. Asynchronous callbacks are placed into task queues: the microtask queue (Promises, queueMicrotask, MutationObserver) is completely drained after the current synchronous execution and before the next macrotask (setTimeout, setInterval, I/O events). Variable declarations differ in scope and hoisting: var is function-scoped and hoisted initialized to undefined, whereas let and const are block-scoped and remain in the temporal dead zone (TDZ) until evaluated.`,
  },
];

export const SAMPLE_QUIZZES = [
  {
    id: "demo-biology",
    title: "Cell Biology: Bioenergetics",
    level: "medium",
    description: "Mitochondria, chloroplasts, ATP synthesis, and endosymbiosis.",
    questions: [
      {
        question: "What is the main function of the folded cristae on the inner mitochondrial membrane?",
        options: [
          "Increase surface area for the electron transport chain",
          "Store excess glucose molecules as starch",
          "Synthesize chlorophyll pigments for light absorption",
          "Digest worn-out cellular organelles using enzymes",
        ],
        answer: 0,
        topic: "Mitochondria",
        hint: "Think about why folding a membrane helps chemical reactions that sit on its surface.",
        explanation:
          "Cristae are inward folds of the inner mitochondrial membrane that expand the surface area available for electron transport chain proteins and ATP synthase.",
      },
      {
        question: "Which observation strongly supports the endosymbiotic theory for mitochondria?",
        options: [
          "They are surrounded by a single lipid layer",
          "They contain circular DNA and 70S ribosomes",
          "They are only present in plant and algal cells",
          "They receive proteins directly from the Golgi apparatus",
        ],
        answer: 1,
        topic: "Endosymbiosis",
        hint: "Compare mitochondrial internal features to modern bacteria.",
        explanation:
          "Circular DNA (mtDNA) and 70S ribosomes closely resemble bacterial machinery, suggesting mitochondria evolved from ancestral aerobic prokaryotes.",
      },
      {
        question: "The Calvin cycle takes place inside the thylakoid membranes of chloroplasts.",
        options: ["True", "False"],
        answer: 1,
        topic: "Chloroplasts",
        hint: "Distinguish between the light-dependent stage and carbon fixation.",
        explanation:
          "False. Light-dependent reactions happen in the thylakoid membranes, whereas the light-independent Calvin cycle occurs in the surrounding fluid stroma.",
      },
      {
        question: "Which two energy-carrying molecules are produced by the light-dependent reactions of photosynthesis?",
        options: [
          "FADH2 and ethanol",
          "Glucose and carbon dioxide",
          "ATP and NADPH",
          "ADP and oxygen gas only",
        ],
        answer: 2,
        topic: "Chloroplasts",
        hint: "These molecules fuel carbon fixation during the Calvin cycle.",
        explanation:
          "Light-dependent reactions convert light energy into chemical energy stored as ATP and NADPH, which then power the Calvin cycle in the stroma.",
      },
      {
        question: "Stacks of flattened membranous thylakoid sacs inside a chloroplast are called:",
        options: ["Cristae", "Grana", "Stroma", "Cisternae"],
        answer: 1,
        topic: "Chloroplasts",
        hint: "It sounds similar to 'grain' or 'granule' in plural.",
        explanation:
          "Thylakoids are organized into coin-like stacks called grana (singular: granum) inside the chloroplast stroma.",
      },
      {
        question: "Mitochondria generate most of the cell's ATP through oxidative phosphorylation.",
        options: ["True", "False"],
        answer: 0,
        topic: "Mitochondria",
        hint: "Consider the final major aerobic stage of cellular respiration.",
        explanation:
          "True. Oxidative phosphorylation across the inner mitochondrial membrane produces the majority of cellular ATP.",
      },
    ],
  },
  {
    id: "demo-history",
    title: "The First Industrial Revolution",
    level: "medium",
    description: "Britain, textiles, steam power, and early labor reforms.",
    questions: [
      {
        question: "Which innovation allowed James Watt's steam engine to dramatically improve fuel efficiency?",
        options: [
          "A separate condenser",
          "A wooden water wheel",
          "A hand-cranked spinning spindle",
          "An electric battery cell",
        ],
        answer: 0,
        topic: "Steam Power",
        hint: "It kept the main cylinder hot instead of cooling it on every stroke.",
        explanation:
          "Watt's separate condenser (patented 1769) prevented repeated cooling and reheating of the main cylinder, slashing coal consumption.",
      },
      {
        question: "Which industry saw the earliest major wave of mechanization in 18th-century Britain?",
        options: ["Aerospace", "Textiles", "Telecommunications", "Petrochemicals"],
        answer: 1,
        topic: "Industrialization",
        hint: "Think of the Spinning Jenny and water frame.",
        explanation:
          "Early breakthroughs like James Hargreaves's Spinning Jenny (1764) and Richard Arkwright's water frame transformed textile production first.",
      },
      {
        question: "The Agricultural Revolution reduced the workforce available for urban factories.",
        options: ["True", "False"],
        answer: 1,
        topic: "Economic Drivers",
        hint: "More efficient farming meant fewer people were needed to grow food.",
        explanation:
          "False. Rising agricultural productivity meant fewer rural workers were required, freeing labor to migrate to growing factory towns.",
      },
      {
        question: "What was a major geographic advantage of improved steam engines over earlier water frames?",
        options: [
          "They could only operate on steep coastlines",
          "They ended reliance on fast-moving rivers",
          "They eliminated the need for coal entirely",
          "They worked solely during winter months",
        ],
        answer: 1,
        topic: "Steam Power",
        hint: "Think about where factories could now be built.",
        explanation:
          "Steam engines freed factories from riverbanks, letting industry cluster near coal deposits, cities, and transport networks.",
      },
      {
        question: "Which parliamentary measures emerged to address unsafe factory shifts and child labor?",
        options: ["The Navigation Acts", "The Factory Acts", "The Magna Carta", "The Corn Laws"],
        answer: 1,
        topic: "Social Impact",
        hint: "The legislation is named directly after the workplaces it regulated.",
        explanation:
          "The Factory Acts introduced gradually stricter regulations on working hours, safety, and child labor in response to industrial working conditions.",
      },
    ],
  },
  {
    id: "demo-js",
    title: "JavaScript Core Concepts",
    level: "hard",
    description: "Closures, the event loop, microtasks, and scoping rules.",
    questions: [
      {
        question: "Which queue is drained completely before the event loop moves on to the next macrotask?",
        options: [
          "The render queue",
          "The microtask queue",
          "The network socket queue",
          "The prototype chain queue",
        ],
        answer: 1,
        topic: "Event Loop",
        hint: "Promise callbacks live here and execute right after the call stack clears.",
        explanation:
          "Microtasks (Promises, queueMicrotask, MutationObserver) run right after synchronous code finishes and are completely drained before the next macrotask such as setTimeout.",
      },
      {
        question: "What defines a closure in JavaScript?",
        options: [
          "A syntax error caused by a missing closing brace",
          "A function that retains access to variables from its outer lexical scope",
          "A class method that automatically deletes global variables",
          "A loop that runs strictly once before terminating",
        ],
        answer: 1,
        topic: "Closures",
        hint: "Think about how a factory function remembers its initial parameter.",
        explanation:
          "A closure lets an inner function keep referencing variables from its outer lexical environment even after the outer function has returned.",
      },
      {
        question: "Variables declared with let and const are accessible with value undefined before their declaration line runs.",
        options: ["True", "False"],
        answer: 1,
        topic: "Scoping & Hoisting",
        hint: "Remember the Temporal Dead Zone (TDZ).",
        explanation:
          "False. Only var is initialized to undefined on hoisting; let and const stay in the temporal dead zone and throw a ReferenceError if accessed early.",
      },
      {
        question: "Which of the following schedules a callback as a macrotask rather than a microtask?",
        options: ["Promise.resolve().then()", "queueMicrotask()", "setTimeout()", "async/await continuation"],
        answer: 2,
        topic: "Event Loop",
        hint: "Timers run on a separate task turn after microtasks finish.",
        explanation:
          "setTimeout queues a macrotask, whereas Promise reactions, await continuations, and queueMicrotask use the microtask queue.",
      },
      {
        question: "Which statement accurately contrasts var with let and const?",
        options: [
          "var is block-scoped while let is function-scoped",
          "var is function-scoped while let and const are block-scoped",
          "const allows reassignment as long as the type matches",
          "let cannot be declared inside an if block",
        ],
        answer: 1,
        topic: "Scoping & Hoisting",
        hint: "Think about whether a variable leaks outside an if-statement or for-loop.",
        explanation:
          "var ignores block boundaries and is scoped to its enclosing function, whereas let and const are confined to their enclosing { } block.",
      },
    ],
  },
];
