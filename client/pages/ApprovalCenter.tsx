import { useState } from "react";
import { CheckCircle, XCircle, ChevronDown, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface ApprovalTask {
  id: string;
  goalId: string;
  goalObjective: string;
  persona: string;
  taskId: string;
  status: string;
  outputResult: Record<string, unknown>;
  createdAt: string;
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
}

const mockApprovalTasks: ApprovalTask[] = [
  {
    id: "approval_001",
    goalId: "goal_004",
    goalObjective: "Design API schema for next gen platform",
    persona: "Engineer",
    taskId: "task_008",
    status: "BLOCKED_ON_HUMAN",
    outputResult: {
      apiVersion: "v2.0",
      endpoints: [
        {
          path: "/api/goals",
          methods: ["GET", "POST"],
          description: "Goal management endpoints",
        },
        {
          path: "/api/goals/{id}/tasks",
          methods: ["GET"],
          description: "Get tasks for a goal",
        },
      ],
      authentication: "Bearer token (JWT)",
      rateLimit: "1000 requests/minute",
    },
    createdAt: "2025-01-15T14:30:00Z",
    provider: "OpenAI",
    model: "gpt-4o-mini",
    promptTokens: 2840,
    completionTokens: 1250,
  },
  {
    id: "approval_002",
    goalId: "goal_005",
    goalObjective: "Create compliance checklist for data handling",
    persona: "Validator",
    taskId: "task_015",
    status: "BLOCKED_ON_HUMAN",
    outputResult: {
      checklist: [
        "Data encryption at rest",
        "Data encryption in transit",
        "Access control policies",
        "Audit logging enabled",
        "Data retention policy",
      ],
      complianceFrameworks: ["GDPR", "CCPA", "SOC 2"],
      recommendations: ["Implement multi-factor authentication"],
    },
    createdAt: "2025-01-15T13:45:00Z",
    provider: "Gemini",
    model: "gemini-2.5-flash",
    promptTokens: 1950,
    completionTokens: 850,
  },
  {
    id: "approval_003",
    goalId: "goal_006",
    goalObjective: "Generate technical architecture proposal",
    persona: "Architect",
    taskId: "task_022",
    status: "BLOCKED_ON_HUMAN",
    outputResult: {
      architecture: "Microservices with event-driven async messaging",
      components: ["API Gateway", "Service Mesh", "Event Bus", "Data Lake"],
      technologies: ["Kubernetes", "PostgreSQL", "RabbitMQ", "Elasticsearch"],
      estimatedCost: "$15,000/month",
      deploymentTimeline: "6 weeks",
    },
    createdAt: "2025-01-15T11:20:00Z",
    provider: "OpenAI",
    model: "gpt-4o-mini",
    promptTokens: 3200,
    completionTokens: 1680,
  },
];

export default function ApprovalCenter() {
  const [tasks, setTasks] = useState<ApprovalTask[]>(mockApprovalTasks);
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [rejectingTaskId, setRejectingTaskId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const { toast } = useToast();

  const handleApprove = (taskId: string) => {
    setTasks(tasks.filter((t) => t.id !== taskId));
    toast({
      title: "Approved",
      description: `Task ${taskId} has been approved and will continue execution.`,
    });
  };

  const handleRejectOpen = (taskId: string) => {
    setRejectingTaskId(taskId);
  };

  const handleRejectSubmit = () => {
    if (rejectReason.trim()) {
      setTasks(tasks.filter((t) => t.id !== rejectingTaskId));
      toast({
        title: "Rejected",
        description: `Task ${rejectingTaskId} has been rejected with feedback.`,
      });
      setRejectingTaskId(null);
      setRejectReason("");
    }
  };

  const isEmpty = tasks.length === 0;

  return (
    <AppLayout>
      <div className="w-full">
        {/* Header */}
        <div className="bg-slate-800 border-b border-slate-700 px-8 py-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Approval Center</h1>
            <p className="text-slate-400 mt-1">
              Review and manage tasks awaiting human approval
            </p>
          </div>

          {/* Queue Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Pending Approvals</p>
              <p className="text-2xl font-bold text-purple-300">{tasks.length}</p>
            </div>

            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Oldest Task</p>
              {!isEmpty && (
                <p className="text-sm font-mono text-slate-300">
                  {new Date(tasks[tasks.length - 1].createdAt).toLocaleTimeString()}
                </p>
              )}
              {isEmpty && <p className="text-sm text-slate-500">—</p>}
            </div>

            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Total Personas</p>
              <p className="text-sm font-mono text-slate-300">
                {new Set(tasks.map((t) => t.persona)).size} unique
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {isEmpty ? (
            // Empty State
            <div className="flex flex-col items-center justify-center py-20">
              <div className="mb-4 inline-flex items-center justify-center w-16 h-16 bg-green-500/20 border border-green-500/30 rounded-full">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Queue is Clear</h2>
              <p className="text-slate-400 text-center max-w-md">
                No tasks are waiting for approval. All tasks are either completed or
                in progress.
              </p>
            </div>
          ) : (
            // Approval Queue
            <div className="space-y-4">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-purple-500/50 transition-colors"
                >
                  {/* Summary Row */}
                  <button
                    onClick={() =>
                      setExpandedTask(expandedTask === task.id ? null : task.id)
                    }
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-700/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-2.5 h-2.5 bg-purple-500 rounded-full"></div>
                        <h3 className="text-base font-semibold text-white">
                          {task.goalObjective}
                        </h3>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-400">
                        <span className="monospace">Goal: {task.goalId}</span>
                        <span className="monospace">Task: {task.taskId}</span>
                        <span className="bg-slate-700/50 px-2 py-1 rounded text-xs">
                          {task.persona}
                        </span>
                        <span>
                          {new Date(task.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 transition-transform flex-shrink-0 ml-4 ${
                        expandedTask === task.id ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Expanded Details */}
                  {expandedTask === task.id && (
                    <>
                      <div className="border-t border-slate-700 px-6 py-4 bg-slate-900/50 space-y-6">
                        {/* Output Result */}
                        <div>
                          <p className="text-sm font-bold text-slate-400 mb-3">
                            Output Result
                          </p>
                          <pre className="text-xs bg-slate-950 px-4 py-3 rounded border border-slate-700 text-slate-300 overflow-x-auto max-h-64">
                            {JSON.stringify(task.outputResult, null, 2)}
                          </pre>
                        </div>

                        {/* Provider & Model Info */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs font-bold text-slate-400 mb-2">
                              Provider & Model
                            </p>
                            <div className="text-sm text-slate-300 space-y-1">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Provider:</span>
                                <span className="font-mono">{task.provider}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Model:</span>
                                <span className="font-mono">{task.model}</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-slate-400 mb-2">
                              Token Usage
                            </p>
                            <div className="text-sm text-slate-300 space-y-1">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Prompt:</span>
                                <span className="font-mono">
                                  {task.promptTokens.toLocaleString()}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Completion:</span>
                                <span className="font-mono">
                                  {task.completionTokens.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-4 border-t border-slate-700">
                          <Button
                            onClick={() => handleApprove(task.id)}
                            className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => handleRejectOpen(task.id)}
                            variant="outline"
                            className="flex-1 gap-2"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      <Dialog open={rejectingTaskId !== null} onOpenChange={(open) => {
        if (!open) {
          setRejectingTaskId(null);
          setRejectReason("");
        }
      }}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Reject Task</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <p className="text-sm text-slate-400 mb-2">Feedback/Rejection Reason</p>
              <Textarea
                placeholder="Explain why this task output is being rejected. This feedback will be logged in the audit trail."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 resize-none"
                rows={6}
              />
            </div>

            {rejectReason.trim() && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-200">
                  The task will be marked as rejected and the orchestration will be notified.
                </p>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setRejectingTaskId(null);
                  setRejectReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleRejectSubmit}
                disabled={!rejectReason.trim()}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reject with Feedback
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
