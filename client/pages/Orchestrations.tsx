import { Link } from "react-router-dom";
import { Plus, TrendingUp, Clock, AlertCircle, CheckCircle, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";

interface OrchestrationCard {
  id: string;
  objective: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "BLOCKED_ON_HUMAN";
  progress: number;
  tasksTotal: number;
  tasksCompleted: number;
  createdAt: string;
  lastUpdated: string;
  provider?: string;
}

const mockOrchestrations: OrchestrationCard[] = [
  {
    id: "goal_001",
    objective: "Research and analyze market trends for Q1 2025",
    status: "RUNNING",
    progress: 65,
    tasksTotal: 6,
    tasksCompleted: 4,
    createdAt: "2025-01-15T10:30:00Z",
    lastUpdated: "2025-01-15T14:25:00Z",
    provider: "OpenAI (gpt-4o-mini)",
  },
  {
    id: "goal_002",
    objective: "Generate comprehensive product documentation",
    status: "COMPLETED",
    progress: 100,
    tasksTotal: 5,
    tasksCompleted: 5,
    createdAt: "2025-01-14T08:00:00Z",
    lastUpdated: "2025-01-14T18:45:00Z",
    provider: "Gemini (2.5-flash)",
  },
  {
    id: "goal_003",
    objective: "Analyze customer feedback and sentiment trends",
    status: "FAILED",
    progress: 40,
    tasksTotal: 7,
    tasksCompleted: 3,
    createdAt: "2025-01-15T12:00:00Z",
    lastUpdated: "2025-01-15T13:30:00Z",
    provider: "OpenAI (gpt-4o-mini)",
  },
  {
    id: "goal_004",
    objective: "Design API schema for next gen platform",
    status: "BLOCKED_ON_HUMAN",
    progress: 50,
    tasksTotal: 8,
    tasksCompleted: 4,
    createdAt: "2025-01-13T09:00:00Z",
    lastUpdated: "2025-01-15T15:00:00Z",
    provider: "Gemini (2.5-flash)",
  },
];

const stats = [
  {
    label: "Total Goals",
    value: "24",
    icon: Zap,
    color: "text-blue-400",
  },
  {
    label: "Running Workflows",
    value: "3",
    icon: Clock,
    color: "text-blue-400",
  },
  {
    label: "Failed Workflows",
    value: "2",
    icon: AlertCircle,
    color: "text-red-400",
  },
  {
    label: "Pending Approvals",
    value: "1",
    icon: CheckCircle,
    color: "text-purple-400",
  },
];

function getStatusColor(
  status: OrchestrationCard["status"]
): string {
  switch (status) {
    case "PENDING":
      return "bg-amber-500/20 text-amber-200 border border-amber-500/30";
    case "RUNNING":
      return "bg-blue-500/20 text-blue-200 border border-blue-500/30";
    case "COMPLETED":
      return "bg-green-500/20 text-green-200 border border-green-500/30";
    case "FAILED":
      return "bg-red-500/20 text-red-200 border border-red-500/30";
    case "BLOCKED_ON_HUMAN":
      return "bg-purple-500/20 text-purple-200 border border-purple-500/30";
    default:
      return "";
  }
}

function getStatusLabel(status: OrchestrationCard["status"]): string {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "RUNNING":
      return "Running";
    case "COMPLETED":
      return "Completed";
    case "FAILED":
      return "Failed";
    case "BLOCKED_ON_HUMAN":
      return "Approval Needed";
    default:
      return "";
  }
}

export default function Orchestrations() {
  return (
    <AppLayout>
      <div className="w-full">
        {/* Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white">Orchestrations</h1>
              <p className="text-slate-400 mt-1">
                Monitor and manage AI workflow goals
              </p>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
              <Plus className="w-4 h-4" />
              Create Goal
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-slate-400 text-sm font-medium">
                        {stat.label}
                      </p>
                      <p className={`text-2xl font-bold mt-1 ${stat.color}`}>
                        {stat.value}
                      </p>
                    </div>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Goals Grid */}
        <div className="p-8">
          <div className="grid grid-cols-1 gap-4">
            {mockOrchestrations.map((goal) => (
              <Link
                key={goal.id}
                to={`/goal/${goal.id}`}
                className="group bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-blue-500/50 hover:bg-slate-800/80 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-white group-hover:text-blue-300 transition-colors">
                          {goal.objective}
                        </h3>
                        <p className="text-xs monospace text-slate-500 mt-1">
                          {goal.id}
                        </p>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`status-badge ml-4 flex-shrink-0 ${getStatusColor(
                      goal.status
                    )}`}
                  >
                    {getStatusLabel(goal.status)}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">Progress</span>
                    <span className="text-xs font-medium text-slate-300">
                      {goal.tasksCompleted}/{goal.tasksTotal} tasks
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        goal.status === "COMPLETED"
                          ? "bg-green-500"
                          : goal.status === "FAILED"
                            ? "bg-red-500"
                            : goal.status === "BLOCKED_ON_HUMAN"
                              ? "bg-purple-500"
                              : goal.status === "RUNNING"
                                ? "bg-blue-500"
                                : "bg-amber-500"
                      }`}
                      style={{ width: `${goal.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-4">
                    <span>
                      Created: {new Date(goal.createdAt).toLocaleString()}
                    </span>
                    <span>
                      Updated: {new Date(goal.lastUpdated).toLocaleString()}
                    </span>
                  </div>
                  <span className="text-slate-500">{goal.provider}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
