import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import SkillMappingPage from './pages/SkillMappingPage';
import TpoDashboardPage from './pages/TpoDashboardPage';
import RecruiterDashboardPage from './pages/RecruiterDashboardPage';

function ToastBanner() {
  const { toast, dismissToast } = useAuth();
  if (!toast) return null;

  return (
    <aside className={`floating-toast toast-${toast.type}`} role="alert">
      <div className="toast-icon">
        {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}
      </div>
      <span className="toast-text">{toast.message}</span>
      <button
        type="button"
        className="toast-dismiss"
        onClick={dismissToast}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </aside>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastBanner />
      <BrowserRouter>
        <Routes>
          {/* Public Landing / Home Page */}
          <Route path="/" element={<HomePage />} />

          {/* Role Workspaces */}
          <Route path="/skills" element={<SkillMappingPage />} />
          <Route path="/tpo" element={<TpoDashboardPage />} />
          <Route path="/recruiter" element={<RecruiterDashboardPage />} />

          {/* Core Auth & Session Routes */}
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/register" element={<AuthPage initialMode="signup" />} />
          <Route path="/logout" element={<AuthPage initialMode="logout" />} />

          {/* Catch-all fallback to Home Page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
