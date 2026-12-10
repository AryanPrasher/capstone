import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { buildApiUrl } from '../utils/api';
import { FALLBACK_BENCHMARKS, FALLBACK_OPPORTUNITIES, PROFICIENCY_LEVELS } from '../data/fallbackData';
import { evaluateProfileLocally } from '../utils/skillEvaluator';

export default function HomePage() {
  const { token, currentUser, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTpos: 0,
    totalRecruiters: 0,
    totalOpportunities: FALLBACK_OPPORTUNITIES.length,
    totalApplications: 0,
    totalBenchmarks: FALLBACK_BENCHMARKS.length,
    totalSkills: 34
  });
  const [benchmarks, setBenchmarks] = useState(FALLBACK_BENCHMARKS);
  const [opportunities, setOpportunities] = useState(FALLBACK_OPPORTUNITIES);
  const [previewRoleId, setPreviewRoleId] = useState('fullstack_mern');
  const [previewProficiency, setPreviewProficiency] = useState('Intermediate');
  const [userSkills, setUserSkills] = useState(null);

  useEffect(() => {
    async function loadLandingData() {
      try {
        const reqs = [
          fetch(buildApiUrl('/api/portal/stats')),
          fetch(buildApiUrl('/api/skills/benchmarks')),
          fetch(buildApiUrl('/api/skills/opportunities'))
        ];
        if (token && currentUser?.role === 'student') {
          reqs.push(
            fetch(buildApiUrl('/api/skills/my-profile'), {
              headers: { Authorization: `Bearer ${token}` }
            })
          );
        }

        const [statsRes, benchRes, oppRes, profileRes] = await Promise.all(reqs);

        if (statsRes.ok) {
          const sData = await statsRes.json();
          if (sData.stats) setStats(sData.stats);
        }
        if (benchRes.ok) {
          const bData = await benchRes.json();
          if (bData.benchmarks?.length) setBenchmarks(bData.benchmarks);
        }
        if (oppRes.ok) {
          const oData = await oppRes.json();
          if (oData.opportunities?.length) setOpportunities(oData.opportunities);
        }
        if (profileRes?.ok) {
          const pData = await profileRes.json();
          if (pData.profile?.skills?.length) {
            setUserSkills(pData.profile.skills);
            if (pData.profile.targetRole) setPreviewRoleId(pData.profile.targetRole);
          }
        }
      } catch {
        // Keep graceful defaults if backend is offline
      }
    }
    loadLandingData();
  }, [token, currentUser?.role]);

  // Dynamically calculate Home Page diagnostic card from live benchmark & proficiency level
  const livePreview = useMemo(() => {
    const activeBench = benchmarks.find((b) => b.id === previewRoleId) || benchmarks[0];
    const simulatedSkills =
      userSkills && userSkills.length > 0
        ? userSkills
        : (activeBench?.requiredSkills || [])
            .slice(0, Math.max(3, (activeBench?.requiredSkills?.length || 6) - 2))
            .map((req) => ({
              id: req.id,
              name: req.name,
              proficiency: previewProficiency
            }));

    return evaluateProfileLocally(
      {
        name: currentUser?.name || 'Sample Candidate',
        institutionName: currentUser?.institutionName || 'Apex Institute',
        degree: 'B.Tech CSE',
        cgpa: 8.4,
        targetRole: previewRoleId,
        skills: simulatedSkills
      },
      benchmarks,
      opportunities
    );
  }, [benchmarks, opportunities, previewRoleId, previewProficiency, userSkills, currentUser]);

  const getWorkspacePath = () => {
    if (currentUser?.role === 'institution_tpo') return '/tpo';
    if (currentUser?.role === 'industry_recruiter') return '/recruiter';
    return '/skills';
  };

  const getWorkspaceLabel = () => {
    if (currentUser?.role === 'institution_tpo') return '🏛️ Open TPO Portal';
    if (currentUser?.role === 'industry_recruiter') return '💼 Open Recruiter ATS';
    return '🎯 Open Skill Engine';
  };

  return (
    <div className="app-viewport home-viewport">
      <div className="ambient-blob blob-1" />
      <div className="ambient-blob blob-2" />
      <div className="ambient-grid-overlay" />

      {/* Top Navigation */}
      <header className="app-topbar skill-topbar home-topbar">
        <div className="brand-badge" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="brand-sparkle">✦</span>
          <span className="brand-name">SkillSync</span>
          <span className="brand-tag">Academia-Industry Portal</span>
        </div>

        <nav className="home-nav-links">
          <a href="#pillars" className="home-nav-link">Stakeholders</a>
          <a href="#benchmarks" className="home-nav-link">Role Benchmarks</a>
          <a href="#drives" className="home-nav-link">Campus Drives</a>
          <button type="button" className="home-nav-link as-btn" onClick={() => navigate('/skills')}>
            Skill Engine
          </button>
        </nav>

        <div className="topbar-actions">
          {isAuthenticated ? (
            <div className="auth-user-pill-container">
              <button
                type="button"
                className="topbar-nav-action-btn primary-nav-cta"
                onClick={() => navigate(getWorkspacePath())}
              >
                {getWorkspaceLabel()} &rarr;
              </button>
              <button
                type="button"
                className="topbar-nav-action-btn signout-btn"
                onClick={logout}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="topbar-nav-action-btn"
                onClick={() => navigate('/login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="topbar-nav-action-btn primary-nav-cta"
                onClick={() => navigate('/register')}
              >
                <strong>Get Started &rarr;</strong>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="home-main-container">
        {/* Hero Desktop Split Section */}
        <section className="home-hero-grid">
          <div className="home-hero-left">
            <span className="hero-eyebrow">
              SDG 4 &bull; SDG 8 &bull; SDG 17 &bull; Competency Intelligence System
            </span>
            <h1 className="home-hero-title">
              Bridge Academic Curricula with <span className="gradient-accent">Industry-Ready</span> Hiring
            </h1>
            <p className="home-hero-subtitle">
              SkillSync unifies students, college Training &amp; Placement Officers (TPOs), and corporate recruiters on a weighted competency engine — pinpointing real skill gaps, automating eligibility checks, and managing campus placement drives end to end.
            </p>

            <div className="home-cta-row">
              <button
                type="button"
                className="home-cta-primary"
                onClick={() => navigate(isAuthenticated ? getWorkspacePath() : '/skills')}
              >
                <span>{isAuthenticated ? getWorkspaceLabel() : '⚡ Try Skill Mapping Engine'}</span>
              </button>
              <button
                type="button"
                className="home-cta-secondary"
                onClick={() => navigate(isAuthenticated ? '/skills' : '/register')}
              >
                {isAuthenticated ? '📝 Edit My Student Profile' : 'Create Student / TPO / Recruiter Account'}
              </button>
            </div>

            {/* Live MongoDB Telemetry Strip */}
            <div className="home-kpi-strip">
              <div className="home-kpi-item">
                <span className="kpi-num">{stats.totalSkills}+</span>
                <span className="kpi-lbl">Verified Skills</span>
              </div>
              <div className="home-kpi-divider" />
              <div className="home-kpi-item">
                <span className="kpi-num">{stats.totalBenchmarks}</span>
                <span className="kpi-lbl">Role Benchmarks</span>
              </div>
              <div className="home-kpi-divider" />
              <div className="home-kpi-item">
                <span className="kpi-num">{stats.totalOpportunities}</span>
                <span className="kpi-lbl">Active Drives</span>
              </div>
              <div className="home-kpi-divider" />
              <div className="home-kpi-item">
                <span className="kpi-num">{stats.totalUsers}</span>
                <span className="kpi-lbl">Registered Accounts</span>
              </div>
              <div className="home-kpi-divider" />
              <div className="home-kpi-item">
                <span className="kpi-num">{stats.totalApplications}</span>
                <span className="kpi-lbl">Applications Logged</span>
              </div>
            </div>
          </div>

          {/* Right: Live Dynamic Engine Snapshot Showcase */}
          <div className="home-hero-visual-card">
            <div className="visual-card-top">
              <div>
                <span className="visual-tag">
                  {userSkills ? 'Your Live MongoDB Diagnostic' : 'Interactive Proficiency Engine'}
                </span>
                <h3>{livePreview.skillAnalysis.benchmark.title}</h3>
              </div>
              <div
                className="visual-score-circle"
                style={{ borderColor: livePreview.skillAnalysis.badgeColor }}
              >
                <span>{livePreview.skillAnalysis.matchScore}%</span>
                <small>Match</small>
              </div>
            </div>

            <div className="preview-controls-bar">
              <div className="preview-pill-row">
                {benchmarks.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={`preview-chip-btn ${previewRoleId === b.id ? 'active' : ''}`}
                    onClick={() => setPreviewRoleId(b.id)}
                  >
                    {b.title.split(' ')[0]} {b.title.split(' ')[1] || ''}
                  </button>
                ))}
              </div>
              {!userSkills && (
                <div className="preview-prof-row">
                  <span>Skill Proficiency:</span>
                  <div className="preview-prof-pills">
                    {PROFICIENCY_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={`preview-prof-pill ${previewProficiency === lvl ? 'active' : ''}`}
                        onClick={() => setPreviewProficiency(lvl)}
                      >
                        {lvl.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="visual-skill-rows">
              {livePreview.skillAnalysis.matchedSkills.slice(0, 2).map((ms) => (
                <div key={ms.id} className="v-skill-row matched">
                  <span>✓ {ms.name} ({ms.studentLevel})</span>
                  <strong>{ms.matchPercentage}%</strong>
                </div>
              ))}
              {livePreview.skillAnalysis.missingSkills.slice(0, 1).map((gap) => (
                <div key={gap.id} className="v-skill-row gap">
                  <span>⚠ {gap.name} (Req: {gap.requiredLevel})</span>
                  <strong>{gap.severity}</strong>
                </div>
              ))}
              {livePreview.skillAnalysis.missingSkills.length === 0 && (
                <div className="v-skill-row matched">
                  <span>✓ All Core Competencies Satisfied</span>
                  <strong>{livePreview.skillAnalysis.readinessLevel}</strong>
                </div>
              )}
            </div>

            <div className="visual-db-bar">
              <span className="db-pill">users ({stats.totalUsers})</span>
              <span className="db-pill">benchmarks ({stats.totalBenchmarks})</span>
              <span className="db-pill">opportunities ({stats.totalOpportunities})</span>
              <span className="db-pill">applications ({stats.totalApplications})</span>
            </div>
          </div>
        </section>

        {/* Multi-Stakeholder Ecosystem Pillars */}
        <section id="pillars" className="home-section">
          <div className="home-section-head">
            <span className="hero-eyebrow">Three Connected Portals</span>
            <h2>Built for Every Stakeholder in Campus Placements</h2>
          </div>

          <div className="pillars-grid">
            <div className="pillar-card">
              <div className="pillar-icon">🎓</div>
              <h3>Students &amp; Scholars</h3>
              <p>
                Build a verified profile, auto-extract skills from resume text, compare readiness across 4 career tracks, and apply directly to eligible campus drives.
              </p>
              <button type="button" className="pillar-link-btn" onClick={() => navigate('/skills')}>
                Open Student Workspace &rarr;
              </button>
            </div>

            <div className="pillar-card">
              <div className="pillar-icon">🏛️</div>
              <h3>College / TPO Cell</h3>
              <p>
                Monitor cohort average CGPA and skill readiness, identify batch-wide technical deficiencies, and digitally verify student academic credentials.
              </p>
              <button
                type="button"
                className="pillar-link-btn"
                onClick={() => navigate(currentUser?.role === 'institution_tpo' ? '/tpo' : '/register')}
              >
                {currentUser?.role === 'institution_tpo' ? 'Open TPO Dashboard →' : 'Register as TPO →'}
              </button>
            </div>

            <div className="pillar-card">
              <div className="pillar-icon">💼</div>
              <h3>Industry Recruiters</h3>
              <p>
                Publish role-aligned campus drives directly to MongoDB, review applicants automatically ranked by compatibility score, and manage shortlisting stages.
              </p>
              <button
                type="button"
                className="pillar-link-btn"
                onClick={() => navigate(currentUser?.role === 'industry_recruiter' ? '/recruiter' : '/register')}
              >
                {currentUser?.role === 'industry_recruiter' ? 'Open Recruiter ATS →' : 'Register as Recruiter →'}
              </button>
            </div>
          </div>
        </section>

        {/* Industry Benchmark Tracks */}
        <section id="benchmarks" className="home-section">
          <div className="home-section-head">
            <span className="hero-eyebrow">Standardized Competency Models</span>
            <h2>Industry Role Benchmarks</h2>
          </div>

          <div className="home-benchmarks-grid">
            {benchmarks.map((b) => (
              <div key={b.id} className="home-benchmark-card">
                <span className="bench-domain">{b.domain}</span>
                <h3>{b.title}</h3>
                <p>{b.description}</p>
                <div className="bench-salary-row">
                  <span>Stipend: <strong>{b.averageStipend}</strong></span>
                  <span>CTC: <strong>{b.averagePackage}</strong></span>
                </div>
                <div className="bench-skills-mini">
                  {(b.requiredSkills || []).slice(0, 5).map((s) => (
                    <span key={s.id} className="mini-skill-chip">{s.name}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active Campus Drives Preview */}
        <section id="drives" className="home-section">
          <div className="home-section-head row-between">
            <div>
              <span className="hero-eyebrow">Live Placement Pipeline</span>
              <h2>Active Internships &amp; Campus Drives</h2>
            </div>
            <button type="button" className="topbar-nav-action-btn" onClick={() => navigate('/skills')}>
              View &amp; Match All Drives &rarr;
            </button>
          </div>

          <div className="home-drives-grid">
            {opportunities.slice(0, 4).map((opp) => (
              <div key={opp.id} className="home-drive-card">
                <div className="drive-top-meta">
                  <span className="opp-partner-tag">{opp.partnerType}</span>
                  <span className="drive-cgpa-tag">Min {opp.minCgpa} CGPA</span>
                </div>
                <h3>{opp.title}</h3>
                <p className="opp-company">{opp.company} &bull; {opp.location}</p>
                <div className="drive-pay-row">
                  <span className="spec-val stipend">{opp.stipend}</span>
                  <span className="spec-val">{opp.fullTimePackage}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="portal-footer">
        <p>
          SkillSync &bull; Portal for Academia-Industry Collaboration for Skill Mapping, Internships and Placement &bull; Powered by React, Express &amp; MongoDB Atlas
        </p>
      </footer>
    </div>
  );
}
