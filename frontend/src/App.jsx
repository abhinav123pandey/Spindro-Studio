import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import UsageStatsPage from "./pages/UsageStatsPage";
import PlansPage from "./pages/PlansPage";
import BillingPage from "./pages/BillingPage";
import MockStudio from "./components/MockStudio";
import UiPreviewStudio from "./components/UiPreviewStudio";
import { Loader2 } from "lucide-react";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const { isDark } = useTheme();

  if (loading && !user) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center gap-3 ${
          isDark ? "text-zinc-300" : "text-slate-700"
        }`}
      >
        <Loader2 className="w-7 h-7 animate-spin text-indigo-500" />
        <p className="text-xs font-mono tracking-wide uppercase">
          Restoring Spindro Session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}

function AppRoutes() {
  const { isDark } = useTheme();

  return (
    <div
      className={`min-h-screen transition-colors duration-200 studio-grid ${
        isDark ? "bg-zinc-950 text-zinc-100 dark" : "bg-slate-50 text-slate-900"
      }`}
    >
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<Navigate to="/studio/mock" replace />} />

        <Route
          path="/studio/mock"
          element={
            <ProtectedRoute>
              <MockStudio />
            </ProtectedRoute>
          }
        />
        <Route
          path="/studio/preview"
          element={
            <ProtectedRoute>
              <UiPreviewStudio />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/usage"
          element={
            <ProtectedRoute>
              <UsageStatsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/plans"
          element={
            <ProtectedRoute>
              <PlansPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing"
          element={
            <ProtectedRoute>
              <BillingPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}