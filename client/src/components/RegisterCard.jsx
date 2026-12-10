import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import TermsModal from './TermsModal';

const DEMO_ACCOUNTS_BY_ROLE = {
  student: [
    { label: 'Student (MERN)', username: 'ananya_verma', email: 'ananya.verma@apex.edu', password: 'Password@123' },
    { label: 'Student (AI/ML)', username: 'rohit_mehta', email: 'rohit.mehta@apex.edu', password: 'Password@123' },
    { label: 'Student (Cloud)', username: 'kavya_nair', email: 'kavya.nair@apex.edu', password: 'Password@123' }
  ],
  institution_tpo: [
    { label: 'College TPO', username: 'tpo_apex', email: 'tpo@apex.edu', password: 'Password@123' }
  ],
  industry_recruiter: [
    { label: 'Recruiter HR', username: 'recruiter_razorpay', email: 'talent@razorpay-demo.com', password: 'Password@123' }
  ]
};

export default function RegisterCard({ onNavigateLogin, onRegisterSuccess }) {
  const { register, login } = useAuth();
  const [role, setRole] = useState('student'); // 'student' | 'institution_tpo' | 'industry_recruiter'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [department, setDepartment] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!username.trim() || username.length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!agreeTerms) {
      setError('Please agree to the Terms & Conditions.');
      return;
    }

    setIsLoading(true);
    const result = await register({
      name,
      email,
      username,
      password,
      role,
      institutionName,
      organizationName,
      department
    });
    setIsLoading(false);

    if (result.success) {
      if (onRegisterSuccess) onRegisterSuccess(result.user);
    } else {
      setError(result.message || 'Registration failed');
    }
  };

  return (
    <div className="inspo-card signup-inspo-card">
      {/* Top Right Purple Liquid Wave Accent */}
      <div className="signup-top-wave">
        <svg
          viewBox="0 0 220 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="purpleGradTopCorner" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#190333" />
              <stop offset="60%" stopColor="#310960" />
              <stop offset="100%" stopColor="#531694" />
            </linearGradient>
            <filter id="topWaveShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="-4" dy="8" stdDeviation="10" floodColor="#1a0438" floodOpacity="0.25" />
            </filter>
          </defs>
          <path
            d="M50 0 C70 40 100 70 140 85 C180 100 220 115 220 160 L220 0 Z"
            fill="url(#purpleGradTopCorner)"
            filter="url(#topWaveShadow)"
          />
        </svg>
      </div>

      {/* Main Form Content */}
      <div className="signup-card-body">
        <div className="signup-header-section">
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Select your portal role to register directly in MongoDB</p>
        </div>

        {/* Role Selector Segmented Controls */}
        <div className="role-selector-container" role="radiogroup" aria-label="Portal Role">
          <button
            type="button"
            className={`role-pill-btn ${role === 'student' ? 'selected' : ''}`}
            onClick={() => setRole('student')}
            role="radio"
            aria-checked={role === 'student'}
          >
            <span className="role-icon">🎓</span>
            <span className="role-text">Student</span>
          </button>

          <button
            type="button"
            className={`role-pill-btn ${role === 'institution_tpo' ? 'selected' : ''}`}
            onClick={() => setRole('institution_tpo')}
            role="radio"
            aria-checked={role === 'institution_tpo'}
          >
            <span className="role-icon">🏛️</span>
            <span className="role-text">College / TPO</span>
          </button>

          <button
            type="button"
            className={`role-pill-btn ${role === 'industry_recruiter' ? 'selected' : ''}`}
            onClick={() => setRole('industry_recruiter')}
            role="radio"
            aria-checked={role === 'industry_recruiter'}
          >
            <span className="role-icon">💼</span>
            <span className="role-text">Recruiter</span>
          </button>
        </div>

        {error && (
          <div className="inline-alert error-alert" role="alert">
            <span className="alert-icon">!</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form signup-compact-form" noValidate>
          <div className="signup-form-grid">
            {/* Name Pill Input */}
            <div className="pill-input-group">
              <input
                id="signup-name"
                type="text"
                className="pill-input"
                placeholder={role === 'industry_recruiter' ? 'Full Name / HR Lead' : 'Full Name'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>

            {/* Email Id Pill Input */}
            <div className="pill-input-group">
              <input
                id="signup-email"
                type="email"
                className="pill-input"
                placeholder={
                  role === 'student'
                    ? 'Student Email (e.g. .edu)'
                    : role === 'industry_recruiter'
                    ? 'Official Corporate Email'
                    : 'Institutional / TPO Email'
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            {/* Role-Specific Affiliation Input */}
            {role === 'industry_recruiter' ? (
              <div className="pill-input-group">
                <input
                  id="signup-org"
                  type="text"
                  className="pill-input"
                  placeholder="Company / Organization Name"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  autoComplete="organization"
                />
              </div>
            ) : (
              <div className="pill-input-group">
                <input
                  id="signup-institution"
                  type="text"
                  className="pill-input"
                  placeholder="College / University Name"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                />
              </div>
            )}

            {/* Department / Branch Input */}
            <div className="pill-input-group">
              <input
                id="signup-department"
                type="text"
                className="pill-input"
                placeholder={
                  role === 'student'
                    ? 'Degree & Branch (e.g. B.Tech CSE)'
                    : role === 'institution_tpo'
                    ? 'Department (e.g. Placement Cell / CSE)'
                    : 'Domain (e.g. Talent Acquisition / Tech)'
                }
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            {/* Create Username Pill Input */}
            <div className="pill-input-group">
              <input
                id="signup-username"
                type="text"
                className="pill-input"
                placeholder="Create Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

            {/* Create Password Pill Input */}
            <div className="pill-input-group password-group">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                className="pill-input"
                placeholder="Create Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                className="pwd-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="signup-bottom-actions-row">
            {/* Terms & Condition Agreement */}
            <div className="terms-row compact-terms">
              <button
                type="button"
                className={`custom-circle-check ${agreeTerms ? 'checked' : ''}`}
                onClick={() => setAgreeTerms(!agreeTerms)}
                aria-checked={agreeTerms}
                role="checkbox"
                id="terms-checkbox"
              >
                <span className="inner-dot" />
              </button>
              <label htmlFor="terms-checkbox" className="terms-label" onClick={() => setAgreeTerms(!agreeTerms)}>
                I agree with the{' '}
                <button
                  type="button"
                  className="terms-link-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowTermsModal(true);
                  }}
                >
                  Terms &amp; Policies
                </button>
              </label>
            </div>

            {/* Sign Up Primary Pill Button */}
            <button
              id="signup-submit-btn"
              type="submit"
              className="pill-submit-btn signup-submit-compact"
              disabled={isLoading}
            >
              {isLoading ? <span className="spinner"></span> : 'Register as ' + (role === 'student' ? 'Student' : role === 'institution_tpo' ? 'TPO' : 'Recruiter')}
            </button>
          </div>
        </form>

        {/* Footer Navigation Link */}
        <div className="auth-footer-nav alt-nav">
          <span className="footer-prompt">Already have an account? </span>
          <button
            type="button"
            className="footer-action-link"
            onClick={onNavigateLogin}
          >
            Sign In
          </button>
        </div>

        {/* Role-Filtered Demo Credentials on White Background (Black Text) */}
        <div className="register-demo-creds-box">
          <div className="demo-creds-header">
            <span>
              Demo Credentials ({role === 'student' ? 'Student' : role === 'institution_tpo' ? 'College / TPO' : 'Recruiter'})
            </span>
          </div>
          <div className="demo-creds-list">
            {(DEMO_ACCOUNTS_BY_ROLE[role] || []).map((acc) => (
              <div key={acc.username} className="demo-cred-row">
                <div className="demo-cred-info">
                  <strong>{acc.label}:</strong>{' '}
                  <span>ID: <code>{acc.username}</code></span>{' '}
                  <span>({acc.email})</span>{' '}
                  <span>| Pass: <code>{acc.password}</code></span>
                </div>
                <button
                  type="button"
                  className="demo-quick-login-btn"
                  disabled={isLoading}
                  onClick={async () => {
                    setIsLoading(true);
                    const res = await login(acc.username, acc.password);
                    setIsLoading(false);
                    if (res.success && onRegisterSuccess) onRegisterSuccess(res.user);
                  }}
                >
                  Quick Sign In &rarr;
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Left Swooping Fluid Wave & Bottom Wave Container */}
      <div className="signup-bottom-wave-container">
        <svg
          className="signup-wave-svg"
          viewBox="0 0 380 340"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="purpleGradBottomWave" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#250547" />
              <stop offset="40%" stopColor="#1e0339" />
              <stop offset="85%" stopColor="#120124" />
              <stop offset="100%" stopColor="#2d0a5a" />
            </linearGradient>
            <filter id="bottomWaveShadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="-8" stdDeviation="12" floodColor="#1a0438" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* S-curve sweeping from left edge down across bottom */}
          <path
            d="M 16 0 
               C 17 40, 5 95, 4 140 
               C 3 175, 12 210, 35 240 
               C 65 280, 115 285, 160 270 
               C 215 250, 240 290, 290 315 
               C 320 330, 355 338, 380 340 
               L 380 340 
               L 0 340 
               L 0 70 
               C 8 40, 15 15, 16 0 Z"
            fill="url(#purpleGradBottomWave)"
            filter="url(#bottomWaveShadow)"
          />
        </svg>

        {/* Inspirational Branding Typography in the Bottom Wave */}
        <div className="bottom-wave-branding">
          <p className="branding-line-1">Skill Mapping &amp; Placement</p>
          <p className="branding-line-2">Academia-Industry Collaboration</p>
        </div>
      </div>

      <TermsModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onAccept={() => setAgreeTerms(true)}
      />
    </div>
  );
}
