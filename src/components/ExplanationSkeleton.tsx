export function ExplanationSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Generating structured concept explanation"
      className="space-y-6 animate-pulse"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2.5">
          <div className="h-8 w-72 max-w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-48 rounded bg-slate-200/80 dark:bg-slate-800/80" />
        </div>
        <div className="h-10 w-40 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-full rounded bg-slate-200/80 dark:bg-slate-800/80" />
        <div className="h-5 w-4/5 rounded bg-slate-200/80 dark:bg-slate-800/80" />
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-6 w-64 rounded bg-slate-200/90 dark:bg-slate-800/90" />
        <div className="h-4 w-full rounded bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-4 w-5/6 rounded bg-slate-200/70 dark:bg-slate-800/70" />
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800" />
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex gap-4 pt-3 border-t border-slate-100 dark:border-slate-800/70"
          >
            <div className="h-7 w-7 rounded-md bg-slate-200 dark:bg-slate-800 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-full rounded bg-slate-200/70 dark:bg-slate-800/70" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((col) => (
          <div
            key={col}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
          >
            <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-full rounded bg-slate-200/70 dark:bg-slate-800/70" />
            <div className="h-4 w-5/6 rounded bg-slate-200/70 dark:bg-slate-800/70" />
            <div className="h-4 w-2/3 rounded bg-slate-200/70 dark:bg-slate-800/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
