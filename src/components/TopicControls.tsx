import { ArrowRight, RotateCw } from 'lucide-react';
import type { FormEvent } from 'react';
import type { DepthLevel } from '../shared/types.ts';
import {
  AUDIENCE_PRESETS,
  DEPTH_OPTIONS,
  SAMPLE_TOPICS,
} from '../utils/explanation.ts';

interface TopicControlsProps {
  topic: string;
  depth: DepthLevel;
  audience: string;
  isLoading: boolean;
  validationError: string | null;
  hasExplanation: boolean;
  onTopicChange: (value: string) => void;
  onDepthChange: (value: DepthLevel) => void;
  onAudienceChange: (value: string) => void;
  onSubmit: () => void;
  onQuickSelect: (topic: string, defaultDepth: DepthLevel) => void;
}

export function TopicControls({
  topic,
  depth,
  audience,
  isLoading,
  validationError,
  hasExplanation,
  onTopicChange,
  onDepthChange,
  onAudienceChange,
  onSubmit,
  onQuickSelect,
}: TopicControlsProps) {
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      aria-label="Concept prompt and depth controls"
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs"
    >
      <form onSubmit={handleFormSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="concept-topic-input"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
          >
            What concept would you like to unpack?
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="concept-topic-input"
              type="text"
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              placeholder="e.g., Transformers in AI, CAP Theorem, Zero-Knowledge Proofs..."
              className="flex-1 min-w-0 min-h-11 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 disabled:cursor-not-allowed dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Explaining</span>
                </>
              ) : (
                <>
                  <span>{hasExplanation ? 'Re-explain' : 'Explain concept'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
          {validationError && (
            <p role="alert" className="mt-2 text-sm text-rose-600 dark:text-rose-400">
              {validationError}
            </p>
          )}
        </div>

        <div className="space-y-4 pt-1">
          <div>
            <span
              id="depth-level-label"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2"
            >
              Depth level
            </span>
            <div
              role="radiogroup"
              aria-labelledby="depth-level-label"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
            >
              {DEPTH_OPTIONS.map((option) => {
                const selected = depth === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onDepthChange(option.id)}
                    className={`text-left px-3.5 py-2.5 rounded-lg min-h-11 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                      selected
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs border border-slate-200/80 dark:border-slate-700'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    <div className="text-sm font-semibold leading-tight whitespace-nowrap">
                      {option.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                      {option.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="audience-context-input"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2"
            >
              Audience or context (optional)
            </label>
            <div className="flex flex-col md:flex-row md:items-center gap-2.5">
              <div className="flex flex-wrap gap-1.5 shrink-0">
                {AUDIENCE_PRESETS.map((preset) => {
                  const isActive = audience.trim().toLowerCase() === preset.toLowerCase();
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onAudienceChange(preset)}
                      className={`px-3 py-1.5 min-h-10 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 ${
                        isActive
                          ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
              <input
                id="audience-context-input"
                type="text"
                value={audience}
                onChange={(e) => onAudienceChange(e.target.value)}
                placeholder="Or type custom role (e.g., Data Scientist, High Schooler)"
                className="flex-1 min-w-0 min-h-10 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors"
              />
            </div>
          </div>
        </div>

        {!hasExplanation && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
              Quick-try concepts
            </div>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_TOPICS.slice(0, 4).map((sample) => (
                <button
                  key={sample.topic}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onQuickSelect(sample.topic, sample.defaultDepth)}
                  className="px-3.5 py-2 min-h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 dark:bg-slate-950 dark:hover:bg-sky-950/40 dark:hover:border-sky-700 text-sm font-medium text-slate-700 hover:text-sky-900 dark:text-slate-300 dark:hover:text-sky-100 transition-colors whitespace-nowrap shrink-0"
                >
                  {sample.topic}
                </button>
              ))}
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
