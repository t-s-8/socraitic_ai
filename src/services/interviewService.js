/**
 * Socratic Interview Service with topic categorization & Firestore bridge
 */
import { getInterviewById as getDbInterviewById } from './dbService';

export const CATEGORY_QUESTIONS = {
  'Web Development': [
    {
      id: 'web-1',
      text: 'What is the primary difference between state and props in React, and how does component re-rendering behave when either changes?',
      topic: 'Web Development',
      difficulty: 'medium',
      hints: [
        'Consider who owns and controls the data in each case (internal vs passed down).',
        'Think about mutability: can a child component modify props received from a parent?',
        'How does React schedule re-renders when `setState` is called vs when parent props change?'
      ]
    },
    {
      id: 'web-2',
      text: 'Explain how the browser event loop coordinates Microtasks (Promises) and Macrotasks (setTimeout, requestAnimationFrame) during the render pipeline.',
      topic: 'Web Development',
      difficulty: 'hard',
      hints: [
        'Which task queue has higher priority upon current stack completion?',
        'When does layout and paint occur relative to Microtask drainage?'
      ]
    }
  ],
  'AI & ML': [
    {
      id: 'aiml-1',
      text: 'Explain the core mechanism of the Self-Attention layer in Transformer architectures, and how Scaled Dot-Product Attention computes token relationships.',
      topic: 'AI & ML',
      difficulty: 'hard',
      hints: [
        'Recall the three vectors: Query (Q), Key (K), and Value (V).',
        'Why do we divide the dot product Q * K^T by sqrt(d_k)?',
        'What role does the softmax function play in attention weighting?'
      ]
    },
    {
      id: 'aiml-2',
      text: 'What is the vanishing/exploding gradient problem in deep neural networks, and how do residual skip connections (ResNets) mitigate it?',
      topic: 'AI & ML',
      difficulty: 'medium',
      hints: [
        'Think about backpropagation via the chain rule through repeated matrix multiplications.',
        'How does F(x) + x alter the derivative during gradient propagation?'
      ]
    }
  ],
  'DSA': [
    {
      id: 'dsa-1',
      text: 'How would you design an LRU (Least Recently Used) Cache with O(1) time complexity for both get() and put() operations?',
      topic: 'DSA',
      difficulty: 'medium',
      hints: [
        'Which data structure allows O(1) key lookups?',
        'Which data structure allows O(1) removals and re-ordering from the head/tail?',
        'How do you combine a Doubly Linked List with a Hash Map?'
      ]
    },
    {
      id: 'dsa-2',
      text: 'Explain Dijkstra algorithm for shortest path finding. When does it fail, and how does the A* search heuristic optimize it?',
      topic: 'DSA',
      difficulty: 'hard',
      hints: [
        'What data structure is used to greedily select the next minimum cost node?',
        'Why do negative edge weights cause Dijkstra to produce incorrect paths?'
      ]
    }
  ],
  'Data Science': [
    {
      id: 'ds-1',
      text: 'What is the bias-variance tradeoff in supervised learning, and how do regularization techniques (L1 Lasso vs L2 Ridge) manage model complexity?',
      topic: 'Data Science',
      difficulty: 'medium',
      hints: [
        'Define underfitting vs overfitting in terms of bias and variance.',
        'How does L1 penalty drive coefficients to exact zero compared to L2 squaring?'
      ]
    },
    {
      id: 'ds-2',
      text: 'Explain the difference between ROC-AUC and Precision-Recall AUC. In what scenario is PR-AUC strictly preferred?',
      topic: 'Data Science',
      difficulty: 'medium',
      hints: [
        'Consider severe class imbalance (e.g., fraud detection with 99.9% negative class).',
        'How does True Negative rate in ROC mask false alarms?'
      ]
    }
  ],
  'C': [
    {
      id: 'c-1',
      text: 'Explain memory management in C: what are the differences between stack allocation and heap allocation via malloc/free, and what causes undefined behavior and memory leaks?',
      topic: 'C',
      difficulty: 'medium',
      hints: [
        'Consider scope lifetime and compile-time fixed sizes vs runtime dynamic sizing.',
        'What happens when a pointer is freed twice (double free) or accessed after free (dangling pointer)?'
      ]
    },
    {
      id: 'c-2',
      text: 'How does pointer arithmetic work with respect to data type sizing in C, and what is the difference between void* and typed pointers?',
      topic: 'C',
      difficulty: 'hard',
      hints: [
        'When you increment `int *p` by 1, how many bytes does the address increment?',
        'Why can you not dereference or perform arithmetic directly on `void *` without casting?'
      ]
    }
  ],
  'C++': [
    {
      id: 'cpp-1',
      text: 'Explain the RAII (Resource Acquisition Is Initialization) idiom in C++ and how smart pointers (std::unique_ptr, std::shared_ptr, std::weak_ptr) prevent leaks.',
      topic: 'C++',
      difficulty: 'medium',
      hints: [
        'How do class destructors guarantee deterministic cleanup upon stack unwinding?',
        'How does `std::weak_ptr` break circular reference memory cycles in `std::shared_ptr`?'
      ]
    },
    {
      id: 'cpp-2',
      text: 'What are Move Semantics and rvalue references (T&&) in modern C++11+, and how does std::move avoid expensive deep copies?',
      topic: 'C++',
      difficulty: 'hard',
      hints: [
        'Distinguish lvalues (named persistent objects) from rvalues (temporary expressions).',
        'How does a move constructor transfer resource ownership of heap buffers?'
      ]
    }
  ],
  'Java': [
    {
      id: 'java-1',
      text: 'How does the Java Virtual Machine (JVM) Garbage Collector work, and what are the roles of the Young (Eden/Survivor) and Old (Tenured) generations?',
      topic: 'Java',
      difficulty: 'medium',
      hints: [
        'What is the Weak Generational Hypothesis?',
        'Distinguish Minor GC vs Major/Full GC Stop-The-World pauses.'
      ]
    },
    {
      id: 'java-2',
      text: 'Explain the Java Memory Model with respect to the `volatile` keyword, `synchronized` blocks, and atomic variables (`java.util.concurrent.atomic`).',
      topic: 'Java',
      difficulty: 'hard',
      hints: [
        'How does `volatile` guarantee visibility and prevent CPU instruction reordering without acquiring a lock?',
        'What CPU hardware primitives (like Compare-And-Swap) power AtomicInteger?'
      ]
    }
  ],
  'Python': [
    {
      id: 'py-1',
      text: 'Explain Python Global Interpreter Lock (GIL). How does it affect CPU-bound multi-threading vs I/O-bound operations, and how does multiprocessing bypass it?',
      topic: 'Python',
      difficulty: 'medium',
      hints: [
        'Why does CPython require the GIL for reference counting memory management?',
        'Why does `asyncio` or `threading` work well for network requests but not heavy mathematical computations?'
      ]
    },
    {
      id: 'py-2',
      text: 'How do Python Generators and the `yield` keyword manage lazy evaluation and memory efficiency with the iterator protocol?',
      topic: 'Python',
      difficulty: 'medium',
      hints: [
        'Contrast returning a full list vs generating items on-demand using `__next__()`.',
        'How does generator state suspension preserve local variables across yield calls?'
      ]
    }
  ]
};

// Default fallback list
export const MOCK_QUESTIONS = [
  ...CATEGORY_QUESTIONS['Web Development'],
  ...CATEGORY_QUESTIONS['DSA'],
  ...CATEGORY_QUESTIONS['Python']
];

/**
 * Fetch interview questions, optionally filtered by selected category
 * @param {string} [category]
 */
export async function getQuestions(category) {
  await new Promise((resolve) => setTimeout(resolve, 150));
  if (category && CATEGORY_QUESTIONS[category]) {
    return CATEGORY_QUESTIONS[category];
  }
  return MOCK_QUESTIONS;
}

/**
 * Fetch report by ID from DB or fallback mock
 * @param {string} reportId 
 */
export async function getReportById(reportId) {
  try {
    const dbRecord = await getDbInterviewById(reportId);
    if (dbRecord) {
      return dbRecord;
    }
  } catch (err) {
    console.warn('Error reading from db in getReportById:', err);
  }

  return {
    id: reportId,
    candidateName: 'Candidate',
    role: 'Software Developer - Socratic Screen',
    timestamp: new Date().toISOString(),
    totalScore: 88,
    questionsAnswered: 2,
    summary: `Session report generated for ID #${reportId}. Strong analytical problem solving and Socratic question engagement throughout the session.`,
    strengths: ['Analytical clarity', 'Structured answer composition', 'Rapid iteration'],
    areasForGrowth: ['Provide code snippets in responses when possible'],
    detailedFeedback: MOCK_QUESTIONS.slice(0, 2).map((q, idx) => ({
      questionId: q.id,
      questionText: q.text,
      userAnswer: 'Candidate provided a structured explanation addressing core constraints.',
      feedback: 'Solid foundational knowledge demonstrated.',
      score: 85 + idx * 5
    }))
  };
}

export async function submitInterview() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const newReportId = 'rep-' + Math.floor(1000 + Math.random() * 9000);
  return {
    reportId: newReportId,
    success: true
  };
}
