import { useState, useMemo } from "react";
import {
  Search,
  ChevronDown,
  Code,
  Filter,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  ZapOff,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AppLayout } from "@/components/layout/AppLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AuditEvent {
  seqId: number;
  eventType: string;
  entityId: string;
  aggregateType: "Goal" | "Task" | "Provider" | "Plan" | "Approval";
  createdAt: string;
  payload: Record<string, unknown>;
  metadata: Record<string, unknown>;
  correlationId: string;
  causationId?: string;
  providerId?: string;
  model?: string;
  latencyMs?: number;
  promptTokens?: number;
  completionTokens?: number;
  operator?: string;
  status: "success" | "failure";
}

const mockAuditEvents: AuditEvent[] = [
  {
    seqId: 10012,
    eventType: "AIOffice.TaskCompleted",
    entityId: "task_008",
    aggregateType: "Task",
    createdAt: "2025-01-15T15:45:30Z",
    payload: {
      persona: "Engineer",
      output: "API schema v2.0 generated successfully",
      duration_ms: 4500,
    },
    metadata: {
      userId: "admin",
      source: "executor",
      environment: "production",
    },
    correlationId: "trace_xyz123",
    causationId: "seq_10011",
    providerId: "openai-prod",
    model: "gpt-4o-mini",
    latencyMs: 4200,
    promptTokens: 2840,
    completionTokens: 1250,
    status: "success",
  },
  {
    seqId: 10011,
    eventType: "AIOffice.TaskExecutionStarted",
    entityId: "task_008",
    aggregateType: "Task",
    createdAt: "2025-01-15T15:40:45Z",
    payload: {
      persona: "Engineer",
      instruction: "Design API schema for next gen platform",
      dependencies: ["task_007"],
    },
    metadata: {
      userId: "admin",
      source: "executor",
      environment: "production",
    },
    correlationId: "trace_xyz123",
    causationId: "seq_10010",
    status: "success",
  },
  {
    seqId: 10010,
    eventType: "AIOffice.TaskAssigned",
    entityId: "task_008",
    aggregateType: "Task",
    createdAt: "2025-01-15T15:35:12Z",
    payload: {
      persona: "Engineer",
      assignedAt: "2025-01-15T15:35:12Z",
    },
    metadata: {
      userId: "planner",
      source: "scheduler",
      environment: "production",
    },
    correlationId: "trace_xyz123",
    status: "success",
  },
  {
    seqId: 10009,
    eventType: "AIOffice.LLMInteractionRecorded",
    entityId: "task_008",
    aggregateType: "Task",
    createdAt: "2025-01-15T15:33:45Z",
    payload: {
      request_type: "completion",
      temperature: 0.7,
    },
    metadata: {
      userId: "executor",
      source: "openai-api",
      environment: "production",
    },
    correlationId: "trace_xyz123",
    providerId: "openai-prod",
    model: "gpt-4o-mini",
    latencyMs: 3240,
    promptTokens: 2840,
    completionTokens: 1250,
    status: "success",
  },
  {
    seqId: 10008,
    eventType: "AIOffice.PlanGenerated",
    entityId: "goal_004",
    aggregateType: "Plan",
    createdAt: "2025-01-15T15:30:00Z",
    payload: {
      planner: "gemini-2.5-flash",
      tasksGenerated: 8,
      estimatedDuration: 3600,
    },
    metadata: {
      userId: "admin",
      source: "planner",
      environment: "production",
    },
    correlationId: "trace_xyz123",
    causationId: "seq_10007",
    providerId: "gemini-prod",
    model: "gemini-2.5-flash",
    latencyMs: 2150,
    promptTokens: 1850,
    completionTokens: 890,
    status: "success",
  },
  {
    seqId: 10007,
    eventType: "AIOffice.GoalCreated",
    entityId: "goal_004",
    aggregateType: "Goal",
    createdAt: "2025-01-15T15:28:45Z",
    payload: {
      objective: "Design API schema for next gen platform",
      requestedBy: "admin",
      priority: "high",
    },
    metadata: {
      userId: "admin",
      source: "api",
      environment: "production",
    },
    correlationId: "trace_xyz123",
    status: "success",
  },
  {
    seqId: 10006,
    eventType: "AIOffice.TaskRequiresApproval",
    entityId: "task_015",
    aggregateType: "Approval",
    createdAt: "2025-01-15T14:55:00Z",
    payload: {
      output: "Compliance checklist generated",
      taskId: "task_015",
    },
    metadata: {
      userId: "executor",
      source: "approver",
      environment: "production",
    },
    correlationId: "trace_abc456",
    causationId: "seq_10005",
    status: "success",
  },
  {
    seqId: 10005,
    eventType: "AIOffice.TaskFailed",
    entityId: "task_003",
    aggregateType: "Task",
    createdAt: "2025-01-15T14:30:00Z",
    payload: {
      reason: "Task execution timeout after 5 minutes",
      errorCode: "TIMEOUT_ERROR",
      retriesAttempted: 1,
    },
    metadata: {
      userId: "executor",
      source: "executor",
      environment: "production",
    },
    correlationId: "trace_def789",
    causationId: "seq_10004",
    status: "failure",
  },
  {
    seqId: 10004,
    eventType: "AIOffice.TaskRetried",
    entityId: "task_003",
    aggregateType: "Task",
    createdAt: "2025-01-15T14:25:15Z",
    payload: {
      retryCount: 1,
      maxRetries: 3,
      backoffMs: 5000,
    },
    metadata: {
      userId: "executor",
      source: "retry-handler",
      environment: "production",
    },
    correlationId: "trace_def789",
    causationId: "seq_10003",
    status: "success",
  },
  {
    seqId: 10003,
    eventType: "AIOffice.ProviderFailed",
    entityId: "provider_openai",
    aggregateType: "Provider",
    createdAt: "2025-01-15T14:20:00Z",
    payload: {
      error: "Rate limit exceeded: 429 Too Many Requests",
      providerId: "provider_openai",
    },
    metadata: {
      userId: "system",
      source: "health-check",
      environment: "production",
    },
    correlationId: "trace_ghi012",
    status: "failure",
  },
  {
    seqId: 10002,
    eventType: "AIOffice.CircuitOpened",
    entityId: "provider_gemini",
    aggregateType: "Provider",
    createdAt: "2025-01-15T12:10:00Z",
    payload: {
      failureCount: 5,
      threshold: 5,
      circuitStatus: "open",
    },
    metadata: {
      userId: "system",
      source: "circuit-breaker",
      environment: "production",
    },
    correlationId: "trace_jkl345",
    status: "failure",
  },
  {
    seqId: 10001,
    eventType: "AIOffice.ApprovalGranted",
    entityId: "approval_001",
    aggregateType: "Approval",
    createdAt: "2025-01-15T12:00:00Z",
    payload: {
      feedback: "API schema looks good",
      approvedBy: "admin",
    },
    metadata: {
      userId: "admin",
      source: "approval-api",
      environment: "production",
    },
    correlationId: "trace_mno678",
    causationId: "seq_10000",
    operator: "admin",
    status: "success",
  },
];

function getEventColor(eventType: string): string {
  if (eventType.includes("Failed") || eventType.includes("Opened")) return "text-red-400";
  if (eventType.includes("Completed") || eventType.includes("Granted") || eventType.includes("Closed"))
    return "text-green-400";
  if (eventType.includes("Created") || eventType.includes("Started")) return "text-blue-400";
  if (eventType.includes("Retried") || eventType.includes("Assigned")) return "text-amber-400";
  return "text-slate-400";
}

function getStatusColor(status: "success" | "failure"): string {
  return status === "success"
    ? "bg-green-500/20 text-green-200 border border-green-500/30"
    : "bg-red-500/20 text-red-200 border border-red-500/30";
}

function getAggregateTypeColor(type: string): string {
  switch (type) {
    case "Goal":
      return "bg-blue-500/20 text-blue-200 border border-blue-500/30";
    case "Task":
      return "bg-purple-500/20 text-purple-200 border border-purple-500/30";
    case "Provider":
      return "bg-orange-500/20 text-orange-200 border border-orange-500/30";
    case "Plan":
      return "bg-cyan-500/20 text-cyan-200 border border-cyan-500/30";
    case "Approval":
      return "bg-pink-500/20 text-pink-200 border border-pink-500/30";
    default:
      return "bg-slate-500/20 text-slate-200 border border-slate-500/30";
  }
}

function EventDetailModal({
  event,
  isOpen,
  onClose,
}: {
  event: AuditEvent | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!event) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">Event #{event.seqId}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Event Type</p>
              <p className={`text-sm font-mono font-semibold ${getEventColor(event.eventType)}`}>
                {event.eventType}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Status</p>
              <Badge className={getStatusColor(event.status)}>
                {event.status.toUpperCase()}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Entity</p>
              <p className="text-white font-mono text-sm">{event.entityId}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Aggregate Type</p>
              <Badge className={getAggregateTypeColor(event.aggregateType)}>
                {event.aggregateType}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Correlation ID</p>
              <p className="text-white font-mono text-xs bg-slate-800 p-2 rounded border border-slate-700 break-all">
                {event.correlationId}
              </p>
            </div>
            {event.causationId && (
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Causation ID</p>
                <p className="text-white font-mono text-xs bg-slate-800 p-2 rounded border border-slate-700">
                  {event.causationId}
                </p>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Timestamp</p>
            <p className="text-white">{new Date(event.createdAt).toLocaleString()}</p>
          </div>

          {event.providerId && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2 border-t border-slate-700">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Provider</p>
                <p className="text-white text-sm">{event.providerId}</p>
              </div>
              {event.model && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Model</p>
                  <p className="text-white text-sm font-mono">{event.model}</p>
                </div>
              )}
              {event.latencyMs && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Latency</p>
                  <p className="text-white text-sm">{event.latencyMs}ms</p>
                </div>
              )}
              {event.promptTokens && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Prompt Tokens</p>
                  <p className="text-white text-sm">{event.promptTokens}</p>
                </div>
              )}
              {event.completionTokens && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Completion Tokens</p>
                  <p className="text-white text-sm">{event.completionTokens}</p>
                </div>
              )}
            </div>
          )}

          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Payload</p>
            <pre className="text-white bg-slate-800 p-3 rounded border border-slate-700 text-xs overflow-auto max-h-48">
              {JSON.stringify(event.payload, null, 2)}
            </pre>
          </div>

          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Metadata</p>
            <pre className="text-white bg-slate-800 p-3 rounded border border-slate-700 text-xs overflow-auto max-h-48">
              {JSON.stringify(event.metadata, null, 2)}
            </pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AuditLog() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterAggregate, setFilterAggregate] = useState<string>("all");

  const filteredEvents = useMemo(() => {
    return mockAuditEvents.filter((event) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        event.seqId.toString().includes(query) ||
        event.eventType.toLowerCase().includes(query) ||
        event.entityId.toLowerCase().includes(query) ||
        event.correlationId.toLowerCase().includes(query) ||
        event.providerId?.toLowerCase().includes(query) ||
        event.model?.toLowerCase().includes(query);

      const matchesType = filterType === "all" || event.eventType === filterType;
      const matchesStatus = filterStatus === "all" || event.status === filterStatus;
      const matchesAggregate = filterAggregate === "all" || event.aggregateType === filterAggregate;

      return matchesSearch && matchesType && matchesStatus && matchesAggregate;
    });
  }, [searchQuery, filterType, filterStatus, filterAggregate]);

  const eventTypes = Array.from(new Set(mockAuditEvents.map((e) => e.eventType))).sort();
  const aggregateTypes = Array.from(new Set(mockAuditEvents.map((e) => e.aggregateType))).sort();

  const stats = [
    {
      label: "Total Events",
      value: mockAuditEvents.length.toString(),
      icon: Zap,
      color: "text-blue-400",
    },
    {
      label: "Success",
      value: mockAuditEvents.filter((e) => e.status === "success").length.toString(),
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      label: "Failures",
      value: mockAuditEvents.filter((e) => e.status === "failure").length.toString(),
      icon: AlertCircle,
      color: "text-red-400",
    },
    {
      label: "Last Event",
      value: new Date(mockAuditEvents[0]!.createdAt).toLocaleTimeString(),
      icon: Clock,
      color: "text-slate-400",
    },
  ];

  return (
    <AppLayout>
      <div className="w-full">
        {/* Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-8 py-6">
          <h1 className="text-3xl font-bold text-white">Audit Log</h1>
          <p className="text-slate-400 mt-1">
            View the complete event-sourced audit trail of your system
          </p>
        </div>

        {/* Stats and Content */}
        <div className="p-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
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

          {/* Search and Filters */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <Input
                type="text"
                placeholder="Search by seq id, event type, entity id, correlation id..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-slate-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Filter by Event Type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Event Types</SelectItem>
                  {eventTypes.map((type) => (
                    <SelectItem key={type} value={type} className="text-white">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="success" className="text-white">
                    Success
                  </SelectItem>
                  <SelectItem value="failure" className="text-white">
                    Failure
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterAggregate} onValueChange={setFilterAggregate}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Filter by Type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Types</SelectItem>
                  {aggregateTypes.map((type) => (
                    <SelectItem key={type} value={type} className="text-white">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Events Table */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700 bg-slate-800/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">
                      Event Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">
                      Entity
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">
                      Correlation
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">
                      Time
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-slate-400">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.length > 0 ? (
                    filteredEvents.map((event) => (
                      <tr
                        key={event.seqId}
                        className="border-b border-slate-700 hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="px-4 py-3 text-sm font-mono text-slate-300">
                          {event.seqId}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`font-mono font-semibold ${getEventColor(event.eventType)}`}>
                            {event.eventType.split(".")[1]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-slate-300">
                          {event.entityId}
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={getAggregateTypeColor(event.aggregateType)}>
                            {event.aggregateType}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={getStatusColor(event.status)}>
                            {event.status === "success" ? "✓" : "✗"} {event.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs font-mono text-slate-400 max-w-xs truncate">
                          {event.correlationId}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          {new Date(event.createdAt).toLocaleTimeString()}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedEvent(event);
                              setDetailOpen(true);
                            }}
                            className="text-slate-400 hover:text-slate-200"
                          >
                            <Code className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                        No events found matching your filters
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-400 rounded"></div>
              <span className="text-slate-400">Created/Started</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-400 rounded"></div>
              <span className="text-slate-400">Completed/Granted</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-400 rounded"></div>
              <span className="text-slate-400">Failed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-amber-400 rounded"></div>
              <span className="text-slate-400">Retried/Assigned</span>
            </div>
          </div>
        </div>
      </div>

      {/* Event Detail Modal */}
      <EventDetailModal
        event={selectedEvent}
        isOpen={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelectedEvent(null);
        }}
      />
    </AppLayout>
  );
}
