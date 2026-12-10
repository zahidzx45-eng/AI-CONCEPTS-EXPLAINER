import { BookOpen, Clock, Plus, Trash2, X } from 'lucide-react';
import type { DepthLevel, HistoryEntry } from '../shared/types.ts';
import { getDepthShortLabel, SAMPLE_TOPICS } from '../utils/explanation.ts';

interface SidebarProps {
  history: HistoryEntry[];
  activeHistoryId: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNewTopic: () => void;
  onSelectHistory: (entry: HistoryEntry) => void;
  onDeleteHistory: (id: string) => void;
  onClearHistory: () => void;
  onSelectPreset: (topic: string, depth: DepthLevel) => void;
}

export function Sidebar({
  history,
  activeHistoryId,
  mobileOpen,
  onCloseMobile,
  onNewTopic,
  onSelectHistory,
  onDeleteHistory,
  onClearHistory,
  onSelectPreset,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <BookOpen className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
          <span className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            LucidNote
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onNewTopic();
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-9 rounded-lg text-xs font-medium bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New topic</span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation sidebar"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-7">
        <section aria-labelledby="sidebar-history-heading">
          <div className="flex items-center justify-between px-1 mb-2.5">
            <h2
              id="sidebar-history-heading"
              className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400"
            >
              Recent topics
            </h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
              >
                Clear all
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="px-3 py-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Explained topics are saved here automatically so you can revisit breakdowns and quizzes anytime.
            </div>
          ) : (
            <ul className="space-y-1">
              {history.map((entry) => {
                const isActive = entry.id === activeHistoryId;
                return (
                  <li key={entry.id} className="group flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectHistory(entry);
                        onCloseMobile();
                      }}
                      className={`flex-1 min-w-0 text-left px-3 py-2.5 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                        isActive
                          ? 'bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-100 border border-sky-200/80 dark:border-sky-800/70'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70 border border-transparent'
                      }`}
                    >
                      <div className="text-sm font-medium truncate">
                        {entry.explanation.canonicalTitle}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{getDepthShortLabel(entry.explanation.depth)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{entry.explanation.audience}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteHistory(entry.id)}
                      aria-label={`Remove "${entry.explanation.canonicalTitle}" from history`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 opacity-75 group-hover:opacity-100 focus-visible:opacity-100 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="sidebar-presets-heading">
          <h2
            id="sidebar-presets-heading"
            className="px-1 mb-2.5 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400"
          >
            Sample concepts
          </h2>
          <ul className="space-y-1">
            {SAMPLE_TOPICS.map((sample) => (
              <li key={sample.topic}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPreset(sample.topic, sample.defaultDepth);
                    onCloseMobile();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {sample.topic}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {sample.tagline}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Concept history and presets"
        >
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-80 max-w-[85vw] h-full shadow-xl">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
