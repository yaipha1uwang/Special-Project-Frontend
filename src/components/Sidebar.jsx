import {
  LayoutDashboard,
  BookOpen,
  CheckSquare,
  BarChart3,
  MessageSquare,
  Timer,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import useUser from "@/utils/useUser";

export default function Sidebar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { data: user } = useUser();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Subjects", href: "/subjects", icon: BookOpen },
    { name: "Tasks", href: "/tasks", icon: CheckSquare },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "AI Chat", href: "/chat", icon: MessageSquare },
    { name: "Pomodoro", href: "/pomodoro", icon: Timer },
  ];

  const getCurrentPath = () => {
    if (typeof window !== "undefined") {
      return window.location.pathname;
    }
    return "";
  };

  const isActive = (href) => getCurrentPath() === href;

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-2xl bg-white dark:bg-[#1E1E1E] border border-[#E0E0E0] dark:border-[#404040] shadow-lg"
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white dark:bg-[#1E1E1E] border-r border-[#E0E0E0] dark:border-[#404040] flex flex-col transition-transform duration-300 z-40 ${isMobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
          }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-[#E0E0E0] dark:border-[#404040]">
          <h1 className="text-2xl font-bold text-[#0D0D0D] dark:text-white font-instrument-serif">
            CogniX
          </h1>
          <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mt-1">
            Think smart think big
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-150 ${active
                      ? "bg-[#8B70F6] text-white"
                      : "text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#F5F4F0] dark:hover:bg-[#262626]"
                    }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </a>
              );
            })}
          </div>
        </nav>

        {/* User profile */}
        <div className="p-4 border-t border-[#E0E0E0] dark:border-[#404040]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#8B70F6] flex items-center justify-center text-white font-semibold">
              {user?.name?.[0]?.toUpperCase() ||
                user?.email?.[0]?.toUpperCase() ||
                "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#0D0D0D] dark:text-white truncate">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-[#6F6E6B] dark:text-[#B0B0B0] truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <a
              href="/settings"
              className="flex items-center gap-3 px-4 py-2 rounded-2xl text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-all duration-150"
            >
              <Settings size={18} />
              <span className="text-sm font-medium">Settings</span>
            </a>
            <a
              href="/account/logout"
              className="flex items-center gap-3 px-4 py-2 rounded-2xl text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-all duration-150"
            >
              <LogOut size={18} />
              <span className="text-sm font-medium">Sign Out</span>
            </a>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
