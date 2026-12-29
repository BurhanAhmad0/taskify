// =============================
// Header
// =============================
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import LoadingSpinner from "../ui/LoadingSpinner.jsx";

const Header = () => {
  const { accessToken, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="mx-auto flex min-h-[72px] w-full max-w-[1440px] items-center justify-between px-1 sm:px-2">
      <Link
        className="flex items-center text-lg font-bold tracking-tight text-ink"
        to="/tasks"
      >
        <img
          src="/brand/taskify-logo-light.svg"
          alt="Taskify"
          className="h-10 w-auto"
        />
      </Link>

      {accessToken && (
        <div className="group relative">
          <button
            type="button"
            aria-haspopup="true"
            className="flex items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 text-ink transition hover:border-border hover:bg-form focus-visible:border-border focus-visible:bg-form"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-50 text-primary">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20a7 7 0 0 1 14 0" />
              </svg>
            </span>
            <span className="hidden text-left sm:grid">
              <span className="text-sm font-bold">Account</span>
              <span className="text-xs text-muted">Manage profile</span>
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-4 w-4 text-muted"
            >
              <path d="m5 7.5 5 5 5-5" />
            </svg>
          </button>

          <div className="invisible absolute right-0 top-full w-56 translate-y-1 pt-2 opacity-0 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <ul className="m-0 grid list-none gap-1 rounded-2xl border border-border bg-surface p-2 shadow-theme">
              {[
                ["Tasks", "/tasks"],
                ["Profile", "/profile"],
              ].map(([label, to]) => (
                <li key={to}>
                  <Link
                    className="flex w-full rounded-lg px-3 py-2 text-sm text-ink hover:bg-indigo-50 hover:text-primary"
                    to={to}
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-indigo-50 hover:text-primary disabled:cursor-wait disabled:opacity-70"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut && <LoadingSpinner />}
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;
// Renders the application header and user menu.
