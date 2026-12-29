// =============================
// Login Page
// =============================
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import LoadingSpinner from "../components/ui/LoadingSpinner.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { usePageMetadata } from "../hooks/usePageMetadata.js";
import { login } from "../services/authService.js";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { authenticate } = useAuth();

  usePageMetadata(
    "Log in",
    "Log in to your Taskify workspace to manage tasks and projects.",
    { noIndex: true },
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }

    const normalizedEmail = email.trim();
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      normalizedEmail.length > 100
    ) {
      toast.error("Enter a valid email address (maximum 100 characters).");
      return;
    }
    if (password.length < 8 || password.length > 128) {
      toast.error("Password must be between 8 and 128 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await login({ email: normalizedEmail, password });
      const accessToken = response.data?.data?.accessToken;

      if (!accessToken) {
        throw new Error("Login response did not include an access token.");
      }

      authenticate(accessToken);
      navigate("/tasks");
    } catch (error) {
      console.error("Login failed:", error);
      toast.error(error.response?.data?.message ?? "Login failed. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <section className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-[460px] rounded-3xl border border-border/80 bg-white/95 p-6 shadow-[0_24px_60px_rgba(15,23,42,0.10)] backdrop-blur sm:p-9">
        <div className="mb-7">
          <Link
            to="/login"
            className="mb-7 inline-flex items-center"
          >
            <img
              src="/brand/taskify-logo-light.svg"
              alt="Taskify"
              className="h-10 w-auto"
            />
          </Link>
          <p className="mb-1.5 text-xs font-bold uppercase tracking-widest text-primary">
            Welcome back
          </p>
          <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">
            Sign in to your workspace
          </h1>
          <p className="mt-2 mb-0 text-sm leading-6 text-muted">
            Pick up where you left off and keep your work moving.
          </p>
        </div>

        <form className="grid gap-3.5" onSubmit={handleSubmit}>
          <div className="grid gap-1.5">
            <label
              className="text-sm font-semibold text-slate-600"
              htmlFor="email"
            >
              Email address
            </label>
            <input
              className="min-h-11 w-full rounded-xl border border-border bg-form px-3 text-ink outline-none transition focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100"
              type="email"
              id="email"
              name="email"
              placeholder="Email"
              maxLength={100}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <label
              className="text-sm font-semibold text-slate-600"
              htmlFor="password"
            >
              Password
            </label>
            <input
              className="min-h-11 w-full rounded-xl border border-border bg-form px-3 text-ink outline-none transition focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100"
              type="password"
              id="password"
              name="password"
              placeholder="Password"
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm shadow-indigo-200 transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting && <LoadingSpinner />}
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-5 border-t border-border pt-4 text-center">
          <p className="m-0 text-sm text-muted">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-bold text-primary hover:text-primary-hover"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
      </section>
    </>
  );
};

export default LoginPage;
// Renders the login page and submits credentials.
