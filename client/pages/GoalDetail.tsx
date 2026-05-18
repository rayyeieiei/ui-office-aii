import { useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronDown,
  Clock,
  Zap,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import { useState } from "react";

interface Event {
  id: string;
  type: string;
  timestamp: string;
  data: Record<string, unknown>;
  error?: string;
}

interface Task {
  id: string;
  persona: string;
  status: string;
  instruction: string;
  input?: string;
  output?: string;
  latency?: number;
  tokens?: { prompt: number; completion: number };
  retries?: number;
  maxRetries?: number;
  error?: string;
}

const mockGoal = {
  id: "goal_001",
  objective: "Research and analyze market trends for Q1 2025",
  status: "RUNNING",
  createdAt: "2025-01-15T10:30:00Z",
  tokenUsage: {
    total: 45320,
    input: 28400,
    output: 16920,
  },
  provider: "OpenAI",
  model: "gpt-4o-mini",
  avgLatency: 2340,
};

const mockTasks: Task[] = [
  {
    id: "task_001",
    persona: "Researcher",
    status: "COMPLETED",
    instruction: "Research current market conditions and competitor landscape",
    input: "Q1 2025 market analysis",
    output: JSON.stringify({
      competitors: ["Company A", "Company B"],
      marketSize: "$12.4B",
      trends: ["AI adoption", "Cloud migration"],
    }),
    latency: 3200,
    tokens: { prompt: 2100, completion: 1850 },
    retries: 0,
    maxRetries: 3,
  },
  {
    id: "task_002",
    persona: "Analyst",
    status: "COMPLETED",
    instruction: "Analyze collected data and identify key insights",
    input: "Research output from Researcher",
    output: JSON.stringify({
      insights: ["Market growing at 25% YoY", "Consolidation expected"],
      confidence: 0.92,
    }),
    latency: 2100,
    tokens: { prompt: 1200, completion: 890 },
    retries: 1,
    maxRetries: 3,
  },
  {
    id: "task_003",
    persona: "Synthesizer",
    status: "RUNNING",
    instruction: "Synthesize insights into comprehensive report",
    input: "Analysis from Analyst",
    latency: 1200,
    tokens: { prompt: 800, completion: 400 },
    retries: 0,
    maxRetries: 3,
  },
  {
    id: "task_004",
    persona: "Engineer",
    status: "PENDING",
    instruction: "Generate implementation recommendations",
    input: "Synthesized report",
    retries: 0,
    maxRetries: 3,
  },
  {
    id: "task_005",
    persona: "Validator",
    status: "PENDING",
    instruction: "Validate all output against quality standards",
    input: "Engineering recommendations",
    retries: 0,
    maxRetries: 3,
  },
];

const mockEvents: Event[] = [
  {
    id: "evt_001",
    type: "AIOffice.GoalCreated",
    timestamp: "2025-01-15T10:30:00Z",
    data: { goalId: "goal_001", objective: mockGoal.objective },
  },
  {
    id: "evt_002",
    type: "AIOffice.PlanGenerated",
    timestamp: "2025-01-15T10:30:45Z",
    data: { taskCount: 5, totalTokens: 8000 },
  },
  {
    id: "evt_003",
    type: "AIOffice.TaskCreated",
    timestamp: "2025-01-15T10:31:00Z",
    data: { taskId: "task_001", persona: "Researcher" },
  },
  {
    id: "evt_004",
    type: "AIOffice.TaskAssigned",
    timestamp: "2025-01-15T10:31:15Z",
    data: { taskId: "task_001", provider: "OpenAI", model: "gpt-4o-mini" },
  },
  {
    id: "evt_005",
    type: "AIOffice.LLMInteractionRecorded",
    timestamp: "2025-01-15T10:34:32Z",
    data: {
      taskId: "task_001",
      promptTokens: 2100,
      completionTokens: 1850,
      latency: 3200,
    },
  },
  {
    id: "evt_006",
    type: "AIOffice.TaskCompleted",
    timestamp: "2025-01-15T10:34:45Z",
    data: { taskId: "task_001", status: "SUCCESS" },
  },
  {
    id: "evt_007",
    type: "AIOffice.TaskCreated",
    timestamp: "2025-01-15T10:35:00Z",
    data: { taskId: "task_002", persona: "Analyst" },
  },
  {
    id: "evt_008",
    type: "AIOffice.TaskAssigned",
    timestamp: "2025-01-15T10:35:15Z",
    data: { taskId: "task_002", provider: "OpenAI", model: "gpt-4o-mini" },
  },
];

function getTaskStatusColor(status: string): string {
  switch (status) {
    case "PENDING":
      return "bg-slate-600";
    case "RUNNING":
      return "bg-blue-500 pulse-blue";
    case "COMPLETED":
      return "bg-green-500";
    case "FAILED":
      return "bg-red-500";
    case "BLOCKED_ON_HUMAN":
      return "bg-purple-500";
    default:
      return "bg-slate-600";
  }
}

function getEventIcon(type: string) {
  if (type.includes("Task")) {
    return <Zap className="w-4 h-4" />;
  }
  if (type.includes("Goal")) {
    return <CheckCircle className="w-4 h-4" />;
  }
  return <Clock className="w-4 h-4" />;
}

export default function GoalDetail() {
  const { id } = useParams<{ id: string }>();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  return (
    <AppLayout>
      <div className="w-full h-full flex flex-col">
        {/* Header */}
        <div className="bg-slate-800 border-b border-slate-700 px-8 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Link to="/">
              <Button variant="outline" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
          </div>

          <div className="mb-4">
            <h1 className="text-2xl font-bold text-white">{mockGoal.objective}</h1>
            <p className="text-sm monospace text-slate-400 mt-1">{id}</p>
          </div>

          {/* Header Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-white">
                  Running
                </span>
              </div>
            </div>

            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Token Usage</p>
              <p className="text-sm font-semibold text-blue-300">
                {mockGoal.tokenUsage.total.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                In: {mockGoal.tokenUsage.input.toLocaleString()} |
                Out: {mockGoal.tokenUsage.output.toLocaleString()}
              </p>
            </div>

            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Avg Latency</p>
              <p className="text-sm font-semibold text-blue-300">
                {mockGoal.avgLatency}ms
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Provider: {mockGoal.provider}
              </p>
            </div>

            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Model</p>
              <p className="text-sm font-semibold text-blue-300">
                {mockGoal.model}
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="flex-1 overflow-hidden flex gap-4 p-8">
          {/* Timeline - Left */}
          <div className="w-80 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-700">
              <h2 className="text-sm font-bold text-white">Event Timeline</h2>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="relative p-4">
                {mockEvents.map((event, idx) => (
                  <div key={event.id} className="mb-4 relative">
                    {/* Timeline line */}
                    {idx < mockEvents.length - 1 && (
                      <div className="absolute left-6 top-10 w-0.5 h-6 bg-slate-700"></div>
                    )}

                    {/* Timeline dot */}
                    <div className="absolute left-3 top-2 w-3 h-3 bg-blue-500 rounded-full border-2 border-slate-800"></div>

                    {/* Content */}
                    <div className="ml-10 bg-slate-700/50 rounded-lg p-3 cursor-pointer hover:bg-slate-700 transition-colors">
                      <button
                        onClick={() =>
                          setExpandedEvent(
                            expandedEvent === event.id ? null : event.id
                          )
                        }
                        className="w-full text-left"
                      >
                        <div className="flex items-start justify-between mb-1">
                          <p className="text-xs font-bold text-blue-300">
                            {event.type.split(".")[1]}
                          </p>
                          <ChevronDown
                            className={`w-3 h-3 text-slate-500 transition-transform ${
                              expandedEvent === event.id ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                        <p className="text-xs text-slate-400">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </p>
                      </button>

                      {expandedEvent === event.id && (
                        <div className="mt-3 pt-3 border-t border-slate-600">
                          <pre className="text-xs bg-slate-900 p-2 rounded text-slate-300 overflow-x-auto max-h-32">
                            {JSON.stringify(event.data, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DAG Canvas - Center */}
          <div className="flex-1 bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-700">
              <h2 className="text-sm font-bold text-white">Task DAG</h2>
            </div>

            <div className="flex-1 overflow-hidden relative bg-gradient-to-br from-slate-900 to-slate-950">
              {/* Simple DAG visualization */}
              <svg
                className="w-full h-full"
                viewBox="0 0 800 600"
                preserveAspectRatio="xMidYMid meet"
              >
                {/* Edges */}
                <line
                  x1="150"
                  y1="100"
                  x2="150"
                  y2="180"
                  stroke="#475569"
                  strokeWidth="2"
                />
                <line
                  x1="150"
                  y1="280"
                  x2="400"
                  y2="360"
                  stroke="#475569"
                  strokeWidth="2"
                />
                <line
                  x1="400"
                  y1="460"
                  x2="650"
                  y2="360"
                  stroke="#475569"
                  strokeWidth="2"
                />
              </svg>

              {/* Task nodes positioned absolutely */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Researcher */}
                <button
                  onClick={() => setSelectedTask(mockTasks[0])}
                  className={`absolute w-32 p-3 rounded-lg border-2 transition-all cursor-pointer pointer-events-auto ${
                    selectedTask?.id === mockTasks[0].id
                      ? "border-blue-400 bg-blue-500/20"
                      : "border-green-500 bg-green-500/20"
                  } hover:border-blue-400`}
                  style={{ left: "80px", top: "60px" }}
                >
                  <div className="text-center">
                    <p className="text-xs font-bold text-white">Researcher</p>
                    <p className="text-xs text-green-200 mt-1">Completed</p>
                  </div>
                </button>

                {/* Analyst */}
                <button
                  onClick={() => setSelectedTask(mockTasks[1])}
                  className={`absolute w-32 p-3 rounded-lg border-2 transition-all cursor-pointer pointer-events-auto ${
                    selectedTask?.id === mockTasks[1].id
                      ? "border-blue-400 bg-blue-500/20"
                      : "border-green-500 bg-green-500/20"
                  } hover:border-blue-400`}
                  style={{ left: "80px", top: "240px" }}
                >
                  <div className="text-center">
                    <p className="text-xs font-bold text-white">Analyst</p>
                    <p className="text-xs text-green-200 mt-1">Completed</p>
                  </div>
                </button>

                {/* Synthesizer */}
                <button
                  onClick={() => setSelectedTask(mockTasks[2])}
                  className={`absolute w-32 p-3 rounded-lg border-2 transition-all cursor-pointer pointer-events-auto ${
                    selectedTask?.id === mockTasks[2].id
                      ? "border-blue-400 bg-blue-500/20"
                      : "border-blue-500 bg-blue-500/30 pulse-blue"
                  } hover:border-blue-400`}
                  style={{ left: "330px", top: "420px" }}
                >
                  <div className="text-center">
                    <p className="text-xs font-bold text-white">Synthesizer</p>
                    <p className="text-xs text-blue-200 mt-1">Running</p>
                  </div>
                </button>

                {/* Engineer */}
                <button
                  onClick={() => setSelectedTask(mockTasks[3])}
                  className={`absolute w-32 p-3 rounded-lg border-2 transition-all cursor-pointer pointer-events-auto ${
                    selectedTask?.id === mockTasks[3].id
                      ? "border-blue-400 bg-blue-500/20"
                      : "border-slate-600 bg-slate-600/20"
                  } hover:border-blue-400`}
                  style={{ left: "580px", top: "420px" }}
                >
                  <div className="text-center">
                    <p className="text-xs font-bold text-white">Engineer</p>
                    <p className="text-xs text-slate-300 mt-1">Pending</p>
                  </div>
                </button>

                {/* Validator */}
                <button
                  onClick={() => setSelectedTask(mockTasks[4])}
                  className={`absolute w-32 p-3 rounded-lg border-2 transition-all cursor-pointer pointer-events-auto ${
                    selectedTask?.id === mockTasks[4].id
                      ? "border-blue-400 bg-blue-500/20"
                      : "border-slate-600 bg-slate-600/20"
                  } hover:border-blue-400`}
                  style={{ left: "580px", top: "240px" }}
                >
                  <div className="text-center">
                    <p className="text-xs font-bold text-white">Validator</p>
                    <p className="text-xs text-slate-300 mt-1">Pending</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Task Details - Right */}
          <div className="w-96 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-700">
              <h2 className="text-sm font-bold text-white">
                {selectedTask
                  ? `${selectedTask.persona} Task Details`
                  : "Select a task"}
              </h2>
            </div>

            {selectedTask ? (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* ID */}
                <div>
                  <p className="text-xs font-bold text-slate-400 mb-2">
                    Task ID
                  </p>
                  <p className="monospace text-xs bg-slate-700/50 px-3 py-2 rounded border border-slate-600 text-slate-300 break-all">
                    {selectedTask.id}
                  </p>
                </div>

                {/* Status */}
                <div>
                  <p className="text-xs font-bold text-slate-400 mb-2">
                    Status
                  </p>
                  <span className={`status-badge ${getTaskStatusColor(selectedTask.status)}`}>
                    {selectedTask.status}
                  </span>
                </div>

                {/* Instructions */}
                <div>
                  <p className="text-xs font-bold text-slate-400 mb-2">
                    Instructions
                  </p>
                  <p className="text-sm text-slate-200">
                    {selectedTask.instruction}
                  </p>
                </div>

                {/* Input Context */}
                {selectedTask.input && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-2">
                      Input
                    </p>
                    <pre className="text-xs bg-slate-700/50 px-3 py-2 rounded border border-slate-600 text-slate-300 overflow-auto max-h-20">
                      {selectedTask.input}
                    </pre>
                  </div>
                )}

                {/* Output */}
                {selectedTask.output && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-2">
                      Output
                    </p>
                    <pre className="text-xs bg-slate-700/50 px-3 py-2 rounded border border-slate-600 text-slate-300 overflow-auto max-h-24">
                      {selectedTask.output}
                    </pre>
                  </div>
                )}

                {/* Metrics */}
                {selectedTask.tokens && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-3">
                      Metrics
                    </p>
                    <div className="space-y-2 text-xs text-slate-300">
                      <div className="flex justify-between">
                        <span>Prompt Tokens</span>
                        <span className="font-mono font-semibold">
                          {selectedTask.tokens.prompt}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completion Tokens</span>
                        <span className="font-mono font-semibold">
                          {selectedTask.tokens.completion}
                        </span>
                      </div>
                      {selectedTask.latency && (
                        <div className="flex justify-between">
                          <span>Latency</span>
                          <span className="font-mono font-semibold">
                            {selectedTask.latency}ms
                          </span>
                        </div>
                      )}
                      {selectedTask.retries !== undefined && (
                        <div className="flex justify-between">
                          <span>Retries</span>
                          <span className="font-mono font-semibold">
                            {selectedTask.retries}/{selectedTask.maxRetries}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                {selectedTask.status === "BLOCKED_ON_HUMAN" && (
                  <div className="flex gap-2 pt-4">
                    <Button className="flex-1 bg-green-600 hover:bg-green-700 text-sm">
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 text-sm"
                    >
                      Reject
                    </Button>
                  </div>
                )}

                {selectedTask.status === "FAILED" && (
                  <div>
                    <Button className="w-full bg-amber-600 hover:bg-amber-700 text-sm">
                      Retry
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-500">
                <p className="text-sm">Click a task node to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
