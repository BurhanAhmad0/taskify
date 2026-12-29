// =============================
// App
// =============================
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import LoadingSpinner from "./components/ui/LoadingSpinner.jsx";
import ProtectedRoutes from "./components/routes/ProtectedRoutes.jsx";
import MainLayout from "./components/Layout/MainLayout.jsx";

const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const SignupPage = lazy(() => import("./pages/SignupPage.jsx"));
const TaskPage = lazy(() => import("./pages/TasksPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const TaskDetailPage = lazy(() => import("./pages/TaskDetailPage.jsx"));
const SingleProjectPage = lazy(() => import("./pages/SingleProjectPage.jsx"));
const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));

const App = () => {
  return (
    <div className="min-h-screen">
      <Suspense
        fallback={
          <div
            className="flex min-h-[65vh] items-center justify-center gap-3 text-primary"
            role="status"
          >
            <LoadingSpinner />
            <span className="sr-only">Loading page...</span>
          </div>
        }
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/" element={<LandingPage />} />

          <Route
            element={
              <ProtectedRoutes>
                <MainLayout />
              </ProtectedRoutes>
            }
          >
            <Route path="/tasks" element={<TaskPage />} />
            <Route path="/task/:id" element={<TaskDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/projects/:id" element={<SingleProjectPage />} />
          </Route>
        </Routes>
      </Suspense>
    </div>
  );
};

export default App;
// Defines application routes and lazy-loaded page modules.
