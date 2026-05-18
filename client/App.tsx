import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import GoalDetail from "./pages/GoalDetail";
import ApprovalCenter from "./pages/ApprovalCenter";
import ProviderSettings from "./pages/ProviderSettings";
import Incidents from "./pages/Incidents";
import AuditLog from "./pages/AuditLog";
import Metrics from "./pages/Metrics";
import DeadLetterQueue from "./pages/DeadLetterQueue";
import PlaceholderPage from "./pages/PlaceholderPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/goal/:id" element={<GoalDetail />} />
          <Route path="/approvals" element={<ApprovalCenter />} />
          <Route path="/providers" element={<ProviderSettings />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/audit" element={<AuditLog />} />
          <Route path="/metrics" element={<Metrics />} />
          <Route path="/dlq" element={<DeadLetterQueue />} />
          <Route path="/recovery" element={<PlaceholderPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

const root = createRoot(document.getElementById("root")!);
root.render(<App />);

if (import.meta.hot) {
  import.meta.hot.accept();
}
