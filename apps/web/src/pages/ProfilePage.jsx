// =============================
// Profile Page
// =============================
import { useProfile } from "../hooks/useProfile.js";
import { usePageMetadata } from "../hooks/usePageMetadata.js";

const ProfilePage = () => {
  const user = useProfile();

  usePageMetadata(
    "Account Profile",
    "View your Taskify account profile and workspace details.",
    { noIndex: true },
  );

  if (!user) {
    return (
      <section className="grid min-h-[55vh] place-items-center">
        <div className="flex items-center justify-center gap-3" role="status">
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent"
            aria-hidden="true"
          />
          <p className="m-0 text-muted">Loading user data...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="grid gap-6">
      <header>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Workspace settings
        </p>
        <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">
          Your profile
        </h1>
        <p className="mt-2 mb-0 text-sm text-muted">
          Your account information and profile details.
        </p>
      </header>

      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-[0_10px_36px_rgba(24,34,48,0.05)]">
        <div className="flex items-center gap-5 border-b border-border bg-linear-to-r from-indigo-50/80 to-white p-6 sm:p-8">
          <div
            className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary text-2xl font-bold text-white shadow-lg shadow-indigo-200"
            aria-hidden="true"
          >
            {user.firstName?.charAt(0)}
          </div>

          <div className="min-w-0">
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-primary">
              Account profile
            </p>
            <h2 className="m-0 truncate text-2xl font-bold tracking-tight text-ink">
              {user.firstName} {user.lastName}
            </h2>
          </div>
        </div>

        <div className="grid gap-1 p-6 sm:p-8">
          <p className="m-0 text-xs font-bold uppercase tracking-widest text-muted">
            Email address
          </p>
          <p className="m-0 break-all text-sm font-semibold text-ink">
            {user.email}
          </p>
        </div>
      </div>
    </section>
  );
};

export default ProfilePage;
// Renders the current user's profile information.
