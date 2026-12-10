import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import SkillMappingPage from './pages/SkillMappingPage';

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

function RootRedirect() {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? '/skills' : '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastBanner />
      <BrowserRouter>
        <Routes>
          {/* Main Portal Application Route */}
          <Route path="/skills" element={<SkillMappingPage />} />

          {/* Core Auth & Session Routes */}
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/register" element={<AuthPage initialMode="signup" />} />
          <Route path="/logout" element={<AuthPage initialMode="logout" />} />

          {/* Root Redirect to /skills when logged in, or /login when logged out */}
          <Route path="/" element={<RootRedirect />} />

          {/* Catch-all fallback */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
