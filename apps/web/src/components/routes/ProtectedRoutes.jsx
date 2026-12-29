// =============================
// Protected Routes
// =============================
import { Navigate } from "react-router-dom";
import LoadingSpinner from "../ui/LoadingSpinner.jsx";
import { useAuth } from "../../hooks/useAuth.js";

const ProtectedRoutes = ({ children }) => {
  const { accessToken, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div
        className="flex min-h-[65vh] items-center justify-center gap-3 text-primary"
        role="status"
      >
        <LoadingSpinner />
        <span className="sr-only">Checking session...</span>
      </div>
    );
  }
  return accessToken ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoutes;
// Restricts routes to authenticated users.
