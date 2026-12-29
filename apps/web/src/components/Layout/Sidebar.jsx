// =============================
// Sidebar
// =============================
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useProjects } from "../../hooks/useProjects.js";
import { useCreateProject } from "../../hooks/useCreateProject.js";
import CreateProjectForm from "../projects/CreateProjectForm.jsx";

const Sidebar = () => {
  const links = [
    { label: "Tasks", to: "/tasks" },
    { label: "Profile", to: "/profile" },
  ];
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  const { projects, addProject } = useProjects();

  const { project, isCreating, handleInput, createProject, resetProject } =
    useCreateProject({
      onCreated: (createdProject) => {
        addProject(createdProject);
        setIsCreatingProject(false);
      },
    });

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 5000,
          style: {
            background: "var(--color-surface)",
            color: "var(--color-ink)",
          },
        }}
      />
      <nav
        aria-label="Main navigation"
        className="grid grid-cols-1 gap-5 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_30px_rgba(15,23,42,0.035)] sm:grid-cols-2 lg:grid-cols-1"
      >
        <div>
          <div className="mb-3 flex items-center justify-between px-2">
            <h2 className="m-0 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
              Workspace
            </h2>
          </div>

          <ul className="m-0 grid list-none gap-1 p-0">
            {links.map(({ label, to }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? "bg-indigo-50 text-primary"
                        : "text-muted hover:bg-form hover:text-ink"
                    }`
                  }
                >
                  {label === "Tasks" ? (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-[18px] w-[18px]"
                    >
                      <rect x="4" y="4" width="16" height="16" rx="3" />
                      <path d="m8 12 2.2 2.2L16 8.5" />
                    </svg>
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-[18px] w-[18px]"
                    >
                      <circle cx="12" cy="8" r="3.5" />
                      <path d="M5 20a7 7 0 0 1 14 0" />
                    </svg>
                  )}
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-3 flex items-center justify-between px-2">
            <h2 className="m-0 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
              Projects
            </h2>
            <button
              type="button"
              title="Create project"
              aria-label="Create project"
              onClick={() => setIsCreatingProject(true)}
              className="grid h-8 w-8 place-items-center rounded-xl border border-indigo-100 bg-indigo-50 text-lg font-semibold leading-none text-primary transition hover:border-primary hover:bg-primary hover:text-white"
            >
              +
            </button>
          </div>

          {isCreatingProject && (
            <div className="mb-3">
              <CreateProjectForm
                project={project}
                isCreating={isCreating}
                onInput={handleInput}
                onCreate={createProject}
                onCancel={() => {
                  resetProject();
                  setIsCreatingProject(false);
                }}
              />
            </div>
          )}

          <ul className="m-0 grid max-h-64 list-none gap-1 overflow-y-auto p-0">
            {projects.length > 0 ? (
              projects.map((project) => (
                <li key={project._id}>
                  <NavLink
                    to={`/projects/${project._id}`}
                    className={({ isActive }) =>
                      `flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? "bg-indigo-50 text-primary"
                          : "text-muted hover:bg-form hover:text-ink"
                      }`
                    }
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] font-extrabold uppercase text-slate-500">
                      {project.name?.charAt(0) || "P"}
                    </span>
                    <span className="truncate">{project.name}</span>
                  </NavLink>
                </li>
              ))
            ) : (
              <li className="rounded-xl border border-dashed border-border px-3 py-4 text-xs leading-5 text-muted">
                No projects yet. Use + to create your first project.
              </li>
            )}
          </ul>
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
// Renders primary navigation and project shortcuts.
