import type {
  ConceptExplanation,
  DepthLevel,
  FollowUpItem,
  HistoryEntry,
  QuizQuestion,
} from '../shared/types.ts';

export interface DepthOption {
  id: DepthLevel;
  label: string;
  subtitle: string;
  guidance: string;
}

export const DEPTH_OPTIONS: DepthOption[] = [
  {
    id: 'eli5',
    label: 'ELI5',
    subtitle: 'Plain Analogy',
    guidance:
      'Use everyday language, concrete visual metaphors, and zero unexplained jargon. Keep math intuitive and accessible.',
  },
  {
    id: 'undergrad',
    label: 'Undergrad',
    subtitle: 'Intuition + Math',
    guidance:
      'Bridge core intuition with foundational formalisms, key equations or complexity bounds, and precise technical vocabulary.',
  },
  {
    id: 'practitioner',
    label: 'Practitioner',
    subtitle: 'Architecture + Trade-offs',
    guidance:
      'Focus on production architecture, system boundaries, failure modes, edge cases, scaling bottlenecks, and engineering trade-offs.',
  },
];

export const AUDIENCE_PRESETS: string[] = [
  'General',
  'Software Engineer',
  'Product Manager',
  'Student',
];

export const SAMPLE_TOPICS: Array<{
  topic: string;
  tagline: string;
  defaultDepth: DepthLevel;
}> = [
  {
    topic: 'Transformers in AI',
    tagline: 'Self-attention, parallel token processing, and context flow',
    defaultDepth: 'undergrad',
  },
  {
    topic: 'Backpropagation',
    tagline: 'How neural networks assign credit and update weights',
    defaultDepth: 'undergrad',
  },
  {
    topic: 'Zero-Knowledge Proofs',
    tagline: 'Proving knowledge of a secret without revealing it',
    defaultDepth: 'eli5',
  },
  {
    topic: 'CAP Theorem',
    tagline: 'Consistency, availability, and partition trade-offs at scale',
    defaultDepth: 'practitioner',
  },
  {
    topic: 'Vector Databases',
    tagline: 'Approximate nearest neighbors and semantic similarity search',
    defaultDepth: 'practitioner',
  },
  {
    topic: 'CRDTs',
    tagline: 'Conflict-free state convergence across distributed replicas',
    defaultDepth: 'undergrad',
  },
];

export const FOLLOW_UP_SUGGESTIONS: string[] = [
  'Give me a concrete example',
  'Compare with a related concept',
  'Explain the math slowly',
  'Show a common failure mode',
];

export function getDepthLabel(depth: DepthLevel): string {
  const match = DEPTH_OPTIONS.find((opt) => opt.id === depth);
  return match ? `${match.label} (${match.subtitle})` : depth;
}

export function getDepthShortLabel(depth: DepthLevel): string {
  const match = DEPTH_OPTIONS.find((opt) => opt.id === depth);
  return match ? match.label : depth;
}

export function validateExplainInput(
  topic: string,
  audience?: string,
): {
  valid: boolean;
  error?: string;
  normalizedTopic: string;
  normalizedAudience: string;
} {
  const normalizedTopic = topic.trim().replace(/\s+/g, ' ');
  const normalizedAudience = (audience ?? '').trim().replace(/\s+/g, ' ') || 'General';

  if (!normalizedTopic) {
    return {
      valid: false,
      error: 'Enter a concept or topic to explain.',
      normalizedTopic: '',
      normalizedAudience,
    };
  }

  if (normalizedTopic.length < 2) {
    return {
      valid: false,
      error: 'Topic must be at least 2 characters long.',
      normalizedTopic,
      normalizedAudience,
    };
  }

  if (normalizedTopic.length > 180) {
    return {
      valid: false,
      error: 'Topic is too long. Keep it under 180 characters.',
      normalizedTopic,
      normalizedAudience,
    };
  }

  return {
    valid: true,
    normalizedTopic,
    normalizedAudience: normalizedAudience.slice(0, 80),
  };
}

export function evaluateQuizAnswer(
  question: QuizQuestion,
  selectedIndex: number,
): { isCorrect: boolean; explanation: string } {
  const isCorrect = selectedIndex === question.correctIndex;
  return {
    isCorrect,
    explanation: question.explanation,
  };
}

export function calculateQuizScore(
  questions: QuizQuestion[],
  selections: Record<string, number>,
): { answered: number; correct: number; total: number } {
  let answered = 0;
  let correct = 0;

  for (const q of questions) {
    const picked = selections[q.id];
    if (typeof picked === 'number' && picked >= 0 && picked < q.options.length) {
      answered += 1;
      if (picked === q.correctIndex) {
        correct += 1;
      }
    }
  }

  return {
    answered,
    correct,
    total: questions.length,
  };
}

export function formatExplanationAsMarkdown(
  explanation: ConceptExplanation,
  followUps: FollowUpItem[] = [],
): string {
  const lines: string[] = [];

  lines.push(`# ${explanation.canonicalTitle}`);
  lines.push(
    `**Depth:** ${getDepthLabel(explanation.depth)} · **Audience:** ${explanation.audience}`,
  );
  lines.push('');

  lines.push('## TL;DR');
  lines.push(explanation.tldr);
  lines.push('');

  lines.push(`## Real-World Analogy: ${explanation.analogy.title}`);
  lines.push(explanation.analogy.narrative);
  lines.push('');
  lines.push(`*Why this works:* ${explanation.analogy.mapping}`);
  lines.push('');

  lines.push('## How It Works Step-by-Step');
  for (const step of explanation.steps) {
    lines.push(`${step.stepNumber}. **${step.title}** — ${step.detail}`);
    if (step.notation) {
      lines.push(`   \`${step.notation}\``);
    }
  }
  lines.push('');

  lines.push('## Key Terms & Glossary');
  for (const item of explanation.glossary) {
    lines.push(`- **${item.term}:** ${item.definition}`);
  }
  lines.push('');

  lines.push('## Common Misconceptions & Pitfalls');
  for (const item of explanation.misconceptions) {
    lines.push(`- **Misconception:** ${item.myth}`);
    lines.push(`  **Reality:** ${item.reality}`);
  }
  lines.push('');

  lines.push('## Check Your Understanding');
  explanation.quiz.forEach((q, idx) => {
    lines.push(`### Q${idx + 1}. ${q.question}`);
    q.options.forEach((opt, optIdx) => {
      const letter = String.fromCharCode(65 + optIdx);
      const marker = optIdx === q.correctIndex ? ' (Correct)' : '';
      lines.push(`- **${letter}.** ${opt}${marker}`);
    });
    lines.push(`*Explanation:* ${q.explanation}`);
    lines.push('');
  });

  if (followUps.length > 0) {
    lines.push('## Follow-Up Notes');
    for (const fu of followUps) {
      const scope = fu.focusedSection ? ` *(Section: ${fu.focusedSection})*` : '';
      lines.push(`### Q: ${fu.question}${scope}`);
      lines.push(fu.answer);
      if (fu.keyTakeaway) {
        lines.push(`**Key takeaway:** ${fu.keyTakeaway}`);
      }
      if (fu.concreteExample) {
        lines.push(`**Concrete example:** ${fu.concreteExample}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}

export function upsertHistoryEntry(
  history: HistoryEntry[],
  entry: HistoryEntry,
  maxItems = 20,
): HistoryEntry[] {
  const key = (e: HistoryEntry) =>
    `${e.explanation.topic.trim().toLowerCase()}::${e.explanation.depth}::${e.explanation.audience.trim().toLowerCase()}`;

  const incomingKey = key(entry);
  const filtered = history.filter((item) => item.id !== entry.id && key(item) !== incomingKey);
  return [entry, ...filtered].slice(0, maxItems);
}
