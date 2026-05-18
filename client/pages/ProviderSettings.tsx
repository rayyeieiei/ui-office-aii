import { useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  MoreHorizontal,
  RotateCw,
  CheckCircle,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface Provider {
  id: string;
  type: "OpenAI" | "Gemini" | "Anthropic" | "Mock";
  model: string;
  apiKey: string;
  masked: string;
  enabled: boolean;
  priority: number;
  rpmLimit: number;
  dailyQuota: number;
  healthStatus: "healthy" | "degraded" | "unhealthy";
  circuitStatus: "closed" | "open" | "half-open";
  totalRequests: number;
  totalFailures: number;
  lastError?: string;
  lastSuccessTime?: string;
  lastFailureTime?: string;
}

const mockProviders: Provider[] = [
  {
    id: "provider_001",
    type: "OpenAI",
    model: "gpt-4o-mini",
    apiKey: "sk_live_...",
    masked: "sk_live_••••••••••••••••••••••••••••••••",
    enabled: true,
    priority: 1,
    rpmLimit: 3500,
    dailyQuota: 50000,
    healthStatus: "healthy",
    circuitStatus: "closed",
    totalRequests: 12450,
    totalFailures: 23,
    lastSuccessTime: "2025-01-15T15:32:00Z",
    lastFailureTime: "2025-01-15T14:15:00Z",
  },
  {
    id: "provider_002",
    type: "Gemini",
    model: "gemini-2.5-flash",
    apiKey: "AIzaSy...",
    masked: "AIzaSy••••••••••••••••••••••••••••••••••••••",
    enabled: true,
    priority: 2,
    rpmLimit: 6000,
    dailyQuota: 100000,
    healthStatus: "healthy",
    circuitStatus: "closed",
    totalRequests: 8920,
    totalFailures: 5,
    lastSuccessTime: "2025-01-15T15:35:00Z",
    lastFailureTime: "2025-01-15T12:45:00Z",
  },
  {
    id: "provider_003",
    type: "Anthropic",
    model: "claude-3-5-sonnet",
    apiKey: "sk-ant-v1-...",
    masked: "sk-ant-v1-••••••••••••••••••••••••••••••••",
    enabled: false,
    priority: 3,
    rpmLimit: 5000,
    dailyQuota: 75000,
    healthStatus: "degraded",
    circuitStatus: "half-open",
    totalRequests: 2340,
    totalFailures: 145,
    lastError: "Connection timeout on last 3 requests",
    lastSuccessTime: "2025-01-15T08:20:00Z",
    lastFailureTime: "2025-01-15T15:00:00Z",
  },
  {
    id: "provider_004",
    type: "Mock",
    model: "mock-fast",
    apiKey: "mock_key",
    masked: "mock_key••••••••",
    enabled: true,
    priority: 4,
    rpmLimit: 10000,
    dailyQuota: 1000000,
    healthStatus: "healthy",
    circuitStatus: "closed",
    totalRequests: 50000,
    totalFailures: 0,
    lastSuccessTime: "2025-01-15T15:37:00Z",
  },
];

const PROVIDER_TYPES = ["OpenAI", "Gemini", "Anthropic", "Mock"];
const MODELS_BY_TYPE: Record<string, string[]> = {
  OpenAI: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"],
  Gemini: ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-1.5-pro"],
  Anthropic: ["claude-3-5-sonnet", "claude-3-5-haiku", "claude-3-opus"],
  Mock: ["mock-fast", "mock-slow"],
};

function getHealthColor(status: string): string {
  switch (status) {
    case "healthy":
      return "text-green-400";
    case "degraded":
      return "text-amber-400";
    case "unhealthy":
      return "text-red-400";
    default:
      return "text-slate-400";
  }
}

function getHealthIcon(status: string) {
  switch (status) {
    case "healthy":
      return <CheckCircle className="w-4 h-4" />;
    case "degraded":
      return <AlertCircle className="w-4 h-4" />;
    case "unhealthy":
      return <XCircle className="w-4 h-4" />;
    default:
      return null;
  }
}

export default function ProviderSettings() {
  const [providers, setProviders] = useState<Provider[]>(mockProviders);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Provider>>({});
  const [selectedProviderType, setSelectedProviderType] = useState("");
  const { toast } = useToast();

  const openAddDialog = () => {
    setFormData({
      type: "OpenAI",
      enabled: true,
      priority: 1,
      rpmLimit: 3500,
      dailyQuota: 50000,
    });
    setSelectedProviderType("OpenAI");
    setEditingProvider(null);
    setIsAddDialogOpen(true);
  };

  const openEditDialog = (provider: Provider) => {
    setFormData(provider);
    setSelectedProviderType(provider.type);
    setEditingProvider(provider);
    setIsAddDialogOpen(true);
  };

  const handleSaveProvider = () => {
    if (
      !formData.type ||
      !formData.model ||
      !formData.apiKey ||
      formData.priority === undefined ||
      formData.rpmLimit === undefined ||
      formData.dailyQuota === undefined
    ) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
      });
      return;
    }

    if (editingProvider) {
      setProviders(
        providers.map((p) =>
          p.id === editingProvider.id
            ? { ...p, ...formData }
            : p
        )
      );
      toast({
        title: "Updated",
        description: `Provider ${formData.type} updated successfully`,
      });
    } else {
      const newProvider: Provider = {
        id: `provider_${Date.now()}`,
        type: formData.type as Provider["type"],
        model: formData.model!,
        apiKey: formData.apiKey!,
        masked: `${formData.apiKey!.substring(0, 10)}••••••••••••••••`,
        enabled: formData.enabled ?? true,
        priority: formData.priority!,
        rpmLimit: formData.rpmLimit!,
        dailyQuota: formData.dailyQuota!,
        healthStatus: "healthy",
        circuitStatus: "closed",
        totalRequests: 0,
        totalFailures: 0,
        lastSuccessTime: new Date().toISOString(),
      };
      setProviders([...providers, newProvider]);
      toast({
        title: "Created",
        description: `Provider ${formData.type} added successfully`,
      });
    }

    setIsAddDialogOpen(false);
    setFormData({});
  };

  const handleDeleteProvider = (id: string) => {
    setProviders(providers.filter((p) => p.id !== id));
    toast({
      title: "Deleted",
      description: "Provider has been removed",
    });
    setDeleteConfirm(null);
  };

  const handleToggleEnabled = (id: string) => {
    setProviders(
      providers.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p
      )
    );
  };

  const handleHotReload = () => {
    toast({
      title: "Hot Reload Initiated",
      description: "Provider router configuration reloaded successfully",
    });
  };

  return (
    <AppLayout>
      <div className="w-full">
        {/* Header */}
        <div className="bg-slate-800 border-b border-slate-700 px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white">Provider Settings</h1>
              <p className="text-slate-400 mt-1">
                Configure and monitor AI provider connections
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleHotReload}
                className="gap-2"
              >
                <RotateCw className="w-4 h-4" />
                Hot Reload
              </Button>
              <Button onClick={openAddDialog} className="gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4" />
                Add Provider
              </Button>
            </div>
          </div>

          {/* Overview Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Total Providers</p>
              <p className="text-2xl font-bold text-blue-300">{providers.length}</p>
            </div>
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Enabled</p>
              <p className="text-2xl font-bold text-green-300">
                {providers.filter((p) => p.enabled).length}
              </p>
            </div>
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Healthy</p>
              <p className="text-2xl font-bold text-green-300">
                {providers.filter((p) => p.healthStatus === "healthy").length}
              </p>
            </div>
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Total Requests</p>
              <p className="text-2xl font-bold text-blue-300">
                {providers.reduce((sum, p) => sum + p.totalRequests, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="p-8">
          <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 bg-slate-900/50">
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      Provider
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      Model
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      API Key
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      RPM / Daily
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      Health
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      Requests
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      Last Activity
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {providers.map((provider) => (
                    <tr
                      key={provider.id}
                      className="hover:bg-slate-700/30 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-white">
                        {provider.type}
                      </td>
                      <td className="px-6 py-4 monospace text-slate-300">
                        {provider.model}
                      </td>
                      <td className="px-6 py-4 monospace text-slate-400 text-xs">
                        {provider.masked}
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className={`inline-flex items-center gap-2 px-2 py-1 rounded text-xs font-medium ${
                            provider.enabled
                              ? "bg-green-500/20 text-green-200"
                              : "bg-slate-600/50 text-slate-300"
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              provider.enabled ? "bg-green-500" : "bg-slate-500"
                            }`}
                          ></div>
                          {provider.enabled ? "Enabled" : "Disabled"}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{provider.priority}</td>
                      <td className="px-6 py-4 monospace text-xs text-slate-400">
                        {provider.rpmLimit} / {provider.dailyQuota}
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className={`inline-flex items-center gap-1.5 text-xs font-medium capitalize ${getHealthColor(
                            provider.healthStatus
                          )}`}
                        >
                          {getHealthIcon(provider.healthStatus)}
                          {provider.healthStatus}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        <div className="flex flex-col gap-0.5">
                          <span>
                            {provider.totalRequests.toLocaleString()} total
                          </span>
                          <span className="text-xs text-red-400">
                            {provider.totalFailures} failures
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {provider.lastSuccessTime ? (
                          <div className="flex flex-col gap-1">
                            <span className="text-green-300">
                              {new Date(provider.lastSuccessTime).toLocaleTimeString()}
                            </span>
                            {provider.lastError && (
                              <span className="text-red-300">{provider.lastError}</span>
                            )}
                          </div>
                        ) : (
                          <span>—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleEnabled(provider.id)}
                            className="text-slate-400 hover:text-slate-300 transition-colors"
                          >
                            {provider.enabled ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-slate-500" />
                            )}
                          </button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="text-slate-400 hover:text-slate-300 transition-colors">
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="bg-slate-800 border-slate-700"
                            >
                              <DropdownMenuItem
                                onClick={() => openEditDialog(provider)}
                                className="gap-2 cursor-pointer text-slate-300 focus:bg-slate-700 focus:text-white"
                              >
                                <Edit2 className="w-4 h-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setDeleteConfirm(provider.id)}
                                className="gap-2 cursor-pointer text-red-400 focus:bg-red-500/20 focus:text-red-300"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Provider Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingProvider ? "Edit Provider" : "Add New Provider"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Provider Type */}
            <div className="space-y-2">
              <Label className="text-slate-300">Provider Type</Label>
              <Select
                value={selectedProviderType}
                onValueChange={(value) => {
                  setSelectedProviderType(value);
                  setFormData({
                    ...formData,
                    type: value as Provider["type"],
                    model: MODELS_BY_TYPE[value][0],
                  });
                }}
              >
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  {PROVIDER_TYPES.map((type) => (
                    <SelectItem key={type} value={type} className="text-white">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Model */}
            <div className="space-y-2">
              <Label className="text-slate-300">Model</Label>
              <Select
                value={formData.model || ""}
                onValueChange={(value) =>
                  setFormData({ ...formData, model: value })
                }
              >
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  {(MODELS_BY_TYPE[selectedProviderType] || []).map((model) => (
                    <SelectItem key={model} value={model} className="text-white">
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* API Key */}
            <div className="space-y-2">
              <Label className="text-slate-300">API Key</Label>
              <Input
                type="password"
                placeholder="sk-..."
                value={formData.apiKey || ""}
                onChange={(e) =>
                  setFormData({ ...formData, apiKey: e.target.value })
                }
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
              />
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label className="text-slate-300">Priority</Label>
              <Input
                type="number"
                min="1"
                max="10"
                value={formData.priority || 1}
                onChange={(e) =>
                  setFormData({ ...formData, priority: parseInt(e.target.value) })
                }
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>

            {/* RPM Limit */}
            <div className="space-y-2">
              <Label className="text-slate-300">RPM Limit</Label>
              <Input
                type="number"
                placeholder="3500"
                value={formData.rpmLimit || ""}
                onChange={(e) =>
                  setFormData({ ...formData, rpmLimit: parseInt(e.target.value) })
                }
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>

            {/* Daily Quota */}
            <div className="space-y-2">
              <Label className="text-slate-300">Daily Quota</Label>
              <Input
                type="number"
                placeholder="50000"
                value={formData.dailyQuota || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    dailyQuota: parseInt(e.target.value),
                  })
                }
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>

            {/* Enabled Toggle */}
            <div className="flex items-center justify-between pt-2">
              <Label className="text-slate-300">Enabled</Label>
              <Switch
                checked={formData.enabled ?? true}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, enabled: checked })
                }
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveProvider}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {editingProvider ? "Update" : "Add"} Provider
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteConfirm !== null} onOpenChange={(open) => {
        if (!open) setDeleteConfirm(null);
      }}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Provider</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete this provider? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel className="bg-slate-700 text-white hover:bg-slate-600 border-slate-600">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && handleDeleteProvider(deleteConfirm)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
