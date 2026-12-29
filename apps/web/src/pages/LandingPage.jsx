// =============================
// Landing Page
// =============================
import { Link } from "react-router-dom";
import { usePageMetadata } from "../hooks/usePageMetadata.js";

const features = [
  {
    title: "Keep tasks clear",
    description:
      "Capture the next step, set a deadline, and know what needs your attention.",
    icon: "task",
  },
  {
    title: "Bring work together",
    description:
      "Group related tasks into projects so every piece of work has a home.",
    icon: "project",
  },
  {
    title: "See your progress",
    description:
      "Track priorities and completion at a glance, without losing the details.",
    icon: "progress",
  },
];

const steps = [
  ["01", "Create a project", "Give a goal a clear place to live."],
  ["02", "Add your tasks", "Break the work into focused, actionable steps."],
  [
    "03",
    "Make progress",
    "Update priorities and mark work complete as you go.",
  ],
];

const FeatureIcon = ({ type }) => {
  const paths = {
    task: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="m8 12 2.5 2.5L16.5 8.5" />
      </>
    ),
    project: (
      <>
        <rect x="3.5" y="5" width="17" height="14" rx="3" />
        <path d="M8 5V3.5h8V5M8 10h8M8 14h5" />
      </>
    ),
    progress: (
      <>
        <path d="M4 19V5M4 19h16" />
        <path d="m7 15 4-4 3 2 5-6" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      {paths[type]}
    </svg>
  );
};

const LandingPage = () => {
  usePageMetadata(
    "Task and Project Management Made Simple",
    "Organize tasks, manage projects, and track priorities in one clear Taskify workspace.",
  );

  return (
    <div className="min-h-screen overflow-hidden bg-canvas text-secondary">
    <header className="border-b border-border/80 bg-white/90 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-18 w-full max-w-7xl items-center justify-between gap-5 px-5 sm:px-8"
      >
        <Link to="/" className="inline-flex shrink-0 items-center">
          <img
            src="/brand/taskify-logo-light.svg"
            alt="Taskify"
            className="h-10 w-auto"
          />
        </Link>

        <div className="hidden items-center gap-8 text-sm font-semibold text-secondary md:flex">
          <a className="transition hover:text-primary" href="#features">
            Features
          </a>
          <a className="transition hover:text-primary" href="#how-it-works">
            How it works
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-secondary transition hover:bg-slate-100 hover:text-ink sm:inline-flex"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>

    <main>
      <section className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10 lg:pt-24">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-100 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />A calmer way
            to manage your work
          </div>
          <h1 className="m-0 text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-ink sm:text-5xl lg:text-[3.6rem]">
            Turn busy days into{" "}
            <span className="text-primary">clear progress.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-secondary sm:text-lg sm:leading-8">
            Keep tasks, projects, and priorities in one simple workspace. Know
            what matters next—and make steady progress without the clutter.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/signup"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              Create your workspace
              <span aria-hidden="true">→</span>
            </Link>
            <a
              href="#features"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border bg-white px-5 text-sm font-semibold text-ink transition hover:border-primary-200 hover:bg-primary-50"
            >
              Explore Taskify
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-secondary">
            <span className="inline-flex items-center gap-2">
              <span className="text-success" aria-hidden="true">
                ✓
              </span>
              Tasks and projects together
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="text-success" aria-hidden="true">
                ✓
              </span>
              A clear view of what’s next
            </span>
          </div>
        </div>

        <div
          id="product-preview"
          className="relative mx-auto w-full max-w-2xl lg:ml-auto"
          role="img"
          aria-label="Illustration of the Taskify workspace showing tasks grouped in projects with priority and progress indicators"
        >
          <div className="absolute -inset-6 rounded-[2rem] bg-primary/10 blur-2xl" />
          <div className="relative overflow-hidden rounded-xl border border-border bg-white shadow-[0_28px_90px_rgba(15,23,42,0.14)]">
            <div className="flex h-12 items-center gap-2 border-b border-border px-4">
              <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
              <span className="ml-3 rounded-md bg-canvas px-3 py-1 text-[10px] font-medium text-slate-400">
                app.taskify.com
              </span>
            </div>

            <div className="grid min-h-[350px] grid-cols-[125px_1fr] sm:grid-cols-[165px_1fr]">
              <aside className="border-r border-border bg-slate-50/80 p-3 sm:p-4">
                <div className="mb-6 flex items-center gap-2">
                  <img
                    src="/brand/taskify-icon.svg"
                    alt=""
                    className="h-6 w-6 rounded-md"
                  />
                  <span className="hidden text-xs font-bold text-ink sm:inline">
                    Workspace
                  </span>
                </div>
                <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400 sm:text-[10px]">
                  Menu
                </p>
                <div className="mb-1 flex items-center gap-2 rounded-md bg-primary-50 px-2 py-2 text-[10px] font-semibold text-primary sm:text-xs">
                  <FeatureIcon type="task" />
                  <span>My tasks</span>
                </div>
                <div className="mb-5 flex items-center gap-2 px-2 py-2 text-[10px] font-medium text-slate-500 sm:text-xs">
                  <FeatureIcon type="project" />
                  <span>Projects</span>
                </div>
                <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400 sm:text-[10px]">
                  Projects
                </p>
                <div className="mb-2 flex items-center gap-2 px-2 text-[10px] text-slate-500 sm:text-xs">
                  <span className="h-2 w-2 rounded-sm bg-blue-400" />
                  Product launch
                </div>
                <div className="flex items-center gap-2 px-2 text-[10px] text-slate-500 sm:text-xs">
                  <span className="h-2 w-2 rounded-sm bg-emerald-400" />
                  Website refresh
                </div>
              </aside>

              <div className="min-w-0 p-4 sm:p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                      Your task overview
                    </p>
                    <h2 className="m-0 text-lg font-bold tracking-tight text-ink sm:text-xl">
                      My tasks
                    </h2>
                  </div>
                  <span className="rounded-md bg-primary px-2.5 py-1.5 text-[9px] font-semibold text-white sm:px-3 sm:text-[10px]">
                    + New task
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[
                    ["All tasks", "12"],
                    ["In progress", "08"],
                    ["Completed", "04"],
                  ].map(([label, count]) => (
                    <div
                      key={label}
                      className="rounded-lg border border-border bg-white p-2 sm:p-3"
                    >
                      <p className="m-0 text-[8px] font-medium text-slate-400 sm:text-[10px]">
                        {label}
                      </p>
                      <p className="mt-1 mb-0 text-base font-bold text-ink sm:text-lg">
                        {count}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid gap-2">
                  {[
                    ["Prepare launch checklist", "high", "Product launch"],
                    ["Review homepage copy", "medium", "Website refresh"],
                    ["Share weekly update", "low", "Product launch"],
                  ].map(([title, priority, project]) => (
                    <div
                      key={title}
                      className="flex min-w-0 items-center gap-2 rounded-lg border border-border px-2.5 py-3 sm:gap-3 sm:px-3"
                    >
                      <span className="h-3.5 w-3.5 shrink-0 rounded border border-slate-300" />
                      <span className="min-w-0 flex-1 truncate text-[9px] font-semibold text-ink sm:text-xs">
                        {title}
                      </span>
                      <span
                        className={`hidden rounded px-1.5 py-1 text-[8px] font-semibold sm:inline ${
                          priority === "high"
                            ? "bg-danger/10 text-danger"
                            : priority === "medium"
                              ? "bg-warning/10 text-warning"
                              : "bg-success/10 text-success"
                        }`}
                      >
                        {priority}
                      </span>
                      <span className="hidden text-[9px] text-slate-400 md:inline">
                        {project}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-lg bg-primary-50/70 px-3 py-2.5">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-white text-primary shadow-sm">
                    <FeatureIcon type="progress" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-[9px] font-semibold text-ink sm:text-[10px]">
                      Product launch progress
                    </p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white">
                      <div className="h-full w-2/3 rounded-full bg-primary" />
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-primary">67%</span>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -right-4 top-1/4 hidden items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 shadow-md sm:flex">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-success/10 text-sm text-success">
              ✓
            </span>
            <span className="text-xs font-semibold text-ink">
              Small steps, real progress
            </span>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="border-y border-border bg-white py-20 sm:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Everything in one place
            </p>
            <h2 className="m-0 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Less juggling. More doing.
            </h2>
            <p className="mt-4 mb-0 text-base leading-7 text-secondary">
              A focused toolkit to help turn plans into finished work.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-xl border border-border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary-50 text-primary">
                  <FeatureIcon type={feature.icon} />
                </span>
                <h3 className="mt-5 mb-2 text-lg font-bold text-ink">
                  {feature.title}
                </h3>
                <p className="m-0 text-sm leading-6 text-secondary">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="max-w-md">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-primary">
              A simple rhythm
            </p>
            <h2 className="m-0 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Start simple. Stay in control.
            </h2>
            <p className="mt-4 mb-0 text-base leading-7 text-secondary">
              Taskify keeps the workflow straightforward, so you can spend less
              time organizing and more time moving forward.
            </p>
          </div>

          <ol className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
            {steps.map(([number, title, description]) => (
              <li
                key={number}
                className="rounded-xl border border-border bg-white p-5"
              >
                <span className="text-xs font-bold tracking-wider text-primary">
                  {number}
                </span>
                <h3 className="mt-5 mb-2 text-base font-bold text-ink">
                  {title}
                </h3>
                <p className="m-0 text-sm leading-6 text-secondary">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 rounded-xl bg-primary px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-white/85">
              Your next step starts here
            </p>
            <h2 className="m-0 text-2xl font-bold tracking-tight sm:text-3xl">
              Make your work easier to move forward.
            </h2>
            <p className="mt-3 mb-0 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
              Create a workspace for your tasks and projects with Taskify.
            </p>
          </div>
          <Link
            to="/signup"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-white px-5 text-sm font-bold text-primary shadow-sm transition hover:bg-blue-50"
          >
            Get started
            <span className="ml-2" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>
    </main>

    <footer className="border-t border-border bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link to="/" className="inline-flex w-fit items-center">
          <img
            src="/brand/taskify-logo-light.svg"
            alt="Taskify"
            className="h-8 w-auto"
          />
        </Link>
        <p className="m-0 text-xs text-slate-500">
          A clearer workspace for your everyday work.
        </p>
        <div className="flex items-center gap-4 text-xs font-semibold text-secondary">
          <Link className="transition hover:text-primary" to="/login">
            Log in
          </Link>
          <Link className="transition hover:text-primary" to="/signup">
            Sign up
          </Link>
        </div>
      </div>
    </footer>
    </div>
  );
};

export default LandingPage;
// Renders the public landing and feature overview page.
