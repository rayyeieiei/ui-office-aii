import { useState } from "react";
import { AlertCircle, CheckCircle, Clock, ChevronDown, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Incident {
  id: string;
  title: string;
  errorType: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "acknowledged" | "resolved";
  sourceType: "workflow" | "task" | "provider" | "event";
  sourceId: string;
  sourceName: string;
  errorMessage: string;
  stackTrace?: string;
  retryCount: number;
  maxRetries: number;
  createdAt: string;
  lastUpdated: string;
  resolvedAt?: string;
  affectedCount: number;
}

const mockIncidents: Incident[] = [
  {
    id: "incident_001",
    title: "API Rate Limit Exceeded",
    errorType: "RateLimitError",
    severity: "critical",
    status: "open",
    sourceType: "provider",
    sourceId: "provider_openai",
    sourceName: "OpenAI (gpt-4o-mini)",
    errorMessage: "Rate limit exceeded: 429 Too Many Requests",
    stackTrace: `Error: Rate limit exceeded
    at OpenAIProvider.request (provider.ts:245)
    at processTask (executor.ts:128)
    at Goal.execute (goal.ts:456)`,
    retryCount: 3,
    maxRetries: 5,
    createdAt: "2025-01-15T15:30:00Z",
    lastUpdated: "2025-01-15T15:35:00Z",
    affectedCount: 12,
  },
  {
    id: "incident_002",
    title: "Task Timeout on Market Analysis",
    errorType: "TimeoutError",
    severity: "high",
    status: "acknowledged",
    sourceType: "task",
    sourceId: "task_003",
    sourceName: "Market Trend Analysis",
    errorMessage: "Task execution timeout after 5 minutes",
    retryCount: 1,
    maxRetries: 3,
    createdAt: "2025-01-15T14:15:00Z",
    lastUpdated: "2025-01-15T14:45:00Z",
    affectedCount: 1,
  },
  {
    id: "incident_003",
    title: "Authentication Token Expired",
    errorType: "AuthenticationError",
    severity: "high",
    status: "resolved",
    sourceType: "provider",
    sourceId: "provider_gemini",
    sourceName: "Gemini (2.5-flash)",
    errorMessage: "Authentication token expired or invalid",
    retryCount: 2,
    maxRetries: 3,
    createdAt: "2025-01-15T12:00:00Z",
    lastUpdated: "2025-01-15T12:30:00Z",
    resolvedAt: "2025-01-15T12:30:00Z",
    affectedCount: 4,
  },
  {
    id: "incident_004",
    title: "Invalid JSON Response",
    errorType: "ParseError",
    severity: "medium",
    status: "acknowledged",
    sourceType: "task",
    sourceId: "task_008",
    sourceName: "Documentation Generation",
    errorMessage: "Failed to parse JSON response from provider",
    stackTrace: `Error: Unexpected token } in JSON at position 1245
    at JSON.parse (<anonymous>)
    at parseResponse (response.ts:89)
    at Task.process (task.ts:234)`,
    retryCount: 2,
    maxRetries: 3,
    createdAt: "2025-01-15T13:20:00Z",
    lastUpdated: "2025-01-15T14:00:00Z",
    affectedCount: 2,
  },
  {
    id: "incident_005",
    title: "Insufficient Context Window",
    errorType: "ContextLimitError",
    severity: "medium",
    status: "open",
    sourceType: "workflow",
    sourceId: "goal_003",
    sourceName: "Customer Feedback Analysis",
    errorMessage: "Prompt exceeds maximum context window of 4096 tokens",
    retryCount: 0,
    maxRetries: 1,
    createdAt: "2025-01-15T13:45:00Z",
    lastUpdated: "2025-01-15T13:45:00Z",
    affectedCount: 3,
  },
  {
    id: "incident_006",
    title: "Circuit Breaker Activated",
    errorType: "CircuitBreakerError",
    severity: "low",
    status: "resolved",
    sourceType: "provider",
    sourceId: "provider_gemini",
    sourceName: "Gemini (2.5-flash)",
    errorMessage: "Service circuit breaker opened due to repeated failures",
    retryCount: 1,
    maxRetries: 3,
    createdAt: "2025-01-15T11:00:00Z",
    lastUpdated: "2025-01-15T11:45:00Z",
    resolvedAt: "2025-01-15T11:45:00Z",
    affectedCount: 8,
  },
];

const stats = [
  {
    label: "Total Incidents",
    value: "6",
    icon: AlertCircle,
    color: "text-red-400",
  },
  {
    label: "Open Incidents",
    value: "2",
    icon: Clock,
    color: "text-amber-400",
  },
  {
    label: "Resolved",
    value: "2",
    icon: CheckCircle,
    color: "text-green-400",
  },
  {
    label: "Acknowledged",
    value: "2",
    icon: AlertCircle,
    color: "text-blue-400",
  },
];

function getSeverityColor(severity: Incident["severity"]): string {
  switch (severity) {
    case "critical":
      return "bg-red-500/20 text-red-200 border border-red-500/30";
    case "high":
      return "bg-orange-500/20 text-orange-200 border border-orange-500/30";
    case "medium":
      return "bg-yellow-500/20 text-yellow-200 border border-yellow-500/30";
    case "low":
      return "bg-blue-500/20 text-blue-200 border border-blue-500/30";
  }
}

function getStatusColor(status: Incident["status"]): string {
  switch (status) {
    case "open":
      return "bg-red-500/20 text-red-200 border border-red-500/30";
    case "acknowledged":
      return "bg-amber-500/20 text-amber-200 border border-amber-500/30";
    case "resolved":
      return "bg-green-500/20 text-green-200 border border-green-500/30";
  }
}

function IncidentCard({ incident, onView }: { incident: Incident; onView: (incident: Incident) => void }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-white font-semibold">{incident.title}</h3>
            <Badge className={getSeverityColor(incident.severity)}>
              {incident.severity.charAt(0).toUpperCase() + incident.severity.slice(1)}
            </Badge>
            <Badge className={getStatusColor(incident.status)}>
              {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
            </Badge>
          </div>
          <p className="text-sm text-slate-400 mb-2">{incident.errorMessage}</p>
          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <span>Type: <span className="text-slate-300">{incident.errorType}</span></span>
            <span>Source: <span className="text-slate-300">{incident.sourceName}</span></span>
            <span>Affected: <span className="text-slate-300">{incident.affectedCount} goal(s)</span></span>
            <span>Retries: <span className="text-slate-300">{incident.retryCount}/{incident.maxRetries}</span></span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onView(incident)}
          className="text-slate-400 hover:text-slate-200"
        >
          <Eye className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-700">
        <span>Created: {new Date(incident.createdAt).toLocaleString()}</span>
        <span>Updated: {new Date(incident.lastUpdated).toLocaleString()}</span>
      </div>
    </div>
  );
}

function IncidentDetailModal({
  incident,
  isOpen,
  onClose,
  onAction,
}: {
  incident: Incident | null;
  isOpen: boolean;
  onClose: () => void;
  onAction: (action: string) => void;
}) {
  if (!incident) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-white">{incident.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Severity</p>
              <Badge className={getSeverityColor(incident.severity)}>
                {incident.severity.toUpperCase()}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Status</p>
              <Badge className={getStatusColor(incident.status)}>
                {incident.status.toUpperCase()}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Error Type</p>
              <p className="text-white">{incident.errorType}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Source</p>
              <p className="text-white">{incident.sourceName}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Error Message</p>
            <p className="text-white bg-slate-800 p-3 rounded border border-slate-700">
              {incident.errorMessage}
            </p>
          </div>

          {incident.stackTrace && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Stack Trace</p>
              <pre className="text-white bg-slate-800 p-3 rounded border border-slate-700 text-xs overflow-auto max-h-48">
                {incident.stackTrace}
              </pre>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-700">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Retries</p>
              <p className="text-white">{incident.retryCount} / {incident.maxRetries}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Affected Goals</p>
              <p className="text-white">{incident.affectedCount}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Created At</p>
              <p className="text-white text-sm">{new Date(incident.createdAt).toLocaleString()}</p>
            </div>
          </div>

          {incident.resolvedAt && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Resolved At</p>
              <p className="text-white">{new Date(incident.resolvedAt).toLocaleString()}</p>
            </div>
          )}

          <div className="flex gap-2 pt-4 border-t border-slate-700">
            {incident.status === "open" && (
              <>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => onAction("acknowledge")}
                >
                  Acknowledge
                </Button>
                {incident.retryCount < incident.maxRetries && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => onAction("retry")}
                  >
                    Retry
                  </Button>
                )}
              </>
            )}
            {incident.status === "acknowledged" && (
              <Button
                size="sm"
                className="flex-1"
                onClick={() => onAction("resolve")}
              >
                Mark Resolved
              </Button>
            )}
            {incident.status !== "resolved" && (
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => onAction("ignore")}
              >
                Ignore
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="flex-1"
              onClick={onClose}
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Incidents() {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleViewIncident = (incident: Incident) => {
    setSelectedIncident(incident);
    setDetailOpen(true);
  };

  const handleAction = (action: string) => {
    let message = "";
    switch (action) {
      case "acknowledge":
        message = "Incident acknowledged";
        break;
      case "resolve":
        message = "Incident marked as resolved";
        break;
      case "retry":
        message = "Retrying incident task...";
        break;
      case "ignore":
        message = "Incident ignored";
        break;
    }

    toast({
      title: "Success",
      description: message,
    });

    setDetailOpen(false);
  };

  const openIncidents = mockIncidents.filter((i) => i.status === "open");
  const acknowledgedIncidents = mockIncidents.filter((i) => i.status === "acknowledged");
  const resolvedIncidents = mockIncidents.filter((i) => i.status === "resolved");

  return (
    <AppLayout>
      <div className="w-full">
        {/* Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-8 py-6">
          <h1 className="text-3xl font-bold text-white">Incidents</h1>
          <p className="text-slate-400 mt-1">
            Track failures, errors, and incidents across your orchestrations
          </p>
        </div>

        {/* Stats and Content */}
        <div className="p-8">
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

          {/* Incident Sections */}
          <div className="space-y-6">
          {/* Open Incidents */}
          {openIncidents.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">
                Open Incidents ({openIncidents.length})
              </h2>
              <div className="space-y-3">
                {openIncidents.map((incident) => (
                  <IncidentCard
                    key={incident.id}
                    incident={incident}
                    onView={handleViewIncident}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Acknowledged Incidents */}
          {acknowledgedIncidents.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">
                Acknowledged ({acknowledgedIncidents.length})
              </h2>
              <div className="space-y-3">
                {acknowledgedIncidents.map((incident) => (
                  <IncidentCard
                    key={incident.id}
                    incident={incident}
                    onView={handleViewIncident}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Resolved Incidents */}
          {resolvedIncidents.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">
                Resolved ({resolvedIncidents.length})
              </h2>
              <div className="space-y-3">
                {resolvedIncidents.map((incident) => (
                  <IncidentCard
                    key={incident.id}
                    incident={incident}
                    onView={handleViewIncident}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        </div>
      </div>

      {/* Detail Modal */}
      <IncidentDetailModal
        incident={selectedIncident}
        isOpen={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelectedIncident(null);
        }}
        onAction={handleAction}
      />
    </AppLayout>
  );
}
