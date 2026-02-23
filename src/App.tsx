import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";

// Lazy load other pages
const Upload = React.lazy(() => import("./pages/Upload").then(m => ({ default: m.Upload })));
const Reports = React.lazy(() => import("./pages/Reports").then(m => ({ default: m.Reports })));
const UserManagement = React.lazy(() => import("./pages/UserManagement").then(m => ({ default: m.UserManagement })));
const OutletSettings = React.lazy(() => import("./pages/OutletSettings").then(m => ({ default: m.OutletSettings })));
const AIInsights = React.lazy(() => import("./pages/AIInsights").then(m => ({ default: m.AIInsights })));

const LoadingFallback = () => (
  <div className="flex h-screen items-center justify-center bg-zinc-50">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent"></div>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/upload" element={
            <ProtectedRoute>
              <DashboardLayout>
                <React.Suspense fallback={<LoadingFallback />}>
                  <Upload />
                </React.Suspense>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/reports" element={
            <ProtectedRoute>
              <DashboardLayout>
                <React.Suspense fallback={<LoadingFallback />}>
                  <Reports />
                </React.Suspense>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/users" element={
            <ProtectedRoute allowedRoles={["owner"]}>
              <DashboardLayout>
                <React.Suspense fallback={<LoadingFallback />}>
                  <UserManagement />
                </React.Suspense>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/outlet-settings" element={
            <ProtectedRoute allowedRoles={["owner"]}>
              <DashboardLayout>
                <React.Suspense fallback={<LoadingFallback />}>
                  <OutletSettings />
                </React.Suspense>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/ai-insights" element={
            <ProtectedRoute>
              <DashboardLayout>
                <React.Suspense fallback={<LoadingFallback />}>
                  <AIInsights />
                </React.Suspense>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
