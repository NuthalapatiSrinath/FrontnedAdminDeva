import { Menu, Shield } from "lucide-react";
import { useLocation } from "react-router-dom";
import { appRoutes } from "../routes/AppRoutes";

const Header = ({ onMenuClick }) => {
  const location = useLocation();
  const currentRoute = appRoutes.find((r) => r.path === location.pathname);
  const pageTitle = currentRoute?.title || "Dashboard";

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-14 px-4 md:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg lg:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#2563eb]" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            {pageTitle}
          </h2>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#2563eb] rounded-full flex items-center justify-center text-white text-sm font-bold">
          {(user.email || "A").charAt(0).toUpperCase()}
        </div>
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 hidden sm:block">
          {user.email || "Admin"}
        </span>
      </div>
    </header>
  );
};

export default Header;
