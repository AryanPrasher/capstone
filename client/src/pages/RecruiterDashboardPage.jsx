import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { buildApiUrl, parseJsonSafely } from '../utils/api';

const PIPELINE_STATUSES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected'];

export default function RecruiterDashboardPage() {
  const { token, currentUser, logout, showToast } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');

  // New drive form
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState(currentUser?.organizationName || '');
  const [location, setLocation] = useState('Bengaluru / Hybrid');
  const [stipend, setStipend] = useState('₹45,000 / month');
  const [fullTimePackage, setFullTimePackage] = useState('₹12 - 16 LPA');
  const [minCgpa, setMinCgpa] = useState('7.5');
  const [targetRoleBenchmark, setTargetRoleBenchmark] = useState('fullstack_mern');
  const [requiredSkillsText, setRequiredSkillsText] = useState('React.js, Node.js, MongoDB (NoSQL), RESTful API Design');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [description, setDescription] = useState('');
  const [publishing, setPublishing] = useState(false);

  const isRecruiterAuthorized =
    currentUser?.role === 'industry_recruiter' || currentUser?.role === 'institution_tpo' || currentUser?.role === 'admin';

  const loadOverview = async () => {
    if (!token || !isRecruiterAuthorized) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(buildApiUrl('/api/portal/recruiter/overview'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await parseJsonSafely(res);
      if (res.ok && json?.success) {
        setOpportunities(json.opportunities || []);
        setApplications(json.applications || []);
      } else {
        setError(json?.message || 'Unable to load recruiter workspace.');
      }
    } catch {
      setError('Failed to connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [token, currentUser?.role]);

  const handlePublishDrive = async (e) => {
    e.preventDefault();
    if (!title.trim() || !company.trim()) {
      showToast('Drive title and company name are required.', 'error');
      return;
    }
    setPublishing(true);
    try {
      const res = await fetch(buildApiUrl('/api/portal/recruiter/opportunities'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          company,
          location,
          stipend,
          fullTimePackage,
          minCgpa: Number(minCgpa) || 7.0,
          targetRoleBenchmark,
          requiredSkills: requiredSkillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          deadline,
          description
        })
      });
      const json = await parseJsonSafely(res);
      if (res.ok && json?.success) {
        showToast(json.message, 'success');
        setOpportunities((prev) => [json.opportunity, ...prev]);
        setTitle('');
        setDescription('');
      } else {
        showToast(json?.message || 'Failed to publish drive.', 'error');
      }
    } catch {
      showToast('Server error while publishing drive.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const res = await fetch(buildApiUrl(`/api/portal/recruiter/applications/${appId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const json = await parseJsonSafely(res);
      if (res.ok && json?.success) {
        showToast(json.message, 'success');
        setApplications((prev) => prev.map((a) => (a._id === appId ? { ...a, status: newStatus } : a)));
      } else {
        showToast(json?.message || 'Failed to update status.', 'error');
      }
    } catch {
      showToast('Server error updating application status.', 'error');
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
          <span className="brand-tag">Recruiter ATS &amp; Campus Drives</span>
        </div>

        <nav className="skill-nav-links">
          <button type="button" className="nav-pill" onClick={() => navigate('/')}>
            🏠 Home
          </button>
          <button type="button" className="nav-pill active">
            💼 Recruiter ATS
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
                <span className="user-chip-role">💼 Recruiter</span>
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
        {!token || !isRecruiterAuthorized ? (
          <div className="role-guard-card">
            <h2>💼 Industry Recruiter ATS Access Required</h2>
            <p>
              Sign in or register with the <strong>Recruiter</strong> role to publish new campus drives directly into MongoDB and manage pre-screened student applicants.
            </p>
            <div className="home-cta-row" style={{ justifyContent: 'center' }}>
              <button type="button" className="home-cta-primary" onClick={() => navigate('/register')}>
                Register as Recruiter
              </button>
              <button type="button" className="home-cta-secondary" onClick={() => navigate('/login')}>
                Sign In
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="role-guard-card">
            <h3>Loading Recruiter ATS Pipeline from MongoDB...</h3>
          </div>
        ) : error ? (
          <div className="role-guard-card">
            <h3>Could not load Recruiter Overview</h3>
            <p>{error}</p>
            <button type="button" className="home-cta-primary" onClick={loadOverview}>
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="skill-hero-banner">
              <div className="hero-content">
                <span className="hero-eyebrow">Corporate Talent Acquisition Workspace</span>
                <h1 className="hero-title">
                  {currentUser?.organizationName || 'Industry Partner'} Recruitment &amp; ATS Pipeline
                </h1>
                <p className="hero-description">
                  Publish live internship and placement drives into MongoDB, inspect student applicants ranked by mathematical competency match, and update hiring stages.
                </p>
              </div>
              <button type="button" className="primary-check-profile-btn" onClick={loadOverview}>
                🔄 Sync Pipeline
              </button>
            </div>

            <div className="recruiter-two-col">
              {/* Left: Publish Drive Form */}
              <div className="dashboard-panel">
                <div className="column-card-header">
                  <div>
                    <h2>➕ Publish New Campus Drive</h2>
                    <span className="sub-text">Saves immediately to MongoDB opportunities collection</span>
                  </div>
                </div>

                <form onSubmit={handlePublishDrive} className="recruiter-form-grid">
                  <div className="builder-field">
                    <label>Role Title *</label>
                    <input
                      type="text"
                      className="builder-input"
                      placeholder="e.g. Cloud Platform Intern"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="builder-field">
                    <label>Company Name *</label>
                    <input
                      type="text"
                      className="builder-input"
                      placeholder="e.g. Acme Cloud Corp"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      required
                    />
                  </div>
                  <div className="builder-field">
                    <label>Location</label>
                    <input
                      type="text"
                      className="builder-input"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                  <div className="builder-field">
                    <label>Min CGPA Cutoff</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      className="builder-input"
                      value={minCgpa}
                      onChange={(e) => setMinCgpa(e.target.value)}
                    />
                  </div>
                  <div className="builder-field">
                    <label>Internship Stipend</label>
                    <input
                      type="text"
                      className="builder-input"
                      value={stipend}
                      onChange={(e) => setStipend(e.target.value)}
                    />
                  </div>
                  <div className="builder-field">
                    <label>Full-Time CTC</label>
                    <input
                      type="text"
                      className="builder-input"
                      value={fullTimePackage}
                      onChange={(e) => setFullTimePackage(e.target.value)}
                    />
                  </div>
                  <div className="builder-field">
                    <label>Benchmark Track</label>
                    <select
                      className="builder-select"
                      value={targetRoleBenchmark}
                      onChange={(e) => setTargetRoleBenchmark(e.target.value)}
                    >
                      <option value="fullstack_mern">Full Stack MERN Developer</option>
                      <option value="ai_ml_engineer">AI / ML Engineer</option>
                      <option value="cloud_devops">Cloud &amp; DevOps Engineer</option>
                      <option value="backend_engineer">Backend Systems Engineer</option>
                    </select>
                  </div>
                  <div className="builder-field">
                    <label>Deadline</label>
                    <input
                      type="date"
                      className="builder-input"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                    />
                  </div>
                  <div className="builder-field full-span">
                    <label>Required Skills (comma-separated)</label>
                    <input
                      type="text"
                      className="builder-input"
                      value={requiredSkillsText}
                      onChange={(e) => setRequiredSkillsText(e.target.value)}
                    />
                  </div>
                  <div className="builder-field full-span">
                    <label>Role Description</label>
                    <textarea
                      className="builder-textarea"
                      rows={2}
                      placeholder="Responsibilities, team, and PPO conversion details..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  <div className="full-span">
                    <button type="submit" className="primary-check-profile-btn" disabled={publishing}>
                      {publishing ? 'Publishing...' : '🚀 Publish Campus Drive'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right: Active Opportunities */}
              <div className="dashboard-panel">
                <div className="column-card-header">
                  <div>
                    <h2>📋 Live Campus Drives ({opportunities.length})</h2>
                    <span className="sub-text">Currently visible to students in Tab 3 &amp; Home Page</span>
                  </div>
                </div>
                <div className="recruiter-opps-list">
                  {opportunities.map((opp) => (
                    <div key={opp.id} className="recruiter-opp-row">
                      <div>
                        <strong>{opp.title}</strong>
                        <div className="table-sub">
                          {opp.company} &bull; {opp.location} &bull; Min {opp.minCgpa} CGPA
                        </div>
                      </div>
                      <div className="recruiter-opp-pay">
                        <span className="spec-val stipend">{opp.stipend}</span>
                        <span className="table-sub">Deadline {opp.deadline}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Applicant Tracking Table */}
            <div className="dashboard-panel">
              <div className="column-card-header">
                <div>
                  <h2>🎯 Applicant Pipeline Ranked by Skill Match ({applications.length})</h2>
                  <span className="sub-text">Update candidate hiring status directly in MongoDB</span>
                </div>
              </div>

              {applications.length === 0 ? (
                <div className="empty-sub-state">
                  No student applications submitted yet. Students can apply from Tab 3 in the Skill Engine.
                </div>
              ) : (
                <div className="desktop-table-wrap">
                  <table className="desktop-data-table">
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Applied Role</th>
                        <th>Skill Match</th>
                        <th>CGPA &amp; Eligibility</th>
                        <th>Hiring Stage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((app) => (
                        <tr key={app._id}>
                          <td>
                            <strong>{app.studentName}</strong>
                            <div className="table-sub">
                              {app.studentEmail} &bull; {app.institutionName}
                            </div>
                          </td>
                          <td>
                            <strong>{app.opportunityTitle}</strong>
                            <div className="table-sub">{app.company}</div>
                          </td>
                          <td>
                            <span className="match-pill-inline">{app.matchScore}% Match</span>
                          </td>
                          <td>
                            <strong>{app.cgpaAtApply} CGPA</strong>
                            <div className="table-sub">{app.isEligible ? 'Eligible' : 'Below Cutoff'}</div>
                          </td>
                          <td>
                            <select
                              className="builder-select compact-select"
                              value={app.status}
                              onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            >
                              {PIPELINE_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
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
        <p>SkillSync &bull; Industry Recruiter ATS &amp; Campus Placement Portal</p>
      </footer>
    </div>
  );
}
