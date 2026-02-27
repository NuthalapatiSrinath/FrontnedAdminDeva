import { NavLink, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  LayoutDashboard,
  Mountain,
  X,
  LogOut,
  Users,
  Key,
  ClipboardList,
} from "lucide-react";
import { logout } from "../store/slices/authSlice";

const Sidebar = ({ isOpen, isMobile, onClose }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLinkClick = () => {
    if (isMobile && onClose) onClose();
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  // Define all nav items with role restrictions
  const allNavItems = [
    {
      to: "/",
      icon: LayoutDashboard,
      label: "Dashboard",
      roles: ["admin", "reseller"],
    },
    { to: "/users", icon: Users, label: "Users", roles: ["admin"] },
    { to: "/keys", icon: Key, label: "Keys", roles: ["admin", "reseller"] },
    {
      to: "/registrations",
      icon: ClipboardList,
      label: "Registrations",
      roles: ["admin"],
    },
  ];

  // Filter nav items based on user role
  const navItems = allNavItems.filter((item) =>
    item.roles.includes(user?.role),
  );

  const sidebarClasses = !isMobile
    ? `group fixed top-0 left-0 h-full z-50 bg-[#1e293b] border-r border-slate-700 transition-all duration-300 flex flex-col w-[72px] hover:w-[240px] shadow-xl`
    : `fixed top-0 left-0 h-full z-50 bg-[#1e293b] border-r border-slate-700 transition-transform duration-300 w-[240px] max-w-[85vw] flex flex-col ${isOpen ? "translate-x-0" : "-translate-x-full"}`;

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div onClick={onClose} className="fixed inset-0 bg-black/60 z-40" />
      )}

      <aside className={sidebarClasses}>
        {/* Header */}
        <div className="h-14 flex items-center px-4 border-b border-slate-700 shrink-0 gap-3 relative">
          <div className="w-9 h-9 flex items-center justify-center bg-[#2563eb] rounded-lg shrink-0">
            <Mountain className="w-5 h-5 text-white" />
          </div>
          <span
            className={`font-bold text-white text-sm whitespace-nowrap ${
              isMobile ? "block" : "hidden group-hover:block"
            }`}
          >
            ELEVEN ADMIN
          </span>
          {isMobile && (
            <button
              onClick={onClose}
              className="absolute right-3 p-1 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-2 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end
                  onClick={handleLinkClick}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#2563eb] text-white"
                        : "text-slate-300 hover:bg-slate-700 hover:text-white"
                    }`
                  }
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  <span
                    className={`whitespace-nowrap ${
                      isMobile ? "block" : "hidden group-hover:block"
                    }`}
                  >
                    {item.label}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout */}
        <div className="px-2 py-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 w-full transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span
              className={`whitespace-nowrap ${
                isMobile ? "block" : "hidden group-hover:block"
              }`}
            >
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
