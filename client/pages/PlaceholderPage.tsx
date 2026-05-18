import { useLocation, Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";

const PAGE_DESCRIPTIONS: Record<string, { title: string; description: string }> = {
  "/approvals": {
    title: "Approval Center",
    description:
      "Review and manage tasks waiting for human approval in your AI workflows",
  },
  "/providers": {
    title: "Provider Settings",
    description:
      "Configure and monitor your AI provider connections (OpenAI, Gemini, Anthropic)",
  },
  "/incidents": {
    title: "Incidents",
    description:
      "Track failures, errors, and incidents across your orchestrations",
  },
  "/audit": {
    title: "Audit Log",
    description:
      "View the complete event-sourced audit trail of your system",
  },
  "/metrics": {
    title: "Metrics & Observability",
    description:
      "Monitor performance metrics, token usage, and system health",
  },
  "/dlq": {
    title: "Dead Letter Queue",
    description:
      "Review and recover from events that failed to process",
  },
  "/recovery": {
    title: "Replay & Recovery",
    description:
      "Perform event-sourcing operations for system recovery and debugging",
  },
};

export default function PlaceholderPage() {
  const location = useLocation();
  const pageInfo = PAGE_DESCRIPTIONS[location.pathname] || {
    title: "Page",
    description: "This page is coming soon",
  };

  return (
    <AppLayout>
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 p-8">
        <div className="text-center max-w-md">
          <div className="mb-6 inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 border border-blue-500/30 rounded-full">
            <Sparkles className="w-8 h-8 text-blue-400" />
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">
            {pageInfo.title}
          </h1>
          <p className="text-slate-400 mb-8">{pageInfo.description}</p>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mb-8">
            <p className="text-sm text-slate-300 mb-4">
              This page is currently a placeholder. To see the full implementation,
              continue prompting to fill in this page content.
            </p>
            <pre className="text-xs bg-slate-900 px-3 py-2 rounded border border-slate-700 text-slate-400 text-left mb-4 overflow-auto">
              {`Prompt: "Complete the ${pageInfo.title.toLowerCase()} page"`}
            </pre>
          </div>

          <Link to="/">
            <Button className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Orchestrations
            </Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
