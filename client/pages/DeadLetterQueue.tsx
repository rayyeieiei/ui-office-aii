import { useState, useMemo } from "react";
import {
  AlertCircle,
  ChevronDown,
  Code,
  RefreshCw,
  Trash2,
  Eye,
  Play,
  Archive,
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppLayout } from "@/components/layout/AppLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface DLQItem {
  dlqId: string;
  originalSeqId: number;
  entityId: string;
  aggregateType: "Goal" | "Task" | "Provider" | "Plan";
  eventType: string;
  failureReason: string;
  failureType: "provider" | "schema" | "occ" | "projection" | "validation";
  stackTrace: string;
  retryCount: number;
  maxRetries: number;
  payload: Record<string, unknown>;
  metadata: Record<string, unknown>;
  providerId?: string;
  model?: string;
  failedAt: string;
  status: "pending" | "replayed" | "ignored";
}

const mockDLQItems: DLQItem[] = [
  {
    dlqId: "dlq_0024",
    originalSeqId: 9998,
    entityId: "task_015",
    aggregateType: "Task",
    eventType: "AIOffice.TaskCompleted",
    failureReason: "Optimistic concurrency version mismatch - conflict resolution failed after 3 attempts",
    failureType: "occ",
    stackTrace: `Error: Version conflict
    at updateProjection (projection.ts:234)
    at processEvent (handler.ts:156)
    at Relay.process (relay.ts:89)
    Caused by: ConcurrencyError
    at updateTask (store.ts:445)`,
    retryCount: 3,
    maxRetries: 3,
    payload: {
      taskId: "task_015",
      output: "Analysis complete",
      duration_ms: 2500,
      expectedVersion: 5,
      actualVersion: 7,
    },
    metadata: {
      userId: "executor",
      source: "executor",
      environment: "production",
      retryAfter: 5000,
    },
    providerId: "gemini-prod",
    model: "gemini-2.5-flash",
    failedAt: "2025-01-15T15:58:30Z",
    status: "pending",
  },
  {
    dlqId: "dlq_0023",
    originalSeqId: 9997,
    entityId: "goal_003",
    aggregateType: "Goal",
    eventType: "AIOffice.PlanGenerated",
    failureReason: "Invalid task schema from planner - missing required field 'dependencies'",
    failureType: "schema",
    stackTrace: `Error: Schema validation failed
    at validatePlan (validator.ts:78)
    at processPlan (planner.ts:234)
    ZodError: [
      {
        "code": "invalid_type",
        "expected": "array",
        "received": "undefined",
        "path": ["tasks", 2, "dependencies"],
        "message": "Required"
      }
    ]`,
    retryCount: 2,
    maxRetries: 2,
    payload: {
      planner: "gemini-2.5-flash",
      tasksGenerated: 5,
      invalidTasks: [{ index: 2, reason: "missing dependencies" }],
    },
    metadata: {
      userId: "admin",
      source: "planner",
      environment: "production",
    },
    providerId: "gemini-prod",
    model: "gemini-2.5-flash",
    failedAt: "2025-01-15T15:52:15Z",
    status: "pending",
  },
  {
    dlqId: "dlq_0022",
    originalSeqId: 9996,
    entityId: "task_012",
    aggregateType: "Task",
    eventType: "AIOffice.TaskExecutionStarted",
    failureReason: "Provider timeout after 5 retries - Gemini API consistently exceeding 30s SLA",
    failureType: "provider",
    stackTrace: `Error: Timeout exceeded
    at GeminiProvider.request (provider.ts:245)
    at executeTask (executor.ts:128)
    TimeoutError: No response after 30000ms
    Attempted 5 retries with exponential backoff`,
    retryCount: 5,
    maxRetries: 5,
    payload: {
      persona: "Researcher",
      instruction: "Analyze market trends",
      dependencies: ["task_011"],
    },
    metadata: {
      userId: "executor",
      source: "executor",
      environment: "production",
      lastAttemptAt: "2025-01-15T15:50:00Z",
    },
    providerId: "gemini-prod",
    model: "gemini-2.5-flash",
    failedAt: "2025-01-15T15:50:45Z",
    status: "pending",
  },
  {
    dlqId: "dlq_0021",
    originalSeqId: 9995,
    entityId: "provider_openai",
    aggregateType: "Provider",
    eventType: "AIOffice.LLMInteractionRecorded",
    failureReason: "Unexpected payload shape - missing required latency field in telemetry",
    failureType: "validation",
    stackTrace: `Error: Payload validation failed
    at validateTelemetry (telemetry.ts:112)
    at recordInteraction (recorder.ts:89)
    Expected field "latency_ms" but received undefined
    Payload: {"model":"gpt-4o","tokens":2500}`,
    retryCount: 1,
    maxRetries: 3,
    payload: {
      model: "gpt-4o-mini",
      tokens: 2500,
      missingFields: ["latency_ms", "temperature"],
    },
    metadata: {
      userId: "system",
      source: "openai-api",
      environment: "production",
    },
    providerId: "openai-prod",
    model: "gpt-4o-mini",
    failedAt: "2025-01-15T15:45:20Z",
    status: "pending",
  },
  {
    dlqId: "dlq_0020",
    originalSeqId: 9994,
    entityId: "task_009",
    aggregateType: "Task",
    eventType: "AIOffice.TaskFailed",
    failureReason: "CQRS projection reducer panic - state mutation violated invariant",
    failureType: "projection",
    stackTrace: `Error: Projection reducer panic
    at applyEvent (projection.ts:456)
    at reduce (store.ts:234)
    Invariant violation: Cannot complete task that is not in ASSIGNED state
    Current state: FAILED
    Event: TaskCompleted`,
    retryCount: 2,
    maxRetries: 2,
    payload: {
      taskId: "task_009",
      currentState: "FAILED",
      requestedTransition: "TaskCompleted",
      reason: "invalid state transition",
    },
    metadata: {
      userId: "executor",
      source: "executor",
      environment: "production",
    },
    failedAt: "2025-01-15T15:40:00Z",
    status: "replayed",
  },
  {
    dlqId: "dlq_0019",
    originalSeqId: 9993,
    entityId: "goal_001",
    aggregateType: "Goal",
    eventType: "AIOffice.GoalCompleted",
    failureReason: "Poison message - payload contains circular reference in dependencies",
    failureType: "validation",
    stackTrace: `Error: Circular dependency detected
    at validateDAG (dag.ts:178)
    at finalizeGoal (goal.ts:345)
    Cycle detected: task_001 → task_002 → task_003 → task_001`,
    retryCount: 0,
    maxRetries: 1,
    payload: {
      goalId: "goal_001",
      taskDependencies: {
        task_001: ["task_002"],
        task_002: ["task_003"],
        task_003: ["task_001"],
      },
    },
    metadata: {
      userId: "admin",
      source: "api",
      environment: "production",
    },
    failedAt: "2025-01-15T15:35:00Z",
    status: "ignored",
  },
];

function getFailureTypeColor(type: DLQItem["failureType"]): string {
  switch (type) {
    case "provider":
      return "bg-red-500/20 text-red-200 border border-red-500/30";
    case "schema":
      return "bg-amber-500/20 text-amber-200 border border-amber-500/30";
    case "occ":
      return "bg-purple-500/20 text-purple-200 border border-purple-500/30";
    case "projection":
      return "bg-orange-500/20 text-orange-200 border border-orange-500/30";
    case "validation":
      return "bg-blue-500/20 text-blue-200 border border-blue-500/30";
  }
}

function getSeverityColor(failureType: DLQItem["failureType"]): string {
  if (failureType === "provider" || failureType === "projection")
    return "text-red-400";
  if (failureType === "occ" || failureType === "schema")
    return "text-orange-400";
  return "text-amber-400";
}

function getStatusColor(status: DLQItem["status"]): string {
  switch (status) {
    case "pending":
      return "bg-red-500/20 text-red-200 border border-red-500/30";
    case "replayed":
      return "bg-green-500/20 text-green-200 border border-green-500/30";
    case "ignored":
      return "bg-slate-500/20 text-slate-200 border border-slate-500/30";
  }
}

function ReplayInspectorModal({
  item,
  isOpen,
  onClose,
  onAction,
}: {
  item: DLQItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAction: (action: "replay" | "retry" | "ignore" | "archive") => void;
}) {
  if (!item) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">DLQ Inspector #{item.dlqId}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Event Type</p>
              <p className="text-white font-mono text-sm">{item.eventType}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Failure Type</p>
              <Badge className={getFailureTypeColor(item.failureType)}>
                {item.failureType.toUpperCase()}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Entity</p>
              <p className="text-white font-mono text-sm">{item.entityId}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Status</p>
              <Badge className={getStatusColor(item.status)}>
                {item.status.toUpperCase()}
              </Badge>
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Failure Reason</p>
            <p className="text-white bg-slate-800 p-3 rounded border border-slate-700">
              {item.failureReason}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Stack Trace</p>
            <pre className="text-white bg-slate-800 p-3 rounded border border-slate-700 text-xs overflow-auto max-h-48 font-mono">
              {item.stackTrace}
            </pre>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Retry Count</p>
              <p className="text-white">
                {item.retryCount} / {item.maxRetries}
              </p>
            </div>
            {item.providerId && (
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Provider</p>
                <p className="text-white">{item.providerId}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Original Seq ID</p>
              <p className="text-white font-mono">{item.originalSeqId}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Failed At</p>
              <p className="text-white text-sm">
                {new Date(item.failedAt).toLocaleString()}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Payload</p>
            <pre className="text-white bg-slate-800 p-3 rounded border border-slate-700 text-xs overflow-auto max-h-40">
              {JSON.stringify(item.payload, null, 2)}
            </pre>
          </div>

          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Metadata</p>
            <pre className="text-white bg-slate-800 p-3 rounded border border-slate-700 text-xs overflow-auto max-h-40">
              {JSON.stringify(item.metadata, null, 2)}
            </pre>
          </div>

          {item.status === "pending" && (
            <div className="flex gap-2 pt-4 border-t border-slate-700">
              <Button
                size="sm"
                className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                onClick={() => onAction("replay")}
              >
                <RefreshCw className="w-4 h-4" />
                Replay Event
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => onAction("retry")}
              >
                <Play className="w-4 h-4" />
                Retry
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => onAction("ignore")}
              >
                <Archive className="w-4 h-4" />
                Ignore
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function DeadLetterQueue() {
  const [selectedItem, setSelectedItem] = useState<DLQItem | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleInspect = (item: DLQItem) => {
    setSelectedItem(item);
    setInspectorOpen(true);
  };

  const handleAction = (action: "replay" | "retry" | "ignore" | "archive") => {
    let message = "";
    switch (action) {
      case "replay":
        message = "Event replayed successfully";
        break;
      case "retry":
        message = "Event queued for retry";
        break;
      case "ignore":
        message = "Event marked as ignored";
        break;
      case "archive":
        message = "Event archived";
        break;
    }

    toast({
      title: "Success",
      description: message,
    });

    setInspectorOpen(false);
  };

  const stats = [
    {
      label: "Dead Events",
      value: mockDLQItems.length.toString(),
      icon: AlertCircle,
      color: "text-red-400",
    },
    {
      label: "Critical Failures",
      value: mockDLQItems.filter((i) => i.failureType === "provider" || i.failureType === "projection")
        .length.toString(),
      icon: AlertTriangle,
      color: "text-red-500",
    },
    {
      label: "Pending Replay",
      value: mockDLQItems.filter((i) => i.status === "pending").length.toString(),
      icon: Zap,
      color: "text-amber-400",
    },
    {
      label: "Replay Success Rate",
      value: "92%",
      icon: CheckCircle,
      color: "text-green-400",
    },
  ];

  const failureTypeCounts = {
    provider: mockDLQItems.filter((i) => i.failureType === "provider").length,
    schema: mockDLQItems.filter((i) => i.failureType === "schema").length,
    occ: mockDLQItems.filter((i) => i.failureType === "occ").length,
    projection: mockDLQItems.filter((i) => i.failureType === "projection").length,
    validation: mockDLQItems.filter((i) => i.failureType === "validation").length,
  };

  return (
    <AppLayout>
      <div className="w-full">
        {/* Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-8 py-6">
          <h1 className="text-3xl font-bold text-white">Dead Letter Queue</h1>
          <p className="text-slate-400 mt-1">
            Review and recover from events that failed to process
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="space-y-8">
            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-400">{stat.label}</p>
                        <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                      </div>
                      <Icon className={`w-8 h-8 ${stat.color}`} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Failure Type Summary */}
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-6">
              <h2 className="text-sm font-semibold text-slate-400 mb-4">Failure Type Distribution</h2>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="text-center p-3 bg-slate-800/50 rounded">
                  <p className="text-2xl font-bold text-red-400">{failureTypeCounts.provider}</p>
                  <p className="text-xs text-slate-400 mt-1">Provider Failures</p>
                </div>
                <div className="text-center p-3 bg-slate-800/50 rounded">
                  <p className="text-2xl font-bold text-amber-400">{failureTypeCounts.schema}</p>
                  <p className="text-xs text-slate-400 mt-1">Schema Failures</p>
                </div>
                <div className="text-center p-3 bg-slate-800/50 rounded">
                  <p className="text-2xl font-bold text-purple-400">{failureTypeCounts.occ}</p>
                  <p className="text-xs text-slate-400 mt-1">OCC Conflicts</p>
                </div>
                <div className="text-center p-3 bg-slate-800/50 rounded">
                  <p className="text-2xl font-bold text-orange-400">{failureTypeCounts.projection}</p>
                  <p className="text-xs text-slate-400 mt-1">Projection Failures</p>
                </div>
                <div className="text-center p-3 bg-slate-800/50 rounded">
                  <p className="text-2xl font-bold text-blue-400">{failureTypeCounts.validation}</p>
                  <p className="text-xs text-slate-400 mt-1">Validation Failures</p>
                </div>
              </div>
            </div>

            {/* DLQ Card List */}
            <div className="space-y-3">
              {mockDLQItems.map((item) => (
                <div
                  key={item.dlqId}
                  className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden hover:border-slate-600 transition-colors"
                >
                  <div className="px-6 py-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <span
                          className={`inline-block w-3 h-3 rounded-full mt-1 flex-shrink-0 ${
                            item.failureType === "provider" || item.failureType === "projection"
                              ? "bg-red-500"
                              : item.failureType === "occ" || item.failureType === "schema"
                              ? "bg-orange-500"
                              : "bg-amber-500"
                          }`}
                        ></span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="text-sm font-semibold text-white">
                              {item.eventType.split(".")[1]}
                            </span>
                            <Badge className={getFailureTypeColor(item.failureType)}>
                              {item.failureType.toUpperCase()}
                            </Badge>
                            <Badge className={getStatusColor(item.status)}>
                              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-300 mb-2">{item.failureReason}</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-slate-400">
                            <div>
                              <span className="text-slate-500">Entity:</span> {item.entityId}
                            </div>
                            <div>
                              <span className="text-slate-500">Retries:</span> {item.retryCount}/
                              {item.maxRetries}
                            </div>
                            {item.providerId && (
                              <div>
                                <span className="text-slate-500">Provider:</span> {item.providerId}
                              </div>
                            )}
                            <div>
                              <span className="text-slate-500">Failed:</span>{" "}
                              {new Date(item.failedAt).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setExpandedId(expandedId === item.dlqId ? null : item.dlqId);
                        }}
                        className="text-slate-400 hover:text-slate-200 flex-shrink-0"
                      >
                        <ChevronDown
                          className={`w-5 h-5 transition-transform ${
                            expandedId === item.dlqId ? "rotate-180" : ""
                          }`}
                        />
                      </Button>
                    </div>

                    {expandedId === item.dlqId && (
                      <div className="border-t border-slate-700 pt-4 mt-4 space-y-3">
                        <div>
                          <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">
                            Stack Trace
                          </p>
                          <pre className="text-white bg-slate-800 p-3 rounded border border-slate-600 text-xs overflow-auto max-h-40 font-mono">
                            {item.stackTrace}
                          </pre>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 gap-2"
                            onClick={() => handleInspect(item)}
                          >
                            <Eye className="w-4 h-4" />
                            Inspect & Replay
                          </Button>
                          {item.status === "pending" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                handleAction("ignore");
                                setExpandedId(null);
                              }}
                            >
                              <Archive className="w-4 h-4 mr-1" />
                              Ignore
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="bg-slate-800/50 rounded-lg p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-3">Failure Type Legend</p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Badge className={getFailureTypeColor("provider")}>PROVIDER</Badge>
                  <span className="text-slate-400">API/timeout errors</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getFailureTypeColor("schema")}>SCHEMA</Badge>
                  <span className="text-slate-400">Invalid output</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getFailureTypeColor("occ")}>OCC</Badge>
                  <span className="text-slate-400">Concurrency</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getFailureTypeColor("projection")}>PROJECTION</Badge>
                  <span className="text-slate-400">State error</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getFailureTypeColor("validation")}>VALIDATION</Badge>
                  <span className="text-slate-400">Data error</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Replay Inspector Modal */}
      <ReplayInspectorModal
        item={selectedItem}
        isOpen={inspectorOpen}
        onClose={() => {
          setInspectorOpen(false);
          setSelectedItem(null);
        }}
        onAction={handleAction}
      />
    </AppLayout>
  );
}
