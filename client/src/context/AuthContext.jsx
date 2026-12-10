import { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE, buildApiUrl, parseJsonSafely } from '../utils/api';

const AuthContext = createContext(null);

function toSessionUser(userData, fallback = {}) {
  return {
    id: userData._id || userData.id,
    name: userData.name,
    email: userData.email,
    username: userData.username,
    role: userData.role || fallback.role || 'student',
    institutionName: userData.institutionName ?? fallback.institutionName ?? '',
    organizationName: userData.organizationName ?? fallback.organizationName ?? '',
    department: userData.department ?? fallback.department ?? '',
    avatarSeed: userData.avatarSeed || userData.username || fallback.username || '',
    loginTime: new Date().toISOString()
  };
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      const saved = localStorage.getItem('skillsync_auth_token');
      // Clear legacy mock local tokens so sessions always reflect MongoDB auth
      if (saved && saved.startsWith('local_token_')) {
        localStorage.removeItem('skillsync_auth_token');
        localStorage.removeItem('skillsync_auth_session');
        return null;
      }
      return saved || null;
    } catch {
      return null;
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedToken = localStorage.getItem('skillsync_auth_token');
      if (!savedToken || savedToken.startsWith('local_token_')) return null;
      const saved = localStorage.getItem('skillsync_auth_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('skillsync_auth_session', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('skillsync_auth_session');
      }
    } catch (e) {
      console.error('Failed to persist session to localStorage', e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      if (token) {
        localStorage.setItem('skillsync_auth_token', token);
      } else {
        localStorage.removeItem('skillsync_auth_token');
      }
    } catch (e) {
      console.error('Failed to persist token to localStorage', e);
    }
  }, [token]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const login = async (identifier, password) => {
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (!cleanId || !cleanPass) {
      showToast('Please enter both username/email and password.', 'error');
      return { success: false, message: 'Please enter both username/email and password.' };
    }

    try {
      const response = await fetch(buildApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId, password: cleanPass })
      });

      const data = await parseJsonSafely(response);

      if (response.ok && data?.success && data?.user) {
        const sessionUser = toSessionUser(data.user);
        setToken(data.token);
        setCurrentUser(sessionUser);
        showToast(`Welcome back, ${sessionUser.name}!`, 'success');
        return { success: true, user: sessionUser };
      }

      const errorMessage =
        data?.message ||
        (response.status >= 500
          ? 'Backend server or MongoDB is currently unavailable. Please ensure both are running.'
          : 'Invalid credentials');
      showToast(errorMessage, 'error');
      return { success: false, message: errorMessage };
    } catch (apiErr) {
      console.error('Login request failed:', apiErr);
      const errorMessage = API_BASE
        ? `Cannot reach backend API (${API_BASE}). Ensure Render is running and CLIENT_URL allows this origin.`
        : 'Cannot reach the backend server on port 5000. Start the app with "npm run dev" from the project root.';
      showToast(errorMessage, 'error');
      return { success: false, message: errorMessage };
    }
  };

  const register = async ({
    name,
    email,
    username,
    password,
    role = 'student',
    institutionName = '',
    organizationName = '',
    department = ''
  }) => {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanUsername = (username || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!cleanName || !cleanEmail || !cleanUsername || !cleanPassword) {
      showToast('Please fill in all required fields', 'error');
      return { success: false, message: 'All required fields must be filled.' };
    }

    if (cleanPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return { success: false, message: 'Password must be at least 6 characters.' };
    }

    try {
      const response = await fetch(buildApiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          username: cleanUsername,
          password: cleanPassword,
          role,
          institutionName,
          organizationName,
          department
        })
      });

      const data = await parseJsonSafely(response);

      if (response.ok && data?.success && data?.user) {
        const sessionUser = toSessionUser(data.user, {
          role,
          institutionName,
          organizationName,
          department,
          username: cleanUsername
        });

        setToken(data.token);
        setCurrentUser(sessionUser);
        showToast(`Account registered in MongoDB! Welcome to SkillSync, ${sessionUser.name}!`, 'success');
        return { success: true, user: sessionUser };
      }

      const errorMessage =
        data?.message ||
        (response.status >= 500
          ? 'Database save failed or backend server is not running. Please check MongoDB connection and server logs.'
          : 'Registration failed');
      showToast(errorMessage, 'error');
      return { success: false, message: errorMessage };
    } catch (apiErr) {
      console.error('Registration request failed:', apiErr);
      const errorMessage = API_BASE
        ? `Cannot reach backend API (${API_BASE}). Ensure Render is running and CLIENT_URL allows this origin.`
        : 'Cannot reach the backend server on port 5000. Start the app with "npm run dev" from the project root.';
      showToast(errorMessage, 'error');
      return { success: false, message: errorMessage };
    }
  };

  const logout = () => {
    const prevName = currentUser?.name || 'User';
    setToken(null);
    setCurrentUser(null);
    try {
      localStorage.removeItem('skillsync_custom_profile');
    } catch {
      // Ignore storage cleanup errors
    }
    showToast(`Signed out successfully. See you soon, ${prevName}!`, 'info');
  };

  const dismissToast = () => setToast(null);

  return (
    <AuthContext.Provider
      value={{
        token,
        currentUser,
        isAuthenticated: !!currentUser && !!token,
        login,
        register,
        logout,
        toast,
        showToast,
        dismissToast
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
