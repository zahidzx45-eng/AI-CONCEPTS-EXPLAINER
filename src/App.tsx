import { AlertCircle, Menu, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ExplanationSkeleton } from './components/ExplanationSkeleton.tsx';
import { ExplanationView } from './components/ExplanationView.tsx';
import { FollowUpPanel } from './components/FollowUpPanel.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { TopicControls } from './components/TopicControls.tsx';
import type {
  ConceptExplanation,
  DepthLevel,
  FollowUpItem,
  FollowUpResponse,
  HistoryEntry,
} from './shared/types.ts';
import { upsertHistoryEntry, validateExplainInput } from './utils/explanation.ts';

const HISTORY_STORAGE_KEY = 'lucidnote.history.v1';
const THEME_STORAGE_KEY = 'lucidnote.theme.v1';

function loadStoredHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [topic, setTopic] = useState('');
  const [depth, setDepth] = useState<DepthLevel>('undergrad');
  const [audience, setAudience] = useState('Software Engineer');

  const [history, setHistory] = useState<HistoryEntry[]>(loadStoredHistory);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [currentExplanation, setCurrentExplanation] = useState<ConceptExplanation | null>(null);
  const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);

  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [focusedSection, setFocusedSection] = useState<string | null>(null);
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  const followUpInputRef = useRef<HTMLInputElement | null>(null);
  const explainRequestSeq = useRef(0);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  const runExplain = async (
    targetTopic: string,
    targetDepth: DepthLevel,
    targetAudience: string,
  ) => {
    const check = validateExplainInput(targetTopic, targetAudience);
    if (!check.valid) {
      setValidationError(check.error ?? 'Please enter a valid topic.');
      return;
    }

    setValidationError(null);
    setExplainError(null);
    setFollowUpError(null);
    setFocusedSection(null);
    setFollowUpQuestion('');
    setExplainLoading(true);

    const reqId = ++explainRequestSeq.current;

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: check.normalizedTopic,
          depth: targetDepth,
          audience: check.normalizedAudience,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (reqId !== explainRequestSeq.current) return;

      if (!response.ok) {
        throw new Error(
          typeof payload.error === 'string'
            ? payload.error
            : 'Unable to generate explanation right now.',
        );
      }

      const explanation = payload as ConceptExplanation;
      const entryId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const newEntry: HistoryEntry = {
        id: entryId,
        explanation,
        followUps: [],
        updatedAt: new Date().toISOString(),
      };

      setCurrentExplanation(explanation);
      setFollowUps([]);
      setActiveEntryId(entryId);
      setHistory((prev) => upsertHistoryEntry(prev, newEntry));
    } catch (error) {
      if (reqId !== explainRequestSeq.current) return;
      setExplainError(
        error instanceof Error ? error.message : 'Something went wrong. Please try again.',
      );
    } finally {
      if (reqId === explainRequestSeq.current) {
        setExplainLoading(false);
      }
    }
  };

  const handleSubmitExplain = () => {
    void runExplain(topic, depth, audience);
  };

  const handleQuickSelect = (sampleTopic: string, sampleDepth: DepthLevel) => {
    setTopic(sampleTopic);
    setDepth(sampleDepth);
    void runExplain(sampleTopic, sampleDepth, audience);
  };

  const handleExploreRelated = (relatedTopic: string) => {
    setTopic(relatedTopic);
    void runExplain(relatedTopic, depth, audience);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    setValidationError(null);
    setExplainError(null);
    setFollowUpError(null);
    setFocusedSection(null);
    setTopic(entry.explanation.topic);
    setDepth(entry.explanation.depth);
    setAudience(entry.explanation.audience);
    setCurrentExplanation(entry.explanation);
    setFollowUps(entry.followUps);
    setActiveEntryId(entry.id);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeEntryId === id) {
      setActiveEntryId(null);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    setActiveEntryId(null);
  };

  const handleNewTopic = () => {
    setTopic('');
    setCurrentExplanation(null);
    setFollowUps([]);
    setActiveEntryId(null);
    setValidationError(null);
    setExplainError(null);
    setFollowUpError(null);
    setFocusedSection(null);
    setFollowUpQuestion('');
  };

  const handleAskSection = (sectionTitle: string) => {
    setFocusedSection(sectionTitle);
    followUpInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => followUpInputRef.current?.focus(), 200);
  };

  const handleSubmitFollowUp = async (overrideQuestion?: string) => {
    if (!currentExplanation) return;
    const rawQuestion = (overrideQuestion ?? followUpQuestion).trim();
    if (rawQuestion.length < 2) {
      setFollowUpError('Please enter a follow-up question.');
      return;
    }

    setFollowUpError(null);
    setFollowUpLoading(true);

    try {
      const response = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          explanation: currentExplanation,
          question: rawQuestion,
          focusedSection: focusedSection ?? undefined,
          history: followUps.map((f) => ({ question: f.question, answer: f.answer })),
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          typeof payload.error === 'string'
            ? payload.error
            : 'Unable to answer follow-up question.',
        );
      }

      const data = payload as FollowUpResponse;
      const newFollowUp: FollowUpItem = {
        id: `fu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question: rawQuestion,
        focusedSection: focusedSection ?? undefined,
        answer: data.answer,
        keyTakeaway: data.keyTakeaway,
        concreteExample: data.concreteExample,
        createdAt: new Date().toISOString(),
      };

      const updatedFollowUps = [...followUps, newFollowUp];
      setFollowUps(updatedFollowUps);
      if (!overrideQuestion) {
        setFollowUpQuestion('');
      }

      if (activeEntryId) {
        setHistory((prev) =>
          prev.map((entry) =>
            entry.id === activeEntryId
              ? { ...entry, followUps: updatedFollowUps, updatedAt: new Date().toISOString() }
              : entry,
          ),
        );
      }
    } catch (error) {
      setFollowUpError(
        error instanceof Error ? error.message : 'Failed to answer follow-up question.',
      );
    } finally {
      setFollowUpLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        history={history}
        activeHistoryId={activeEntryId}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onNewTopic={handleNewTopic}
        onSelectHistory={handleSelectHistory}
        onDeleteHistory={handleDeleteHistory}
        onClearHistory={handleClearHistory}
        onSelectPreset={handleQuickSelect}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="lg:hidden font-display text-base font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
              LucidNote
            </span>
            {currentExplanation && (
              <span className="hidden sm:inline text-sm text-slate-500 dark:text-slate-400 truncate">
                Active concept: {currentExplanation.canonicalTitle}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="inline-flex items-center gap-2 min-h-9 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Light</span>
              </>
            )}
          </button>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-8">
          <TopicControls
            topic={topic}
            depth={depth}
            audience={audience}
            isLoading={explainLoading}
            validationError={validationError}
            hasExplanation={Boolean(currentExplanation)}
            onTopicChange={(val) => {
              setTopic(val);
              if (validationError) setValidationError(null);
            }}
            onDepthChange={setDepth}
            onAudienceChange={setAudience}
            onSubmit={handleSubmitExplain}
            onQuickSelect={handleQuickSelect}
          />

          {explainError && (
            <div
              role="alert"
              className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 text-rose-900 dark:text-rose-100">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <div className="text-sm font-semibold">Could not generate explanation</div>
                  <p className="text-sm opacity-90">{explainError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSubmitExplain}
                className="min-h-10 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                Try again
              </button>
            </div>
          )}

          {explainLoading ? (
            <ExplanationSkeleton />
          ) : currentExplanation ? (
            <div className="space-y-8">
              <ExplanationView
                key={`${currentExplanation.topic}-${currentExplanation.depth}-${currentExplanation.generatedAt}`}
                explanation={currentExplanation}
                followUps={followUps}
                onAskSection={handleAskSection}
                onExploreRelated={handleExploreRelated}
              />

              <FollowUpPanel
                conceptTitle={currentExplanation.canonicalTitle}
                question={followUpQuestion}
                focusedSection={focusedSection}
                followUps={followUps}
                isLoading={followUpLoading}
                error={followUpError}
                inputRef={followUpInputRef}
                onQuestionChange={(val) => {
                  setFollowUpQuestion(val);
                  if (followUpError) setFollowUpError(null);
                }}
                onClearSectionFocus={() => setFocusedSection(null)}
                onSubmitQuestion={handleSubmitFollowUp}
              />
            </div>
          ) : (
            <section
              aria-label="How LucidNote structures explanations"
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6"
            >
              <div className="max-w-2xl space-y-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                  Understand complex ideas without walls of text
                </h1>
                <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
                  Enter any topic above or choose a sample concept. Every explanation adapts to your depth level and audience, organized into six scannable cards.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    num: '01',
                    title: 'TL;DR',
                    desc: 'One or two crisp sentences capturing the core idea immediately.',
                  },
                  {
                    num: '02',
                    title: 'Real-World Analogy',
                    desc: 'An intuitive everyday mental model with explicit concept mapping.',
                  },
                  {
                    num: '03',
                    title: 'Step-by-Step',
                    desc: 'Ordered mechanism walkthrough with equations or invariants when useful.',
                  },
                  {
                    num: '04',
                    title: 'Key Terms',
                    desc: 'Plain-English definitions for essential vocabulary.',
                  },
                  {
                    num: '05',
                    title: 'Misconceptions',
                    desc: 'Common traps paired side-by-side with how things actually work.',
                  },
                  {
                    num: '06',
                    title: 'Mini Quiz',
                    desc: 'Two multiple-choice questions with instant explanations.',
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 tabular-nums">
                        {item.num}.
                      </span>
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
