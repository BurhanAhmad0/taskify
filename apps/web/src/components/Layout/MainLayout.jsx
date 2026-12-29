// =============================
// Main Layout
// =============================
import Header from "./Header.jsx";
import Sidebar from "./Sidebar.jsx";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-white/95 px-4 backdrop-blur-xl sm:px-6">
        <Header />
      </header>

      <div className="mx-auto grid w-full max-w-full gap-5 px-4 py-5 sm:px-6 sm:py-7 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <Sidebar />
        </aside>

        <main className="min-w-0 pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
// Defines the shared page layout for authenticated screens.
