// =============================
// Task Skeleton
// =============================
const TaskSkeleton = () => (
  <div
    className="flex min-h-18 w-full animate-pulse items-center gap-3 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_5px_18px_rgba(15,23,42,0.035)]"
    aria-hidden="true"
  >
    <span className="h-5 w-5 shrink-0 rounded bg-slate-200" />
    <div className="grid flex-1 gap-2">
      <span className="h-3 w-2/5 max-w-55 rounded bg-slate-200" />
      <span className="h-2.5 w-3/5 max-w-95 rounded bg-slate-200" />
    </div>
  </div>
);

export default TaskSkeleton;
// Renders task loading-placeholder content.
