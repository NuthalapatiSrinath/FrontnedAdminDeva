import React from "react";
import { Mountain } from "lucide-react";

const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-900/50 py-4 mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
          <Mountain className="w-4 h-4" />
          <span className="text-xs font-medium">ELEVEN-PANEL</span>
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          &copy; {new Date().getFullYear()} ELEVEN &mdash; Admin Dashboard
        </p>
      </div>
    </footer>
  );
};

export default Footer;
