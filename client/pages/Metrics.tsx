import { useState } from "react";
import {
  Activity,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Zap,
  BarChart3,
  AlertTriangle,
  Server,
  Users,
  DollarSign,
  Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppLayout } from "@/components/layout/AppLayout";

function getHealthColor(status: "healthy" | "warning" | "failed"): string {
  switch (status) {
    case "healthy":
      return "bg-green-500/20 text-green-200 border border-green-500/30";
    case "warning":
      return "bg-amber-500/20 text-amber-200 border border-amber-500/30";
    case "failed":
      return "bg-red-500/20 text-red-200 border border-red-500/30";
  }
}

function getStatusDot(status: "healthy" | "warning" | "failed"): string {
  switch (status) {
    case "healthy":
      return "bg-green-500";
    case "warning":
      return "bg-amber-500";
    case "failed":
      return "bg-red-500";
  }
}

interface MetricCard {
  label: string;
  value: string;
  change?: string;
  changePositive?: boolean;
  icon: React.ReactNode;
  color: string;
}

export default function Metrics() {
  // System Overview
  const systemMetrics: MetricCard[] = [
    {
      label: "Total Goals",
      value: "1,284",
      change: "+12%",
      changePositive: true,
      icon: <Zap className="w-5 h-5" />,
      color: "text-blue-400",
    },
    {
      label: "Running Workflows",
      value: "12",
      change: "−3",
      changePositive: false,
      icon: <Activity className="w-5 h-5" />,
      color: "text-cyan-400",
    },
    {
      label: "Completed Today",
      value: "847",
      change: "+24%",
      changePositive: true,
      icon: <CheckCircle className="w-5 h-5" />,
      color: "text-green-400",
    },
    {
      label: "Failed Today",
      value: "12",
      change: "+2",
      changePositive: false,
      icon: <AlertCircle className="w-5 h-5" />,
      color: "text-red-400",
    },
    {
      label: "Pending Approvals",
      value: "8",
      change: "+1",
      changePositive: false,
      icon: <Users className="w-5 h-5" />,
      color: "text-purple-400",
    },
    {
      label: "Total Tasks",
      value: "5,240",
      change: "+18%",
      changePositive: true,
      icon: <Gauge className="w-5 h-5" />,
      color: "text-indigo-400",
    },
    {
      label: "Avg Workflow Time",
      value: "2m 43s",
      change: "−12s",
      changePositive: true,
      icon: <Clock className="w-5 h-5" />,
      color: "text-slate-400",
    },
    {
      label: "Active Connections",
      value: "142",
      change: "+8",
      changePositive: true,
      icon: <Server className="w-5 h-5" />,
      color: "text-emerald-400",
    },
  ];

  // Token & Cost Analytics
  const tokenMetrics = {
    promptTokens: "18.5M",
    completionTokens: "12.3M",
    totalTokens: "30.8M",
    tokensPerGoal: 24000,
    estimatedCost: "$89.42",
  };

  const providerTokens = [
    {
      name: "OpenAI (gpt-4o-mini)",
      promptTokens: "10.2M",
      completionTokens: "7.8M",
      cost: "$52.30",
      status: "healthy" as const,
      latency: "1.2s",
      successRate: "99.8%",
      rpm: 48,
    },
    {
      name: "Gemini (2.5-flash)",
      promptTokens: "8.3M",
      completionTokens: "4.5M",
      cost: "$37.12",
      status: "healthy" as const,
      latency: "1.8s",
      successRate: "99.1%",
      rpm: 42,
    },
  ];

  // Persona metrics
  const personaMetrics = [
    {
      name: "Validator",
      successRate: 98.2,
      avgLatency: 1.1,
      tokenUsage: "4.2M",
      retryCount: 8,
      approvalRequests: 42,
      failureCount: 3,
    },
    {
      name: "Researcher",
      successRate: 97.5,
      avgLatency: 2.3,
      tokenUsage: "8.5M",
      retryCount: 15,
      approvalRequests: 6,
      failureCount: 5,
    },
    {
      name: "Engineer",
      successRate: 99.1,
      avgLatency: 1.8,
      tokenUsage: "9.2M",
      retryCount: 12,
      approvalRequests: 18,
      failureCount: 2,
    },
    {
      name: "Analyst",
      successRate: 96.3,
      avgLatency: 2.8,
      tokenUsage: "5.1M",
      retryCount: 22,
      approvalRequests: 24,
      failureCount: 8,
    },
    {
      name: "Synthesizer",
      successRate: 98.7,
      avgLatency: 1.5,
      tokenUsage: "3.8M",
      retryCount: 6,
      approvalRequests: 3,
      failureCount: 1,
    },
  ];

  // Failure metrics
  const failureMetrics = [
    { label: "Total Failures", value: "42", color: "text-red-400" },
    { label: "Plan Failed", value: "5", color: "text-orange-400" },
    { label: "Task Failed", value: "28", color: "text-red-400" },
    { label: "Provider Failures", value: "8", color: "text-amber-400" },
    { label: "OCC Conflicts", value: "1", color: "text-yellow-400" },
    { label: "DLQ Size", value: "2", color: "text-red-500" },
  ];

  // Real-time metrics
  const realtimeMetrics = [
    { label: "Running Tasks", value: "28", color: "text-blue-400" },
    { label: "Tasks/sec", value: "12.4", color: "text-cyan-400" },
    { label: "Events/sec", value: "284", color: "text-emerald-400" },
    { label: "Broadcast Rate", value: "156/s", color: "text-purple-400" },
    { label: "Queue Wait Time", value: "145ms", color: "text-slate-400" },
    { label: "Approval Queue", value: "8", color: "text-pink-400" },
  ];

  // Workflow performance metrics
  const workflowMetrics = [
    { label: "DAG Throughput", value: "18.2 ops/min", trend: "+2.3%" },
    { label: "Retry Rate", value: "3.2%", trend: "−0.8%" },
    { label: "Avg Retry Wait", value: "2.1s", trend: "+0.3s" },
    { label: "Parallelism Utilization", value: "76%", trend: "+4%" },
    { label: "Queue Depth", value: "34 tasks", trend: "+6" },
    { label: "Approval Wait Avg", value: "8.4m", trend: "−1.2m" },
  ];

  return (
    <AppLayout>
      <div className="w-full">
        {/* Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-8 py-6">
          <h1 className="text-3xl font-bold text-white">Metrics & Observability</h1>
          <p className="text-slate-400 mt-1">
            Monitor performance metrics, token usage, and system health
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="space-y-8">
            {/* System Overview */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-400" />
                System Overview
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {systemMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-sm text-slate-400">{metric.label}</p>
                      <span className={`${metric.color}`}>{metric.icon}</span>
                    </div>
                    <p className="text-2xl font-bold text-white mb-1">{metric.value}</p>
                    {metric.change && (
                      <p
                        className={`text-xs font-semibold ${
                          metric.changePositive ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {metric.change}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Token & Cost Analytics */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-yellow-400" />
                Token & Cost Analytics
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                {/* Token Summary */}
                <div className="bg-slate-900 border border-slate-700 rounded-lg p-6">
                  <h3 className="text-sm font-semibold text-slate-400 mb-4">Token Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Prompt Tokens</span>
                      <span className="text-lg font-semibold text-blue-400">
                        {tokenMetrics.promptTokens}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Completion Tokens</span>
                      <span className="text-lg font-semibold text-green-400">
                        {tokenMetrics.completionTokens}
                      </span>
                    </div>
                    <div className="border-t border-slate-700 pt-3 flex justify-between items-center">
                      <span className="text-slate-300 font-semibold">Total Tokens</span>
                      <span className="text-lg font-semibold text-white">
                        {tokenMetrics.totalTokens}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Cost Summary */}
                <div className="bg-slate-900 border border-slate-700 rounded-lg p-6">
                  <h3 className="text-sm font-semibold text-slate-400 mb-4">Cost Estimate</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Tokens per Goal</span>
                      <span className="text-lg font-semibold text-cyan-400">
                        {tokenMetrics.tokensPerGoal.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Today's Cost</span>
                      <span className="text-2xl font-bold text-yellow-400">
                        {tokenMetrics.estimatedCost}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-700">
                      Based on current usage rates
                    </div>
                  </div>
                </div>
              </div>

              {/* Provider Details */}
              <div className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-700 bg-slate-800/50">
                  <h3 className="text-sm font-semibold text-slate-400">Cost by Provider</h3>
                </div>
                <div className="divide-y divide-slate-700">
                  {providerTokens.map((provider) => (
                    <div key={provider.name} className="px-6 py-4 hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-white font-semibold">{provider.name}</p>
                          <div className="flex gap-4 mt-2 text-xs text-slate-400">
                            <span>Latency: {provider.latency}</span>
                            <span>Success: {provider.successRate}</span>
                            <span>RPM: {provider.rpm}</span>
                          </div>
                        </div>
                        <Badge className={getHealthColor(provider.status)}>
                          {provider.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Prompt Tokens</p>
                          <p className="text-white font-semibold">{provider.promptTokens}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Completion</p>
                          <p className="text-white font-semibold">{provider.completionTokens}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Cost</p>
                          <p className="text-yellow-400 font-semibold">{provider.cost}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Persona Analytics */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-400" />
                Persona Analytics
              </h2>
              <div className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-700 bg-slate-800/50">
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400">
                          Persona
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400">
                          Success Rate
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400">
                          Avg Latency
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400">
                          Token Usage
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400">
                          Retries
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400">
                          Approvals
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400">
                          Failures
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {personaMetrics.map((persona) => (
                        <tr
                          key={persona.name}
                          className="border-b border-slate-700 hover:bg-slate-800/50 transition-colors"
                        >
                          <td className="px-6 py-3 text-sm font-semibold text-white">
                            {persona.name}
                          </td>
                          <td className="px-6 py-3 text-sm">
                            <span
                              className={`font-semibold ${
                                persona.successRate > 98 ? "text-green-400" : "text-amber-400"
                              }`}
                            >
                              {persona.successRate}%
                            </span>
                          </td>
                          <td className="px-6 py-3 text-sm text-slate-300">{persona.avgLatency}s</td>
                          <td className="px-6 py-3 text-sm text-slate-300">{persona.tokenUsage}</td>
                          <td className="px-6 py-3 text-sm text-slate-300">{persona.retryCount}</td>
                          <td className="px-6 py-3 text-sm text-slate-300">
                            {persona.approvalRequests}
                          </td>
                          <td className="px-6 py-3 text-sm">
                            <Badge
                              className={
                                persona.failureCount === 0
                                  ? "bg-green-500/20 text-green-200 border border-green-500/30"
                                  : persona.failureCount < 5
                                  ? "bg-amber-500/20 text-amber-200 border border-amber-500/30"
                                  : "bg-red-500/20 text-red-200 border border-red-500/30"
                              }
                            >
                              {persona.failureCount}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Workflow Performance */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-green-400" />
                Workflow Performance
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {workflowMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-4"
                  >
                    <p className="text-sm text-slate-400 mb-2">{metric.label}</p>
                    <div className="flex items-end justify-between">
                      <p className="text-2xl font-bold text-white">{metric.value}</p>
                      <span
                        className={`text-xs font-semibold ${
                          metric.trend.startsWith("+") && !metric.trend.includes("ms")
                            ? metric.label.includes("Retry")
                              ? "text-red-400"
                              : "text-green-400"
                            : metric.trend.startsWith("−") && !metric.trend.includes("ms")
                            ? metric.label.includes("Retry")
                              ? "text-green-400"
                              : "text-red-400"
                            : "text-slate-400"
                        }`}
                      >
                        {metric.trend}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Real-time Execution */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400 animate-pulse" />
                Real-time Execution
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {realtimeMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-4 relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-800/50 to-transparent opacity-0 hover:opacity-100 transition-opacity"></div>
                    <p className="text-sm text-slate-400 mb-2 relative">{metric.label}</p>
                    <p className={`text-3xl font-bold relative ${metric.color}`}>
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Failure & Incident Metrics */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                Failure & Incident Metrics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {failureMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-4"
                  >
                    <p className="text-sm text-slate-400 mb-2">{metric.label}</p>
                    <p className={`text-3xl font-bold ${metric.color}`}>{metric.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Health Summary */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                Provider Health Status
              </h2>
              <div className="bg-slate-900 border border-slate-700 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {providerTokens.map((provider) => (
                    <div key={provider.name} className="border-l-4 border-slate-700 pl-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-3 h-3 rounded-full ${getStatusDot(provider.status)}`}></div>
                        <h3 className="font-semibold text-white">{provider.name}</h3>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Status</span>
                          <Badge className={getHealthColor(provider.status)}>
                            {provider.status.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Latency</span>
                          <span className="text-white font-semibold">{provider.latency}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Success Rate</span>
                          <span className="text-green-400 font-semibold">{provider.successRate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Requests/min</span>
                          <span className="text-white font-semibold">{provider.rpm}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer info */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="text-xs text-slate-400">
                  Last updated: {new Date().toLocaleTimeString()}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-400 hover:text-slate-200"
                  onClick={() => window.location.reload()}
                >
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
