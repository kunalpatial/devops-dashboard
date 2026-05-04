import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./components/Dashboard";
import DeploymentPanel from "./components/DeploymentPanel";
import HealthPanel from "./components/HealthPanel";
import LogsPanel from "./components/LogsPanel";
import AiLogAnalyzer from "./components/AiLogAnalyzer";
import SearchResults from "./components/SearchResults";
import AlertsPanel from "./components/AlertsPanel";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Settings from "./pages/Settings";
import Home from "./pages/Home";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="search" element={<SearchResults />} />
          <Route path="servers" element={<HealthPanel />} />
          <Route path="deployments" element={<DeploymentPanel />} />
          <Route path="logs" element={<LogsPanel />} />
          <Route path="ai-analyzer" element={<AiLogAnalyzer />} />
          <Route path="alerts" element={<AlertsPanel />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
