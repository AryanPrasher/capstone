import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { buildApiUrl, parseJsonSafely } from '../utils/api';

export default function TpoDashboardPage() {
  const { token, currentUser, logout, showToast } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const isTpoAuthorized = currentUser?.role === 'institution_tpo' || currentUser?.role === 'admin';

  const loadTpoOverview = async () => {
    if (!token || !isTpoAuthorized) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(buildApiUrl('/api/portal/tpo/overview'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await parseJsonSafely(res);
      if (res.ok && json?.success) {
        setData(json);
      } else {
        setError(json?.message || 'Unable to load TPO cohort data.');
      }
    } catch {
      setError('Failed to connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTpoOverview();
  }, [token, currentUser?.role]);

  const handleToggleVerify = async (studentId, currentStatus) => {
    try {
      const res = await fetch(buildApiUrl(`/api/portal/tpo/verify/${studentId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ verified: !currentStatus })
      });
      const json = await parseJsonSafely(res);
      if (res.ok && json?.success) {
        showToast(json.message, 'success');
        setData((prev) =>
          prev
            ? {
                ...prev,
                students: prev.students.map((s) =>
                  s._id === studentId ? { ...s, verifiedByTpo: !currentStatus } : s
                ),
                metrics: {
                  ...prev.metrics,
                  verifiedStudents: prev.metrics.verifiedStudents + (!currentStatus ? 1 : -1)
                }
              }
            : prev
        );
      } else {
        showToast(json?.message || 'Failed to update verification status', 'error');
      }
    } catch {
      showToast('Server error updating verification.', 'error');
    }
  };

  return (
    <div className="app-viewport skill-page-viewport">
      <div className="ambient-blob blob-1" />
      <div className="ambient-blob blob-2" />
      <div className="ambient-grid-overlay" />

      <header className="app-topbar skill-topbar">
        <div className="brand-badge" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="brand-sparkle">✦</span>
          <span className="brand-name">SkillSync</span>
          <span className="brand-tag">College TPO Governance Portal</span>
        </div>

        <nav className="skill-nav-links">
          <button type="button" className="nav-pill" onClick={() => navigate('/')}>
            🏠 Home
          </button>
          <button type="button" className="nav-pill active">
            🏛️ Cohort &amp; Verification
          </button>
          <button type="button" className="nav-pill" onClick={() => navigate('/skills')}>
            🎯 Skill Engine
          </button>
        </nav>

        <div className="topbar-actions">
          {currentUser ? (
            <div className="auth-user-pill-container">
              <div className="auth-user-chip">
                <span className="user-dot" />
                <span className="user-chip-name">{currentUser.name}</span>
                <span className="user-chip-role">🏛️ College TPO</span>
              </div>
              <button
                type="button"
                className="topbar-nav-action-btn signout-btn"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button type="button" className="topbar-nav-action-btn" onClick={() => navigate('/login')}>
              Sign In &rarr;
            </button>
          )}
        </div>
      </header>

      <main className="skill-stage-container">
        {!token || !isTpoAuthorized ? (
          <div className="role-guard-card">
            <h2>🏛️ College / TPO Portal Access Required</h2>
            <p>
              Sign in or register with the <strong>College / TPO</strong> role to access real-time student cohort analytics, skill gap heatmaps, and credential verification tools.
            </p>
            <div className="home-cta-row" style={{ justifyContent: 'center' }}>
              <button type="button" className="home-cta-primary" onClick={() => navigate('/register')}>
                Register as College TPO
              </button>
              <button type="button" className="home-cta-secondary" onClick={() => navigate('/login')}>
                Sign In
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="role-guard-card">
            <h3>Loading TPO Cohort Analytics from MongoDB...</h3>
          </div>
        ) : error ? (
          <div className="role-guard-card">
            <h3>Could not load TPO Overview</h3>
            <p>{error}</p>
            <button type="button" className="home-cta-primary" onClick={loadTpoOverview}>
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="skill-hero-banner">
              <div className="hero-content">
                <span className="hero-eyebrow">Training &amp; Placement Cell Dashboard</span>
                <h1 className="hero-title">
                  {currentUser?.institutionName || 'Institutional'} Cohort Readiness &amp; Verification
                </h1>
                <p className="hero-description">
                  Inspect live MongoDB student metrics, diagnose campus-wide technical skill deficiencies, verify academic credentials, and monitor corporate applications.
                </p>
              </div>
              <button type="button" className="primary-check-profile-btn" onClick={loadTpoOverview}>
                🔄 Refresh Live Stats
              </button>
            </div>

            {/* Cohort Metrics Bar */}
            <div className="audit-metrics-bar">
              <div className="audit-stat-card">
                <span className="stat-title">Registered Students</span>
                <div className="stat-value-row">
                  <span className="stat-big-num">{data.metrics.totalStudents}</span>
                  <span className="stat-badge purple">MongoDB Live</span>
                </div>
                <span className="stat-note">{data.metrics.verifiedStudents} Verified by TPO</span>
              </div>

              <div className="audit-stat-card">
                <span className="stat-title">Cohort Average CGPA</span>
                <div className="stat-value-row">
                  <span className="stat-big-num">{data.metrics.averageCgpa}</span>
                  <span className="stat-badge green">Academic Standing</span>
                </div>
                <span className="stat-note">Across registered students</span>
              </div>

              <div className="audit-stat-card">
                <span className="stat-title">Avg Role Match Score</span>
                <div className="stat-value-row">
                  <span className="stat-big-num">{data.metrics.averageMatchScore}%</span>
                  <span className="stat-badge purple">Weighted Index</span>
                </div>
                <span className="stat-note">Evaluated against target roles</span>
              </div>

              <div className="audit-stat-card">
                <span className="stat-title">Campus Applications</span>
                <div className="stat-value-row">
                  <span className="stat-big-num">{data.metrics.totalApplications}</span>
                  <span className="stat-badge green">{data.metrics.activeDrives} Active Drives</span>
                </div>
                <span className="stat-note">Tracked in applications collection</span>
              </div>
            </div>

            {/* Top Batch Skill Deficiencies */}
            {data.topSkillGaps?.length > 0 && (
              <div className="dashboard-panel">
                <div className="column-card-header">
                  <div>
                    <h2>⚠ Top Cohort Skill Deficiencies (Curriculum Feedback)</h2>
                    <span className="sub-text">Most frequently missing competencies across registered students</span>
                  </div>
                </div>
                <div className="gap-radar-grid">
                  {data.topSkillGaps.map((g) => (
                    <div key={g.skill} className="gap-radar-item">
                      <div className="gap-radar-top">
                        <strong>{g.skill}</strong>
                        <span>{g.count} student(s) missing</span>
                      </div>
                      <div className="stat-progress-bar">
                        <div
                          className="stat-progress-fill warn"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((g.count / Math.max(1, data.metrics.totalStudents)) * 100)
                            )}%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Student Verification Table */}
            <div className="dashboard-panel">
              <div className="column-card-header">
                <div>
                  <h2>🎓 Student Verification Directory ({data.students.length})</h2>
                  <span className="sub-text">Verify academic records so recruiters see TPO-endorsed candidates</span>
                </div>
              </div>

              {data.students.length === 0 ? (
                <div className="empty-sub-state">No students registered in MongoDB yet.</div>
              ) : (
                <div className="desktop-table-wrap">
                  <table className="desktop-data-table">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Institution &amp; Degree</th>
                        <th>CGPA / Batch</th>
                        <th>Skills &amp; Match</th>
                        <th>TPO Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.students.map((st) => (
                        <tr key={st._id}>
                          <td>
                            <strong>{st.name}</strong>
                            <div className="table-sub">{st.email}</div>
                          </td>
                          <td>
                            <div>{st.institutionName}</div>
                            <div className="table-sub">{st.degree}</div>
                          </td>
                          <td>
                            <strong>{st.cgpa}</strong>
                            <div className="table-sub">Batch {st.graduationYear}</div>
                          </td>
                          <td>
                            <strong>{st.matchScore}% Match</strong>
                            <div className="table-sub">{st.skillsCount} skills</div>
                          </td>
                          <td>
                            <span className={`table-status-pill ${st.verifiedByTpo ? 'verified' : 'pending'}`}>
                              {st.verifiedByTpo ? '✓ Verified' : 'Pending'}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="table-action-btn"
                              onClick={() => handleToggleVerify(st._id, st.verifiedByTpo)}
                            >
                              {st.verifiedByTpo ? 'Revoke' : 'Verify ✓'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Campus Applications Feed */}
            <div className="dashboard-panel">
              <div className="column-card-header">
                <div>
                  <h2>💼 Campus Placement Applications ({data.applications.length})</h2>
                  <span className="sub-text">Real-time student applications synced from MongoDB</span>
                </div>
              </div>
              {data.applications.length === 0 ? (
                <div className="empty-sub-state">No campus applications submitted yet.</div>
              ) : (
                <div className="desktop-table-wrap">
                  <table className="desktop-data-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Role &amp; Company</th>
                        <th>Skill Match</th>
                        <th>CGPA</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.applications.map((app) => (
                        <tr key={app._id}>
                          <td>
                            <strong>{app.studentName}</strong>
                            <div className="table-sub">{app.institutionName}</div>
                          </td>
                          <td>
                            <strong>{app.opportunityTitle}</strong>
                            <div className="table-sub">{app.company}</div>
                          </td>
                          <td><strong>{app.matchScore}%</strong></td>
                          <td>{app.cgpaAtApply}</td>
                          <td>
                            <span className={`table-status-pill status-${app.status.toLowerCase().replace(/\s+/g, '-')}`}>
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="portal-footer">
        <p>SkillSync &bull; College TPO Governance &amp; Placement Verification Portal</p>
      </footer>
    </div>
  );
}
