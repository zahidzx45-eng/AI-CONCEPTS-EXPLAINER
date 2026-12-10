import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  MessageSquarePlus,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import type { ConceptExplanation, FollowUpItem } from '../shared/types.ts';
import {
  calculateQuizScore,
  evaluateQuizAnswer,
  formatExplanationAsMarkdown,
  getDepthLabel,
} from '../utils/explanation.ts';

interface ExplanationViewProps {
  explanation: ConceptExplanation;
  followUps: FollowUpItem[];
  onAskSection: (sectionTitle: string) => void;
  onExploreRelated: (relatedTopic: string) => void;
}

export function ExplanationView({
  explanation,
  followUps,
  onAskSection,
  onExploreRelated,
}: ExplanationViewProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [quizSelections, setQuizSelections] = useState<Record<string, number>>({});

  const score = calculateQuizScore(explanation.quiz, quizSelections);

  const handleCopyMarkdown = async () => {
    const markdown = formatExplanationAsMarkdown(explanation, followUps);
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyError(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
      setTimeout(() => setCopyError(false), 3000);
    }
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setQuizSelections((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleResetQuiz = () => {
    setQuizSelections({});
  };

  return (
    <article className="space-y-6" aria-label={`Explanation of ${explanation.canonicalTitle}`}>
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2 min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            {explanation.canonicalTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
            <span>{getDepthLabel(explanation.depth)}</span>
            <span aria-hidden="true">·</span>
            <span>Audience: {explanation.audience}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{explanation.steps.length} steps</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-2 min-h-10 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Copied Markdown</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span>{copyError ? 'Clipboard blocked' : 'Copy as Markdown'}</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* 01. TL;DR */}
      <section
        aria-labelledby="section-tldr"
        className="rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/60 p-6"
      >
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2
            id="section-tldr"
            className="text-sm font-semibold tracking-tight text-sky-950 dark:text-sky-100"
          >
            01. TL;DR
          </h2>
          <button
            type="button"
            onClick={() => onAskSection('01. TL;DR')}
            className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-sky-800 hover:bg-sky-100/80 dark:text-sky-200 dark:hover:bg-sky-900/50 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ask about this</span>
          </button>
        </div>
        <p className="text-base sm:text-lg leading-relaxed text-slate-900 dark:text-slate-100 font-medium">
          {explanation.tldr}
        </p>
      </section>

      {/* 02. Real-World Analogy */}
      <section
        aria-labelledby="section-analogy"
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6"
      >
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2
            id="section-analogy"
            className="text-sm font-semibold tracking-tight text-slate-600 dark:text-slate-400"
          >
            02. Real-World Analogy
          </h2>
          <button
            type="button"
            onClick={() => onAskSection('02. Real-World Analogy')}
            className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ask about this</span>
          </button>
        </div>

        <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
          {explanation.analogy.title}
        </h3>
        <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {explanation.analogy.narrative}
        </p>

        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Why it maps: </span>
            {explanation.analogy.mapping}
          </p>
        </div>
      </section>

      {/* 03. How It Works Step-by-Step */}
      <section
        aria-labelledby="section-steps"
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6"
      >
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2
            id="section-steps"
            className="text-sm font-semibold tracking-tight text-slate-600 dark:text-slate-400"
          >
            03. How It Works Step-by-Step
          </h2>
          <button
            type="button"
            onClick={() => onAskSection('03. How It Works Step-by-Step')}
            className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ask about this</span>
          </button>
        </div>

        <ol className="divide-y divide-slate-100 dark:divide-slate-800">
          {explanation.steps.map((step, index) => (
            <li
              key={`${step.stepNumber}-${step.title}`}
              className={`flex gap-4 ${index === 0 ? 'pb-5' : index === explanation.steps.length - 1 ? 'pt-5' : 'py-5'}`}
            >
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0 mt-0.5"
                aria-hidden="true"
              >
                {String(step.stepNumber).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                  {step.detail}
                </p>
                {step.notation && (
                  <pre className="mt-2 px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">
                    <code>{step.notation}</code>
                  </pre>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 04. Glossary & 05. Misconceptions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <section
          aria-labelledby="section-glossary"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2
              id="section-glossary"
              className="text-sm font-semibold tracking-tight text-slate-600 dark:text-slate-400"
            >
              04. Key Terms & Glossary
            </h2>
            <button
              type="button"
              onClick={() => onAskSection('04. Key Terms & Glossary')}
              className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ask about this</span>
            </button>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
            {explanation.glossary.map((entry, idx) => (
              <div
                key={entry.term}
                className={idx === 0 ? 'pb-3.5' : idx === explanation.glossary.length - 1 ? 'pt-3.5' : 'py-3.5'}
              >
                <dt className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {entry.term}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {entry.definition}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="section-misconceptions"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2
              id="section-misconceptions"
              className="text-sm font-semibold tracking-tight text-slate-600 dark:text-slate-400"
            >
              05. Common Misconceptions & Pitfalls
            </h2>
            <button
              type="button"
              onClick={() => onAskSection('05. Common Misconceptions & Pitfalls')}
              className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ask about this</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
            {explanation.misconceptions.map((item, idx) => (
              <div
                key={item.myth}
                className={`space-y-2 ${idx === 0 ? 'pb-4' : idx === explanation.misconceptions.length - 1 ? 'pt-4' : 'py-4'}`}
              >
                <div className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    <span className="font-semibold">Misconception: </span>
                    <span className="text-slate-800 dark:text-slate-200">{item.myth}</span>
                  </p>
                </div>
                <div className="flex items-start gap-2 text-sm text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    <span className="font-semibold">Reality: </span>
                    <span className="text-slate-600 dark:text-slate-400">{item.reality}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 06. Mini Check-Your-Understanding Quiz */}
      <section
        aria-labelledby="section-quiz"
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <h2
              id="section-quiz"
              className="text-sm font-semibold tracking-tight text-slate-600 dark:text-slate-400"
            >
              06. Check Your Understanding
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {score.correct} / {score.total} correct
            </span>
          </div>

          <div className="flex items-center gap-2">
            {score.answered > 0 && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset quiz</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onAskSection('06. Check Your Understanding')}
              className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ask about this</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {explanation.quiz.map((q, qIdx) => {
            const selectedIdx = quizSelections[q.id];
            const hasAnswered = typeof selectedIdx === 'number';
            const feedback = hasAnswered ? evaluateQuizAnswer(q, selectedIdx) : null;

            return (
              <div
                key={q.id}
                className="rounded-xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
                      Q{qIdx + 1}
                    </span>
                    {q.question}
                  </h3>

                  <div className="space-y-2" role="group" aria-label={`Options for question ${qIdx + 1}`}>
                    {q.options.map((opt, optIdx) => {
                      const letter = String.fromCharCode(65 + optIdx);
                      const isPicked = selectedIdx === optIdx;
                      const isCorrectOption = optIdx === q.correctIndex;

                      let buttonStyle =
                        'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-600';

                      if (hasAnswered) {
                        if (isCorrectOption) {
                          buttonStyle =
                            'border-emerald-500/80 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100';
                        } else if (isPicked) {
                          buttonStyle =
                            'border-rose-500/80 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100';
                        } else {
                          buttonStyle =
                            'border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={`${q.id}-${letter}`}
                          type="button"
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          aria-pressed={isPicked}
                          className={`w-full text-left px-3.5 py-2.5 min-h-11 rounded-lg border text-sm flex items-start gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${buttonStyle}`}
                        >
                          <span className="font-mono text-xs font-semibold pt-0.5 shrink-0">
                            {letter}.
                          </span>
                          <span className="flex-1 leading-snug">{opt}</span>
                          {hasAnswered && isCorrectOption && (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                              aria-label="Correct option"
                            />
                          )}
                          {hasAnswered && isPicked && !isCorrectOption && (
                            <XCircle
                              className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                              aria-label="Incorrect option"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {feedback && (
                  <div
                    role="status"
                    className={`rounded-lg p-3.5 text-sm border ${
                      feedback.isCorrect
                        ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800/70 dark:text-emerald-100'
                        : 'bg-rose-50/90 border-rose-200 text-rose-950 dark:bg-rose-950/40 dark:border-rose-800/70 dark:text-rose-100'
                    }`}
                  >
                    <div className="font-semibold mb-1">
                      {feedback.isCorrect ? 'Correct' : 'Not quite'}
                    </div>
                    <p className="leading-relaxed opacity-90">{feedback.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {explanation.relatedConcepts.length > 0 && (
        <section
          aria-label="Explore related concepts"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Explore next:
          </span>
          {explanation.relatedConcepts.map((related) => (
            <button
              key={related}
              type="button"
              onClick={() => onExploreRelated(related)}
              className="inline-flex items-center gap-1 min-h-9 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-sky-50 hover:border-sky-300 dark:hover:bg-sky-950/40 dark:hover:border-sky-700 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap"
            >
              <span>{related}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            </button>
          ))}
        </section>
      )}
    </article>
  );
}
