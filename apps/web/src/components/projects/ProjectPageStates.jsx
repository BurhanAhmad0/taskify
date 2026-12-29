// =============================
// Project Page States
// =============================
import { Link } from "react-router-dom";

export const ProjectLoadingState = () => (
  <div
    className="animate-pulse rounded-xl border border-border bg-surface p-5"
    role="status"
  >
    <div className="h-3 w-24 rounded bg-slate-200" />
    <div className="mt-3 h-8 w-2/5 rounded bg-slate-200" />
    <div className="mt-3 h-4 w-3/4 rounded bg-slate-200" />
  </div>
);

export const ProjectErrorState = () => (
  <h1
    className="m-0 rounded-xl border border-dashed border-slate-200 bg-white/70 px-5 py-9 text-center text-base font-medium text-danger"
    role="alert"
  >
    Project could not be loaded.
  </h1>
);

export const ProjectNotFoundState = () => (
  <div className="rounded-xl border border-dashed border-slate-200 bg-white/70 px-5 py-9 text-center">
    <h1 className="m-0 text-xl font-bold text-ink">Project not found</h1>
    <Link
      to="/tasks"
      className="mt-3 inline-block text-sm font-bold text-primary hover:text-primary-hover"
    >
      Back to tasks
    </Link>
  </div>
);
// Defines loading, empty, and error states for project pages.
