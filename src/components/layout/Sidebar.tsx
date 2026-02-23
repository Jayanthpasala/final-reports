import React, { useState } from "react";
import { 
  LayoutDashboard, 
  UploadCloud, 
  FileText, 
  Users, 
  Sparkles, 
  LogOut, 
  Menu, 
  X,
  ChevronRight,
  Settings,
  Store
} from "lucide-react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getFirebaseAuth } from "../../firebase/config";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Sidebar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(true);
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      const auth = getFirebaseAuth();
      await auth.signOut();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "Upload Documents", icon: UploadCloud, path: "/upload" },
    { name: "Reports", icon: FileText, path: "/reports" },
    { name: "AI Insights", icon: Sparkles, path: "/ai-insights", badge: "Soon" },
  ];

  const settingsItems = [
    { name: "User Management", icon: Users, path: "/users" },
    { name: "Outlet Settings", icon: Store, path: "/outlet-settings" },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 rounded-lg bg-white p-2 shadow-md lg:hidden"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 transform bg-zinc-900 text-zinc-400 transition-transform duration-300 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col px-4 py-6">
          {/* Logo */}
          <div className="mb-10 flex items-center gap-3 px-2">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-emerald-500 text-zinc-900 font-bold">
              G
            </div>
            <span className="text-lg font-semibold text-white tracking-tight">
              Finance Command
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-zinc-800 hover:text-white",
                    isActive ? "bg-zinc-800 text-white" : "text-zinc-400"
                  )
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon size={18} />
                  {item.name}
                </div>
                {item.badge && (
                  <span className="rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}

            {/* Settings Group */}
            {role === "owner" && (
              <div className="pt-4">
                <button
                  onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                  className="flex w-full items-center justify-between px-3 py-2 text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-zinc-300"
                >
                  Settings
                  <ChevronRight 
                    size={14} 
                    className={cn("transition-transform", isSettingsOpen && "rotate-90")} 
                  />
                </button>
                
                {isSettingsOpen && (
                  <div className="mt-1 space-y-1">
                    {settingsItems.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-800 hover:text-white",
                            isActive ? "bg-zinc-800 text-white" : "text-zinc-400"
                          )
                        }
                      >
                        <item.icon size={16} />
                        {item.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* User Profile & Logout */}
          <div className="mt-auto border-t border-zinc-800 pt-6">
            <div className="mb-4 flex items-center gap-3 px-2">
              <div className="h-9 w-9 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-300">
                {user?.email?.[0].toUpperCase()}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="truncate text-sm font-medium text-white">
                  {user?.displayName || user?.email?.split("@")[0]}
                </span>
                <span className="truncate text-xs text-zinc-500 capitalize">
                  {role?.replace("_", " ")}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
