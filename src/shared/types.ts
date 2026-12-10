export type DepthLevel = 'eli5' | 'undergrad' | 'practitioner';

export interface ExplainRequest {
  topic: string;
  depth: DepthLevel;
  audience?: string;
}

export interface AnalogySection {
  title: string;
  narrative: string;
  mapping: string;
}

export interface StepItem {
  stepNumber: number;
  title: string;
  detail: string;
  notation?: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface MisconceptionItem {
  myth: string;
  reality: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ConceptExplanation {
  topic: string;
  canonicalTitle: string;
  depth: DepthLevel;
  audience: string;
  tldr: string;
  analogy: AnalogySection;
  steps: StepItem[];
  glossary: GlossaryTerm[];
  misconceptions: MisconceptionItem[];
  quiz: QuizQuestion[];
  relatedConcepts: string[];
  generatedAt: string;
}

export interface FollowUpRequest {
  explanation: ConceptExplanation;
  question: string;
  focusedSection?: string;
  history?: Array<{ question: string; answer: string }>;
}

export interface FollowUpResponse {
  answer: string;
  keyTakeaway: string;
  concreteExample?: string;
}

export interface FollowUpItem {
  id: string;
  question: string;
  focusedSection?: string;
  answer: string;
  keyTakeaway: string;
  concreteExample?: string;
  createdAt: string;
}

export interface HistoryEntry {
  id: string;
  explanation: ConceptExplanation;
  followUps: FollowUpItem[];
  updatedAt: string;
}
