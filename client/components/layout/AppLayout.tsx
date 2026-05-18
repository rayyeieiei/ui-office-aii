import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  Settings,
  AlertTriangle,
  FileText,
  BarChart3,
  Trash2,
  RotateCw,
  ChevronRight,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  {
    label: "Orchestrations",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Approval Center",
    href: "/approvals",
    icon: CheckSquare,
  },
  {
    label: "Provider Settings",
    href: "/providers",
    icon: Settings,
  },
  {
    label: "Incidents",
    href: "/incidents",
    icon: AlertTriangle,
  },
  {
    label: "Audit Log",
    href: "/audit",
    icon: FileText,
  },
  {
    label: "Metrics",
    href: "/metrics",
    icon: BarChart3,
  },
  {
    label: "Dead Letter Queue",
    href: "/dlq",
    icon: Trash2,
  },
  {
    label: "Replay & Recovery",
    href: "/recovery",
    icon: RotateCw,
  },
];

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-950">
      {/* Dark Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col overflow-hidden">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white">AI Office</span>
              <span className="text-xs text-slate-400">OS</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              const approvalBadge = item.label === "Approval Center" ? "3" : null;

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-500/20 text-blue-300"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-300"
                  )}
                >
                  <div className="flex items-center gap-2 flex-1">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {approvalBadge && (
                    <span className="px-2 py-0.5 bg-red-500/30 text-red-200 text-xs rounded-full font-semibold">
                      {approvalBadge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* System Status */}
        <div className="px-3 py-4 border-t border-slate-800">
          <div className="px-3 py-3 bg-slate-800/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-slate-300">
                SYSTEM LIVE
              </span>
            </div>
            <p className="text-xs text-slate-500">Connected to live stream</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-950">
        {children}
      </main>
    </div>
  );
}
