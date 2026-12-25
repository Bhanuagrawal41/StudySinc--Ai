import { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  Calendar,
  LayoutDashboard,
  Sparkles,
  Settings,
  Leaf,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuth } from "../context/AuthContext";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard, match: (p: string) => p === "/" },
    {
      name: "Study Planner",
      href: "/plans",
      icon: Calendar,
      match: (p: string) => p === "/plans" || p.startsWith("/plan/"),
    },
    { name: "AI Generator", href: "/create", icon: Sparkles, match: (p: string) => p === "/create" },
    { name: "Settings", href: "/settings", icon: Settings, match: (p: string) => p === "/settings" },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const userInitial = user?.email?.[0]?.toUpperCase() || "S";

  const SidebarContent = () => (
    <>
      <div className="px-5 pt-6 pb-5">
        <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="StudySync AI"
            className="w-10 h-10 rounded-2xl object-cover border border-paper-beige shadow-xs"
          />
          <div>
            <span className="block font-headline font-semibold text-lg leading-tight text-on-surface">
              StudySync AI
            </span>
            <span className="block text-xs text-secondary-text">Personal Study Desk</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-1.5">
        {navigation.map((item) => {
          const isActive = item.match(location.pathname);
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                isActive
                  ? "bg-soft-peach text-on-surface font-semibold shadow-2xs"
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                "group flex items-center px-3.5 py-2.5 text-sm rounded-full transition-colors duration-150"
              )}
            >
              <item.icon
                className={cn(
                  isActive ? "text-coral-deep" : "text-secondary-text group-hover:text-on-surface",
                  "flex-shrink-0 mr-3 h-4 w-4"
                )}
                aria-hidden="true"
              />
              <span className="truncate font-label">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 space-y-4">
        {/* Daily Note Card */}
        <div className="rounded-2xl bg-butter-yellow/80 border border-paper-beige p-4">
          <p className="flex items-center gap-1.5 text-xs font-label font-semibold text-on-surface mb-1.5">
            <Leaf className="w-3.5 h-3.5 text-olive-deep" />
            Daily Note
          </p>
          <p className="text-xs leading-relaxed text-on-surface-variant">
            "Progress is progress, no matter how small. Take it one chapter at a time."
          </p>
        </div>

        <div className="pt-3 border-t border-paper-beige flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-sage-green flex items-center justify-center text-olive-deep font-label font-bold text-sm flex-shrink-0">
              {userInitial}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-surface truncate">
                {user?.email || "Scholar"}
              </p>
              <p className="text-[11px] text-secondary-text truncate">Signed in</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="p-2 rounded-full text-secondary-text hover:text-error hover:bg-error-container/60 transition-colors flex-shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-background text-on-background font-body">
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-background border-r border-paper-beige hidden md:flex flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-on-background/25 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-background border-r border-paper-beige flex flex-col z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-on-surface-variant hover:bg-surface-container"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-surface border-b border-paper-beige flex items-center px-4 justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="StudySync AI"
              className="w-8 h-8 rounded-xl object-cover border border-paper-beige"
            />
            <span className="font-headline font-semibold text-lg text-on-surface">StudySync AI</span>
          </Link>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
