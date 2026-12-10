import { ArrowRight, RotateCw, X } from 'lucide-react';
import type { FormEvent, RefObject } from 'react';
import type { FollowUpItem } from '../shared/types.ts';
import { FOLLOW_UP_SUGGESTIONS } from '../utils/explanation.ts';

interface FollowUpPanelProps {
  conceptTitle: string;
  question: string;
  focusedSection: string | null;
  followUps: FollowUpItem[];
  isLoading: boolean;
  error: string | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onQuestionChange: (val: string) => void;
  onClearSectionFocus: () => void;
  onSubmitQuestion: (questionText?: string) => void;
}

export function FollowUpPanel({
  conceptTitle,
  question,
  focusedSection,
  followUps,
  isLoading,
  error,
  inputRef,
  onQuestionChange,
  onClearSectionFocus,
  onSubmitQuestion,
}: FollowUpPanelProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitQuestion();
  };

  return (
    <section
      aria-labelledby="followup-heading"
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5"
    >
      <div className="space-y-1">
        <h2
          id="followup-heading"
          className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          Ask a follow-up about {conceptTitle}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Stay in context—request an example, compare with another idea, or unpack the math slowly.
        </p>
      </div>

      {focusedSection && (
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-800/60 text-sm">
          <span className="text-sky-950 dark:text-sky-100">
            <span className="font-semibold">Focused section: </span>
            {focusedSection}
          </span>
          <button
            type="button"
            onClick={onClearSectionFocus}
            aria-label="Clear focused section"
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-sky-700 hover:bg-sky-100 dark:text-sky-300 dark:hover:bg-sky-900/60 transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {FOLLOW_UP_SUGGESTIONS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isLoading}
            onClick={() => onSubmitQuestion(prompt)}
            className="px-3.5 py-2 min-h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 disabled:opacity-50 dark:bg-slate-950 dark:hover:bg-sky-950/40 dark:hover:border-sky-700 text-xs sm:text-sm font-medium text-slate-700 hover:text-sky-900 dark:text-slate-300 dark:hover:text-sky-100 transition-colors whitespace-nowrap"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="followup-question-input" className="sr-only">
          Ask a follow-up question
        </label>
        <input
          ref={inputRef}
          id="followup-question-input"
          type="text"
          value={question}
          onChange={(e) => onQuestionChange(e.target.value)}
          placeholder="Ask anything about this concept or click a quick prompt above..."
          className="flex-1 min-w-0 min-h-11 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading || question.trim().length < 2}
          className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          {isLoading ? (
            <>
              <RotateCw className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Thinking</span>
            </>
          ) : (
            <>
              <span>Ask follow-up</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="rounded-xl p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-sm text-rose-900 dark:text-rose-100"
        >
          {error}
        </div>
      )}

      {followUps.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          {followUps.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3"
            >
              <div className="space-y-1">
                {item.focusedSection && (
                  <div className="text-xs font-medium text-sky-700 dark:text-sky-300">
                    Context: {item.focusedSection}
                  </div>
                )}
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {item.question}
                </h3>
              </div>

              <div className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {item.answer}
              </div>

              {item.concreteExample && (
                <pre className="p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-mono text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap">
                  <code>{item.concreteExample}</code>
                </pre>
              )}

              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/80 text-sm text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Takeaway: </span>
                {item.keyTakeaway}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
