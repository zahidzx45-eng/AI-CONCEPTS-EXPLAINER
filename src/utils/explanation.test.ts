import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuizScore,
  evaluateQuizAnswer,
  formatExplanationAsMarkdown,
  upsertHistoryEntry,
  validateExplainInput,
} from './explanation.ts';
import type { ConceptExplanation, HistoryEntry, QuizQuestion } from '../shared/types.ts';

const sampleExplanation: ConceptExplanation = {
  topic: 'CAP Theorem',
  canonicalTitle: 'CAP Theorem in Distributed Systems',
  depth: 'practitioner',
  audience: 'Software Engineer',
  tldr: 'During a network partition, a distributed data store must choose between serving consistent reads or remaining available for every request.',
  analogy: {
    title: 'Two Branch Offices with a Broken Phone Line',
    narrative:
      'Imagine two bank branches that normally sync ledgers over the phone. When the phone line snaps, each branch must either pause withdrawals or risk letting someone spend the same balance twice.',
    mapping:
      'The phone line is the network, pausing is choosing Consistency (CP), and continuing independently is choosing Availability (AP).',
  },
  steps: [
    {
      stepNumber: 1,
      title: 'Normal Operation',
      detail: 'Nodes replicate writes synchronously or asynchronously while network links are healthy.',
      notation: 'P = false => C and A achievable',
    },
    {
      stepNumber: 2,
      title: 'Network Partition Occurs',
      detail: 'Messages between node groups drop or time out due to link failure.',
      notation: 'P = true => choose C or A',
    },
  ],
  glossary: [
    {
      term: 'Linearizability',
      definition: 'Every read returns the value of the most recent completed write.',
    },
  ],
  misconceptions: [
    {
      myth: 'You can pick any two of C, A, and P at all times.',
      reality: 'Partitions happen in real networks; the real choice is between C and A when a partition occurs.',
    },
  ],
  quiz: [
    {
      id: 'q1',
      question: 'When a network partition occurs in a CP system, what happens?',
      options: [
        'Stale reads are always served',
        'Some nodes reject requests to preserve consistency',
        'Latency drops to zero',
        'Partitions are automatically prevented',
      ],
      correctIndex: 1,
      explanation: 'CP systems refuse or fail requests on the minority side rather than risk divergent state.',
    },
    {
      id: 'q2',
      question: 'Which property cannot be opted out of in real distributed networks?',
      options: ['Partition tolerance', 'Consistency', 'Availability', 'Zero latency'],
      correctIndex: 0,
      explanation: 'Network links can always drop packets, so distributed systems must tolerate partitions.',
    },
  ],
  relatedConcepts: ['PACELC Theorem', 'Eventual Consistency'],
  generatedAt: '2026-12-10T15:00:00.000Z',
};

test('validateExplainInput trims whitespace and rejects empty or oversized topics', () => {
  assert.equal(validateExplainInput('   ').valid, false);
  assert.equal(validateExplainInput('A').valid, false);
  assert.equal(validateExplainInput('a'.repeat(181)).valid, false);

  const ok = validateExplainInput('  CAP   Theorem  ', '  Backend   Engineer ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedTopic, 'CAP Theorem');
  assert.equal(ok.normalizedAudience, 'Backend Engineer');

  const defaultAudience = validateExplainInput('Backpropagation');
  assert.equal(defaultAudience.valid, true);
  assert.equal(defaultAudience.normalizedAudience, 'General');
});

test('evaluateQuizAnswer and calculateQuizScore compute feedback and totals accurately', () => {
  const q1: QuizQuestion = sampleExplanation.quiz[0];
  assert.equal(evaluateQuizAnswer(q1, 1).isCorrect, true);
  assert.equal(evaluateQuizAnswer(q1, 0).isCorrect, false);

  const partial = calculateQuizScore(sampleExplanation.quiz, { q1: 1 });
  assert.deepEqual(partial, { answered: 1, correct: 1, total: 2 });

  const full = calculateQuizScore(sampleExplanation.quiz, { q1: 1, q2: 2 });
  assert.deepEqual(full, { answered: 2, correct: 1, total: 2 });
});

test('formatExplanationAsMarkdown includes all structured sections and follow-ups', () => {
  const md = formatExplanationAsMarkdown(sampleExplanation, [
    {
      id: 'fu-1',
      question: 'Compare with PACELC',
      focusedSection: 'TL;DR',
      answer: 'PACELC extends CAP by modeling latency vs consistency even without partitions.',
      keyTakeaway: 'Most systems pay a latency-consistency trade-off every day, not just during outages.',
      createdAt: '2026-12-10T15:05:00.000Z',
    },
  ]);

  assert.match(md, /^# CAP Theorem in Distributed Systems/);
  assert.match(md, /## TL;DR/);
  assert.match(md, /## Real-World Analogy: Two Branch Offices/);
  assert.match(md, /## How It Works Step-by-Step/);
  assert.match(md, /## Key Terms & Glossary/);
  assert.match(md, /## Common Misconceptions & Pitfalls/);
  assert.match(md, /## Check Your Understanding/);
  assert.match(md, /## Follow-Up Notes/);
  assert.match(md, /Compare with PACELC/);
});

test('upsertHistoryEntry deduplicates by topic+depth+audience and caps list size', () => {
  const entry1: HistoryEntry = {
    id: '1',
    explanation: sampleExplanation,
    followUps: [],
    updatedAt: '2026-12-10T15:00:00.000Z',
  };
  const entry2: HistoryEntry = {
    id: '2',
    explanation: { ...sampleExplanation, topic: 'Backpropagation', canonicalTitle: 'Backpropagation' },
    followUps: [],
    updatedAt: '2026-12-10T15:01:00.000Z',
  };
  const entry1Updated: HistoryEntry = {
    id: '3',
    explanation: { ...sampleExplanation, topic: 'cap theorem' },
    followUps: [],
    updatedAt: '2026-12-10T15:02:00.000Z',
  };

  let list = upsertHistoryEntry([], entry1, 2);
  list = upsertHistoryEntry(list, entry2, 2);
  assert.equal(list.length, 2);
  assert.equal(list[0].id, '2');

  list = upsertHistoryEntry(list, entry1Updated, 2);
  assert.equal(list.length, 2);
  assert.equal(list[0].id, '3');
  assert.equal(list[1].id, '2');
});
