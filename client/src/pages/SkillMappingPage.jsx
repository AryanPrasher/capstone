import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import {
  FALLBACK_BENCHMARKS,
  FALLBACK_OPPORTUNITIES,
  PROFICIENCY_LEVELS,
  LEVEL_COLORS
} from '../data/fallbackData';
import { evaluateProfileLocally } from '../utils/skillEvaluator';
import { buildApiUrl, parseJsonSafely } from '../utils/api';

export default function SkillMappingPage() {
  const { token, currentUser, logout, showToast } = useAuth();
  const navigate = useNavigate();

  // Active main tab: 'builder' | 'audit' | 'internships'
  const [activeTab, setActiveTab] = useState('builder');

  // Complete Student Profile State (Built by user)
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('skillsync_custom_profile');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      name: currentUser?.name || 'Aryan Prasher',
      degree: 'B.Tech Computer Science & Engineering',
      institutionName: currentUser?.institutionName || 'Apex Institute of Technology',
      cgpa: 8.6,
      graduationYear: 2026,
      studentId: 'CS2022-892',
      bio: 'Aspiring Full Stack Engineer passionate about building scalable, high-performance web systems and cloud services.',
      githubUrl: 'https://github.com/aryanprasher',
      linkedinUrl: 'https://linkedin.com/in/aryanprasher',
      portfolioUrl: 'https://aryanprasher.dev',
      targetRole: 'fullstack_mern',
      skills: [
        { id: 'react', name: 'React.js', proficiency: 'Advanced', category: 'Frontend Development' },
        { id: 'javascript', name: 'JavaScript (ES6+)', proficiency: 'Advanced', category: 'Frontend Development' },
        { id: 'nodejs', name: 'Node.js', proficiency: 'Intermediate', category: 'Backend & APIs' },
        { id: 'express', name: 'Express.js', proficiency: 'Intermediate', category: 'Backend & APIs' },
        { id: 'mongodb', name: 'MongoDB (NoSQL)', proficiency: 'Intermediate', category: 'Databases & Storage' },
        { id: 'rest_api', name: 'RESTful API Design', proficiency: 'Intermediate', category: 'Backend & APIs' },
        { id: 'git_github', name: 'Git & Version Control', proficiency: 'Advanced', category: 'Core Computer Science & Soft Skills' }
      ],
      projects: [
        {
          id: 'proj_1',
          title: 'Portal for Academia-Industry Collaboration',
          description: 'A full-stack collaboration system mapping student skills against industry-defined role requirements with automated diagnostic gap analysis.',
          techStack: ['React 19', 'Node.js', 'Express', 'MongoDB'],
          githubUrl: 'https://github.com/aryanprasher/capstone',
          liveUrl: 'http://localhost:5173'
        }
      ],
      certifications: [
        {
          id: 'cert_1',
          name: 'Meta Front-End Developer Professional Certificate',
          issuer: 'Coursera & Meta',
          issueYear: '2025',
          credentialUrl: 'https://coursera.org/verify/meta-frontend'
        }
      ]
    };
  });

  const [benchmarks, setBenchmarks] = useState(FALLBACK_BENCHMARKS);
  const [opportunities, setOpportunities] = useState(FALLBACK_OPPORTUNITIES);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [auditResult, setAuditResult] = useState(null);
  const [isAuditing, setIsAuditing] = useState(false);

  // Sub-modals for adding custom item
  const [showAddSkillModal, setShowAddSkillModal] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Frontend Development');
  const [newSkillProficiency, setNewSkillProficiency] = useState('Intermediate');

  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjStack, setNewProjStack] = useState('');
  const [newProjGithub, setNewProjGithub] = useState('');

  const [showAddCertModal, setShowAddCertModal] = useState(false);
  const [newCertName, setNewCertName] = useState('');
  const [newCertIssuer, setNewCertIssuer] = useState('');
  const [newCertYear, setNewCertYear] = useState('2025');

  const [verifiedByTpo, setVerifiedByTpo] = useState(false);
  const [myApplications, setMyApplications] = useState([]);
  const [applyingOppId, setApplyingOppId] = useState(null);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeText, setResumeText] = useState('');

  // Load backend data & authenticated MongoDB profile + applications
  useEffect(() => {
    async function loadInitial() {
      try {
        const requests = [
          fetch(buildApiUrl('/api/skills/benchmarks')),
          fetch(buildApiUrl('/api/skills/taxonomy')),
          fetch(buildApiUrl('/api/skills/opportunities'))
        ];
        if (token) {
          requests.push(
            fetch(buildApiUrl('/api/skills/my-profile'), {
              headers: { Authorization: `Bearer ${token}` }
            }),
            fetch(buildApiUrl('/api/portal/applications/mine'), {
              headers: { Authorization: `Bearer ${token}` }
            })
          );
        }

        const [benchRes, taxRes, oppRes, profileRes, appsRes] = await Promise.all(requests);

        if (benchRes.ok) {
          const bData = await benchRes.json();
          if (bData.benchmarks?.length) setBenchmarks(bData.benchmarks);
        }

        if (taxRes.ok) {
          const tData = await taxRes.json();
          if (tData.skills?.length) setAvailableSkills(tData.skills);
        }

        if (oppRes.ok) {
          const oData = await oppRes.json();
          if (oData.opportunities?.length) setOpportunities(oData.opportunities);
        }

        if (profileRes?.ok) {
          const pData = await profileRes.json();
          setVerifiedByTpo(Boolean(pData.verifiedByTpo));
          if (pData.profile) {
            setProfile((prev) => ({
              ...prev,
              ...pData.profile,
              name: currentUser?.name || pData.profile.name || prev.name,
              institutionName: currentUser?.institutionName || pData.profile.institutionName || prev.institutionName
            }));
          }
          if (pData.audit) {
            setAuditResult(pData.audit);
          }
        } else if (token) {
          setAuditResult((prev) => prev || evaluateProfileLocally(profile, benchmarks, opportunities));
        }

        if (appsRes?.ok) {
          const aData = await appsRes.json();
          if (Array.isArray(aData.applications)) setMyApplications(aData.applications);
        }
      } catch (err) {
        console.warn('Backend API note:', err.message);
      }
    }
    loadInitial();
  }, [token]);

  // Save profile to local storage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('skillsync_custom_profile', JSON.stringify(profile));
    } catch (e) {
      console.error(e);
    }
  }, [profile]);

  // Live reactive recalculation whenever skills, proficiency levels, CGPA, or targetRole change
  useEffect(() => {
    if (!benchmarks.length) return;
    setAuditResult(evaluateProfileLocally(profile, benchmarks, opportunities));
  }, [profile, benchmarks, opportunities]);

  // Run Profile Check & Diagnostic Engine (persists to MongoDB when logged in)
  const runProfileCheck = async (profileData = profile, persist = true) => {
    setIsAuditing(true);
    const shouldPersist = persist && !!token;
    try {
      const endpoint = shouldPersist ? '/api/skills/my-profile' : '/api/skills/check-and-suggest';
      const method = shouldPersist ? 'PUT' : 'POST';
      const headers = { 'Content-Type': 'application/json' };
      if (shouldPersist) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(buildApiUrl(endpoint), {
        method,
        headers,
        body: JSON.stringify(profileData)
      });

      const data = await parseJsonSafely(res);

      if (res.ok && data?.audit) {
        setAuditResult(data.audit);
        setActiveTab('audit');
        showToast(
          shouldPersist ? 'Profile Saved to MongoDB & Suggestions Updated!' : 'Profile Checked & Suggestions Generated!',
          'success'
        );
        return;
      }

      if (shouldPersist) {
        showToast(data?.message || 'Could not save profile to MongoDB; showing local evaluation.', 'error');
      }
    } catch (e) {
      console.warn('API audit note, running local evaluator:', e.message);
      if (shouldPersist) {
        showToast('Backend unreachable; showing local evaluation (changes saved locally only).', 'error');
      }
    } finally {
      setIsAuditing(false);
    }

    // Client-side fallback evaluator matching the algorithm
    const fallbackAudit = evaluateProfileLocally(profileData, benchmarks, opportunities);

    setAuditResult(fallbackAudit);
    setActiveTab('audit');
    if (!shouldPersist) {
      showToast('Profile Checked & Suggestions Generated!', 'success');
    }
  };

  // Ensure initial audit is populated on mount
  useEffect(() => {
    if (!auditResult) {
      setAuditResult(evaluateProfileLocally(profile, benchmarks, opportunities));
    }
  }, []);

  // Handlers for profile editing
  const handleUpdateField = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdateProficiency = (skillName, newLevel) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.name === skillName ? { ...s, proficiency: newLevel } : s))
    }));
    showToast(`Updated ${skillName} to ${newLevel}`, 'info');
  };

  const handleRemoveSkill = (skillName) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.name !== skillName)
    }));
    showToast(`Removed ${skillName}`, 'info');
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    const clean = newSkillName.trim();
    const normClean = clean.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (profile.skills.some((s) => s.name.toLowerCase().replace(/[^a-z0-9]/g, '') === normClean)) {
      showToast(`${clean} is already added`, 'error');
      return;
    }
    const matchedTax = availableSkills.find(
      (s) => s.name.toLowerCase() === clean.toLowerCase() || s.id.toLowerCase() === clean.toLowerCase()
    );
    const skillObj = {
      id: matchedTax?.id || clean.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      name: matchedTax?.name || clean,
      proficiency: newSkillProficiency,
      category: matchedTax?.category || newSkillCategory
    };
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, skillObj] }));
    setNewSkillName('');
    setShowAddSkillModal(false);
    showToast(`Added ${skillObj.name} (${newSkillProficiency})`, 'success');
  };

  const handleAddProject = (e) => {
    e.preventDefault();
    if (!newProjTitle.trim()) return;
    const projObj = {
      id: 'proj_' + Date.now(),
      title: newProjTitle.trim(),
      description: newProjDesc.trim(),
      techStack: newProjStack.split(',').map((s) => s.trim()).filter(Boolean),
      githubUrl: newProjGithub.trim(),
      liveUrl: ''
    };
    setProfile((prev) => ({ ...prev, projects: [...prev.projects, projObj] }));
    setNewProjTitle('');
    setNewProjDesc('');
    setNewProjStack('');
    setNewProjGithub('');
    setShowAddProjectModal(false);
    showToast('Project added to portfolio!', 'success');
  };

  const handleRemoveProject = (projId) => {
    setProfile((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== projId) }));
    showToast('Project removed', 'info');
  };

  const handleAddCert = (e) => {
    e.preventDefault();
    if (!newCertName.trim()) return;
    const certObj = {
      id: 'cert_' + Date.now(),
      name: newCertName.trim(),
      issuer: newCertIssuer.trim(),
      issueYear: newCertYear.trim(),
      credentialUrl: ''
    };
    setProfile((prev) => ({ ...prev, certifications: [...prev.certifications, certObj] }));
    setNewCertName('');
    setNewCertIssuer('');
    setShowAddCertModal(false);
    showToast('Certification added!', 'success');
  };

  const handleRemoveCert = (certId) => {
    setProfile((prev) => ({ ...prev, certifications: prev.certifications.filter((c) => c.id !== certId) }));
    showToast('Certification removed', 'info');
  };

  // Scan pasted resume text and auto-import matched standardized skills
  const handleExtractFromResume = (e) => {
    e.preventDefault();
    const raw = resumeText.toLowerCase();
    if (!raw.trim()) {
      showToast('Paste some resume or project text first.', 'error');
      return;
    }

    const aliasMap = {
      react: ['react', 'reactjs', 'react.js'],
      javascript: ['javascript', 'es6', 'js'],
      typescript: ['typescript', 'ts'],
      html_css: ['html', 'css', 'html5', 'css3'],
      tailwind: ['tailwind', 'tailwindcss'],
      nextjs: ['next.js', 'nextjs'],
      vue: ['vue', 'vuejs'],
      nodejs: ['node.js', 'nodejs', 'node'],
      express: ['express', 'expressjs'],
      python: ['python'],
      java: ['java', 'spring boot', 'springboot'],
      rest_api: ['rest', 'restful', 'api'],
      graphql: ['graphql'],
      django: ['django', 'fastapi'],
      mongodb: ['mongodb', 'mongo', 'nosql'],
      postgresql: ['postgres', 'postgresql', 'sql'],
      mysql: ['mysql'],
      redis: ['redis'],
      docker: ['docker', 'container'],
      kubernetes: ['kubernetes', 'k8s'],
      aws: ['aws', 'amazon web services'],
      cicd: ['ci/cd', 'cicd', 'github actions'],
      linux: ['linux', 'ubuntu', 'bash'],
      machine_learning: ['machine learning', 'scikit-learn', 'sklearn'],
      deep_learning: ['deep learning', 'pytorch', 'tensorflow', 'neural network'],
      nlp: ['nlp', 'natural language processing', 'llm', 'huggingface'],
      data_analysis: ['pandas', 'numpy'],
      dsa: ['data structures', 'algorithms', 'dsa', 'leetcode'],
      dbms: ['dbms', 'database management'],
      os_networking: ['operating system', 'computer networks'],
      system_design: ['system design', 'microservices'],
      git_github: ['git', 'github']
    };

    const existingKeys = new Set(
      profile.skills.map((s) => (s.id || s.name).toLowerCase().replace(/[^a-z0-9]/g, ''))
    );

    const detected = [];
    Object.entries(aliasMap).forEach(([skillId, terms]) => {
      if (existingKeys.has(skillId.replace(/[^a-z0-9]/g, ''))) return;
      const found = terms.some((term) => raw.includes(term));
      if (found) {
        const tax = availableSkills.find((s) => s.id === skillId);
        if (tax && !existingKeys.has(tax.name.toLowerCase().replace(/[^a-z0-9]/g, ''))) {
          detected.push({
            id: tax.id,
            name: tax.name,
            proficiency: 'Intermediate',
            category: tax.category
          });
        }
      }
    });

    if (detected.length === 0) {
      showToast('No new unrecognized skills found in the pasted text.', 'info');
      setShowResumeModal(false);
      return;
    }

    setProfile((prev) => ({ ...prev, skills: [...prev.skills, ...detected] }));
    setResumeText('');
    setShowResumeModal(false);
    showToast(`Extracted and added ${detected.length} skill(s) from resume!`, 'success');
  };

  // Persist opportunity application to MongoDB applications collection
  const handleApplyToDrive = async (opp) => {
    if (!token) {
      showToast('Please sign in or register as a Student to submit an application.', 'info');
      navigate('/login');
      return;
    }
    setApplyingOppId(opp.id);
    try {
      const res = await fetch(buildApiUrl('/api/portal/applications'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          opportunityId: opp.id,
          opportunityTitle: opp.title,
          company: opp.company,
          matchScore: opp.matchPercentage ?? 0,
          cgpaAtApply: Number(profile.cgpa) || 0,
          isEligible: opp.isEligible !== false
        })
      });
      const data = await parseJsonSafely(res);
      if (res.ok && data?.success) {
        setMyApplications((prev) => [data.application, ...prev]);
        showToast(data.message, 'success');
      } else if (res.status === 409 && data?.application) {
        setMyApplications((prev) =>
          prev.some((a) => a.opportunityId === opp.id) ? prev : [data.application, ...prev]
        );
        showToast(data.message, 'info');
      } else {
        showToast(data?.message || 'Could not submit application.', 'error');
      }
    } catch {
      showToast('Failed to submit application to backend.', 'error');
    } finally {
      setApplyingOppId(null);
    }
  };

  const currentBenchmark = benchmarks.find((b) => b.id === profile.targetRole) || benchmarks[0];

  return (
    <div className="app-viewport skill-page-viewport">
      {/* Ambient background decoration */}
      <div className="ambient-blob blob-1" />
      <div className="ambient-blob blob-2" />
      <div className="ambient-grid-overlay" />

      {/* Top Floating App Bar */}
      <header className="app-topbar skill-topbar">
        <div className="brand-badge" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="brand-sparkle">✦</span>
          <span className="brand-name">SkillSync</span>
          <span className="brand-tag">Academia-Industry Collaboration Portal</span>
        </div>

        {/* Core Navigation Mode Switcher */}
        <nav className="skill-nav-links">
          <button
            type="button"
            className="nav-pill"
            onClick={() => navigate('/')}
          >
            <span>🏠</span>
            <span>Home</span>
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'builder' ? 'active' : ''}`}
            onClick={() => setActiveTab('builder')}
          >
            <span>📝</span>
            <span>1. Make My Profile</span>
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'audit' ? 'active' : ''}`}
            onClick={() => {
              if (!auditResult) runProfileCheck();
              else setActiveTab('audit');
            }}
          >
            <span>🔍</span>
            <span>2. Checked &amp; Suggestions</span>
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'internships' ? 'active' : ''}`}
            onClick={() => setActiveTab('internships')}
          >
            <span>💼</span>
            <span>3. Matched Internships ({myApplications.length} Applied)</span>
          </button>
          {currentUser?.role === 'institution_tpo' && (
            <button type="button" className="nav-pill" onClick={() => navigate('/tpo')}>
              <span>🏛️</span>
              <span>TPO Portal</span>
            </button>
          )}
          {currentUser?.role === 'industry_recruiter' && (
            <button type="button" className="nav-pill" onClick={() => navigate('/recruiter')}>
              <span>📊</span>
              <span>Recruiter ATS</span>
            </button>
          )}
        </nav>

        <div className="topbar-actions">
          {currentUser ? (
            <div className="auth-user-pill-container">
              <div className="auth-user-chip">
                <span className="user-dot" />
                <span className="user-chip-name">{currentUser.name}</span>
                <span className="user-chip-role">
                  {currentUser.role === 'institution_tpo'
                    ? '🏛️ College TPO'
                    : currentUser.role === 'industry_recruiter'
                    ? '💼 Recruiter'
                    : '🎓 Student'}
                </span>
              </div>
              <button
                type="button"
                className="topbar-nav-action-btn signout-btn"
                onClick={() => {
                  logout();
                  navigate('/login');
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

      {/* Main Container */}
      <main className="skill-stage-container">
        {/* Banner Section emphasizing Capstone Title */}
        <div className="skill-hero-banner">
          <div className="hero-content">
            <span className="hero-eyebrow">
              Capstone Project Core Objective &bull; Academia-Industry Alignment
            </span>
            <h1 className="hero-title">
              Skill Mapping, Internships &amp; Placement Diagnostic Portal
            </h1>
            <p className="hero-description">
              Create your verified student profile, select your target industry role, and let our intelligent engine check your competencies, detect skill gaps, and match you with active internship and placement opportunities.
            </p>
          </div>

          {/* Quick Metrics Action */}
          <div className="hero-score-badge-card">
            <div className="score-ring-wrapper">
              <svg className="score-ring-svg" viewBox="0 0 100 100">
                <circle className="ring-bg" cx="50" cy="50" r="42" />
                <circle
                  className="ring-progress"
                  cx="50"
                  cy="50"
                  r="42"
                  strokeDasharray="264"
                  strokeDashoffset={264 - (264 * (auditResult?.skillAnalysis?.matchScore ?? 0)) / 100}
                  style={{ stroke: auditResult?.skillAnalysis?.badgeColor || '#6b21a8' }}
                />
              </svg>
              <div className="score-ring-text">
                <span className="score-number">{auditResult?.skillAnalysis?.matchScore ?? 0}%</span>
                <span className="score-label">Match</span>
              </div>
            </div>

            <div className="hero-score-meta">
              <span
                className="readiness-pill"
                style={{
                  borderColor: auditResult?.skillAnalysis?.badgeColor || '#10b981',
                  color: auditResult?.skillAnalysis?.badgeColor || '#10b981'
                }}
              >
                ● {auditResult?.skillAnalysis?.readinessLevel || 'Evaluated'}
              </span>
              <p className="target-role-label">Target Role Benchmark:</p>
              <h3 className="target-role-title">{currentBenchmark.title}</h3>
              <button
                type="button"
                className="audit-cta-btn"
                onClick={() => runProfileCheck()}
                disabled={isAuditing}
              >
                {isAuditing ? 'Auditing...' : '⚡ Check & Suggest Now'}
              </button>
            </div>
          </div>
        </div>

        {/* TAB 1: MAKE MY PROFILE BY MY OWN */}
        {activeTab === 'builder' && (
          <div className="profile-builder-view">
            <div className="builder-header-banner">
              <div>
                <h2>Step 1: Build Your Own Verified Profile</h2>
                <p>Customize your academics, CGPA, verified technical skills, projects, and target career domain.</p>
              </div>
              <button
                type="button"
                className="primary-check-profile-btn"
                onClick={() => runProfileCheck()}
                disabled={isAuditing}
              >
                <span>{isAuditing ? 'Checking Profile...' : '✨ Save & Check My Profile →'}</span>
              </button>
            </div>

            {/* Profile Form Cards Grid */}
            <div className="builder-form-grid">
              {/* Card 1: Academic & Personal Credentials */}
              <div className="builder-card">
                <div className="builder-card-title-row">
                  <span className="card-badge-num">1</span>
                  <h3>Academic &amp; Student Credentials</h3>
                </div>

                <div className="form-fields-grid">
                  <div className="builder-field">
                    <label>Full Name</label>
                    <input
                      type="text"
                      className="builder-input"
                      value={profile.name}
                      onChange={(e) => handleUpdateField('name', e.target.value)}
                      placeholder="e.g. Aryan Prasher"
                    />
                  </div>

                  <div className="builder-field">
                    <label>College / University</label>
                    <input
                      type="text"
                      className="builder-input"
                      value={profile.institutionName}
                      onChange={(e) => handleUpdateField('institutionName', e.target.value)}
                      placeholder="e.g. Apex Institute of Technology"
                    />
                  </div>

                  <div className="builder-field">
                    <label>Degree &amp; Department</label>
                    <input
                      type="text"
                      className="builder-input"
                      value={profile.degree}
                      onChange={(e) => handleUpdateField('degree', e.target.value)}
                      placeholder="e.g. B.Tech Computer Science"
                    />
                  </div>

                  <div className="builder-field-row">
                    <div className="builder-field">
                      <label>Current CGPA (Out of 10)</label>
                      <input
                        type="number"
                        step="0.1"
                        max="10"
                        min="0"
                        className="builder-input"
                        value={profile.cgpa}
                        onChange={(e) => handleUpdateField('cgpa', e.target.value)}
                        placeholder="e.g. 8.6"
                      />
                    </div>
                    <div className="builder-field">
                      <label>Graduation Batch Year</label>
                      <input
                        type="number"
                        className="builder-input"
                        value={profile.graduationYear}
                        onChange={(e) => handleUpdateField('graduationYear', e.target.value)}
                        placeholder="2026"
                      />
                    </div>
                  </div>

                  <div className="builder-field">
                    <label>Target Dream Role Benchmark</label>
                    <select
                      className="builder-select"
                      value={profile.targetRole}
                      onChange={(e) => handleUpdateField('targetRole', e.target.value)}
                    >
                      {benchmarks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title} ({b.averagePackage})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="builder-field">
                    <label>Professional Bio / Objective</label>
                    <textarea
                      className="builder-textarea"
                      rows={2}
                      value={profile.bio}
                      onChange={(e) => handleUpdateField('bio', e.target.value)}
                      placeholder="Short summary of your career focus and technical ambitions..."
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: My Skills & Proficiency Inventory */}
              <div className="builder-card">
                <div className="builder-card-title-row">
                  <span className="card-badge-num">2</span>
                  <h3>My Technical Skills Inventory ({profile.skills.length})</h3>
                  <div className="builder-btn-group">
                    <button
                      type="button"
                      className="builder-action-btn secondary-action-btn"
                      onClick={() => setShowResumeModal(true)}
                    >
                      ⚡ Extract from Resume
                    </button>
                    <button
                      type="button"
                      className="builder-action-btn"
                      onClick={() => setShowAddSkillModal(true)}
                    >
                      + Add New Skill
                    </button>
                  </div>
                </div>

                <p className="card-help-text">
                  Self-rate your proficiency. Our engine evaluates this against industry expectations.
                </p>

                <div className="skills-builder-list">
                  {profile.skills.map((s) => (
                    <div key={s.name} className="builder-skill-pill-row">
                      <div className="skill-name-col">
                        <span className="b-skill-name">{s.name}</span>
                        <span className="b-skill-cat">{s.category}</span>
                      </div>

                      <div className="b-skill-levels">
                        {PROFICIENCY_LEVELS.map((lvl) => {
                          const isActive = s.proficiency === lvl;
                          return (
                            <button
                              key={lvl}
                              type="button"
                              className={`b-lvl-btn ${isActive ? 'active' : ''}`}
                              style={{
                                borderColor: isActive ? LEVEL_COLORS[lvl] : 'transparent',
                                color: isActive ? LEVEL_COLORS[lvl] : '#726d84'
                              }}
                              onClick={() => handleUpdateProficiency(s.name, lvl)}
                            >
                              {lvl.slice(0, 3)}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          className="b-remove-btn"
                          onClick={() => handleRemoveSkill(s.name)}
                          title="Delete skill"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 3: Real-World Projects & Portfolio */}
              <div className="builder-card">
                <div className="builder-card-title-row">
                  <span className="card-badge-num">3</span>
                  <h3>My Projects &amp; Practical Portfolio ({profile.projects.length})</h3>
                  <button
                    type="button"
                    className="builder-action-btn"
                    onClick={() => setShowAddProjectModal(true)}
                  >
                    + Add Project
                  </button>
                </div>

                <div className="projects-builder-list">
                  {profile.projects.length === 0 ? (
                    <div className="empty-sub-state">
                      No projects added yet. Click "+ Add Project" to showcase your GitHub work.
                    </div>
                  ) : (
                    profile.projects.map((proj) => (
                      <div key={proj.id || proj.title} className="builder-project-item">
                        <div className="proj-item-header">
                          <h4 className="proj-title">{proj.title}</h4>
                          <button
                            type="button"
                            className="b-remove-btn"
                            onClick={() => handleRemoveProject(proj.id)}
                          >
                            ×
                          </button>
                        </div>
                        <p className="proj-desc">{proj.description}</p>
                        <div className="proj-tech-tags">
                          {(proj.techStack || []).map((t) => (
                            <span key={t} className="tech-badge">{t}</span>
                          ))}
                        </div>
                        {proj.githubUrl && (
                          <a href={proj.githubUrl} target="_blank" rel="noreferrer" className="proj-github-link">
                            🔗 View GitHub Repository
                          </a>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Card 4: Verified Certifications */}
              <div className="builder-card">
                <div className="builder-card-title-row">
                  <span className="card-badge-num">4</span>
                  <h3>Certifications &amp; Credentials ({profile.certifications.length})</h3>
                  <button
                    type="button"
                    className="builder-action-btn"
                    onClick={() => setShowAddCertModal(true)}
                  >
                    + Add Certification
                  </button>
                </div>

                <div className="certs-builder-list">
                  {profile.certifications.length === 0 ? (
                    <div className="empty-sub-state">
                      No certifications added yet. Click "+ Add Certification" to add your courses.
                    </div>
                  ) : (
                    profile.certifications.map((cert) => (
                      <div key={cert.id || cert.name} className="builder-cert-item">
                        <div className="cert-item-header">
                          <div>
                            <h4 className="cert-title">🎖️ {cert.name}</h4>
                            <span className="cert-issuer">Issued by: {cert.issuer} ({cert.issueYear})</span>
                          </div>
                          <button
                            type="button"
                            className="b-remove-btn"
                            onClick={() => handleRemoveCert(cert.id)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Large CTA */}
            <div className="builder-bottom-cta-banner">
              <div className="cta-text">
                <h3>Ready to verify your profile against industry standards?</h3>
                <p>Our algorithm checks your profile, diagnoses skill gaps, and matches you with internships.</p>
              </div>
              <button
                type="button"
                className="glowing-check-btn"
                onClick={() => runProfileCheck()}
                disabled={isAuditing}
              >
                <span>{isAuditing ? 'Analyzing Profile...' : '✨ Run Full Diagnostic Check & Suggest Matches →'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: CHECKED & SUGGESTIONS (CORE TO THE TITLE) */}
        {activeTab === 'audit' && auditResult && (
          <div className="profile-audit-view">
            {/* Top Diagnostic Health Cards */}
            <div className="audit-metrics-bar">
              <div className="audit-stat-card">
                <span className="stat-title">Profile Completeness</span>
                <div className="stat-value-row">
                  <span className="stat-big-num">{auditResult.completeness}%</span>
                  <span className="stat-badge green">Verified Data</span>
                </div>
                <div className="stat-progress-bar">
                  <div className="stat-progress-fill" style={{ width: `${auditResult.completeness}%` }} />
                </div>
              </div>

              <div className="audit-stat-card">
                <span className="stat-title">Industry Role Match</span>
                <div className="stat-value-row">
                  <span className="stat-big-num">{auditResult.skillAnalysis.matchScore}%</span>
                  <span className="stat-badge" style={{ background: auditResult.skillAnalysis.badgeColor, color: '#fff' }}>
                    {auditResult.skillAnalysis.readinessLevel}
                  </span>
                </div>
                <span className="stat-note">Benchmark: {auditResult.skillAnalysis.benchmark.title}</span>
              </div>

              <div className="audit-stat-card">
                <span className="stat-title">Academic Eligibility</span>
                <div className="stat-value-row">
                  <span className="stat-big-num">{profile.cgpa} CGPA</span>
                  <span className="stat-badge green">
                    {verifiedByTpo
                      ? '✓ Verified by TPO'
                      : `${auditResult.matchedOpportunities.filter((o) => Number(profile.cgpa) >= o.minCgpa).length}/${auditResult.matchedOpportunities.length} Cutoffs Met`}
                  </span>
                </div>
                <span className="stat-note">Batch {profile.graduationYear} &bull; {profile.institutionName}</span>
              </div>

              <div className="audit-stat-card">
                <span className="stat-title">Eligible Internships</span>
                <div className="stat-value-row">
                  <span className="stat-big-num">
                    {auditResult.matchedOpportunities.filter((o) => o.isEligible).length} Drives
                  </span>
                  <span className="stat-badge purple">Direct Pipeline</span>
                </div>
                <button
                  type="button"
                  className="quick-view-opps-link"
                  onClick={() => setActiveTab('internships')}
                >
                  View Opportunities &rarr;
                </button>
              </div>
            </div>

            {/* Strategic Diagnostic Suggestions Banner */}
            <div className="diagnostic-suggestions-section">
              <div className="section-head">
                <h2>🎯 Diagnostic Check &amp; System Suggestions</h2>
                <span className="sub-tag">Automated feedback generated for your profile</span>
              </div>

              <div className="suggestions-stack">
                {(auditResult.suggestions || []).map((sug, i) => (
                  <div key={i} className={`suggestion-card card-${sug.type}`}>
                    <div className="sug-header">
                      <span className="sug-icon">
                        {sug.type === 'critical' ? '🚨' : sug.type === 'warning' ? '⚠️' : sug.type === 'opportunity' ? '💼' : '✓'}
                      </span>
                      <h4 className="sug-title">{sug.title}</h4>
                    </div>
                    <p className="sug-message">{sug.message}</p>
                    <div className="sug-action-row">
                      <strong>Recommended Action:</strong> {sug.action}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Two-Column Alignment & Gap Matrix */}
            <div className="skill-interactive-grid">
              {/* Matched Competencies Column */}
              <div className="grid-column">
                <div className="column-card-header">
                  <div>
                    <h2>✓ Matched Competencies ({auditResult.skillAnalysis.matchedSkills.length})</h2>
                    <span className="sub-text">Skills satisfying {currentBenchmark.title} requirements</span>
                  </div>
                </div>

                <div className="matched-chips-grid">
                  {auditResult.skillAnalysis.matchedSkills.map((m) => (
                    <div key={m.id} className="matched-chip">
                      <div className="matched-chip-top">
                        <span className="chip-skill-name">{m.name}</span>
                        <span className="chip-score-tag">{m.matchPercentage}%</span>
                      </div>
                      <div className="matched-chip-bottom">
                        <span className="level-badge required-badge">Req: {m.requiredLevel}</span>
                        <span className="level-badge student-badge">Mine: {m.studentLevel}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detected Skill Gaps Column */}
              <div className="grid-column">
                <div className="column-card-header">
                  <div>
                    <h2>⚠ Detected Skill Gaps ({auditResult.skillAnalysis.missingSkills.length})</h2>
                    <span className="sub-text">Missing skills required by industry recruiters</span>
                  </div>
                </div>

                {auditResult.skillAnalysis.missingSkills.length === 0 ? (
                  <div className="no-gaps-badge">
                    🎉 Outstanding! You fulfill 100% of the competencies for this role.
                  </div>
                ) : (
                  <div className="missing-chips-grid">
                    {auditResult.skillAnalysis.missingSkills.map((g) => (
                      <div key={g.id} className={`missing-chip ${g.isMandatory ? 'critical-chip' : ''}`}>
                        <div className="missing-header">
                          <span className="chip-skill-name">{g.name}</span>
                          <span className={`severity-tag ${g.isMandatory ? 'critical-tag' : 'rec-tag'}`}>
                            {g.severity}
                          </span>
                        </div>
                        <p className="missing-meta">
                          Industry Benchmark Requires: <strong>{g.requiredLevel}</strong>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Cross-Role Career Readiness Comparison */}
            {auditResult.roleComparisons?.length > 0 && (
              <div className="dashboard-panel role-comparison-card">
                <div className="column-card-header">
                  <div>
                    <h2>📊 Multi-Track Industry Readiness Comparison</h2>
                    <span className="sub-text">See how your current skills rank across all 4 career paths</span>
                  </div>
                  <button
                    type="button"
                    className="builder-action-btn"
                    onClick={() => window.print()}
                  >
                    🖨️ Print Readiness Report
                  </button>
                </div>
                <div className="role-comparison-grid">
                  {auditResult.roleComparisons.map((rc) => (
                    <div
                      key={rc.id}
                      className={`role-compare-item ${rc.id === profile.targetRole ? 'active-track' : ''}`}
                      onClick={() => handleUpdateField('targetRole', rc.id)}
                      title="Click to switch target role benchmark"
                    >
                      <div className="role-compare-top">
                        <strong>{rc.title}</strong>
                        <span style={{ color: rc.badgeColor, fontWeight: 800 }}>{rc.matchScore}%</span>
                      </div>
                      <div className="stat-progress-bar">
                        <div
                          className="stat-progress-fill"
                          style={{ width: `${rc.matchScore}%`, background: rc.badgeColor }}
                        />
                      </div>
                      <span className="table-sub">{rc.domain} &bull; {rc.readinessLevel}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Learning Pathways to bridge gaps */}
            <div className="learning-recommendations-card">
              <h3>📚 Curated Learning Pathways &amp; Course Suggestions to Bridge Gaps</h3>
              <p className="sub-text">Hand-picked modules to elevate your profile to 90%+ match score:</p>
              <div className="recommendations-list">
                {(auditResult.skillAnalysis.recommendations || []).map((rec, idx) => (
                  <div key={idx} className="rec-card">
                    <div className="rec-badge-icon">🎓</div>
                    <div className="rec-content">
                      <h4 className="rec-title">{rec.title}</h4>
                      <p className="rec-target">
                        Skill Focus: <strong>{rec.skill}</strong> &bull; Curated Resource: {rec.resource}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MATCHED INTERNSHIPS & PLACEMENT DRIVES (TITLE ESSENCE) */}
        {activeTab === 'internships' && (
          <div className="internships-view">
            <div className="section-title-bar">
              <h2>Active Campus Internships &amp; Placement Drives</h2>
              <span className="section-subtitle">
                Opportunities automatically mapped and ranked by your verified skill compatibility score
              </span>
            </div>

            <div className="opportunities-grid">
              {(auditResult?.matchedOpportunities || opportunities).map((opp) => (
                <div key={opp.id} className="opportunity-card">
                  <div className="opp-header">
                    <div>
                      <span className="opp-partner-tag">{opp.partnerType}</span>
                      <h3 className="opp-title">{opp.title}</h3>
                      <p className="opp-company">{opp.company} &bull; {opp.location}</p>
                    </div>

                    <div className="opp-score-badge">
                      <span className="opp-match-num">{opp.matchPercentage ?? 0}%</span>
                      <span className="opp-match-lbl">Skill Match</span>
                    </div>
                  </div>

                  <p className="opp-description">{opp.description}</p>

                  <div className="opp-specs-row">
                    <div className="spec-item">
                      <span className="spec-lbl">Stipend / CTC</span>
                      <span className="spec-val stipend">{opp.stipend}</span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-lbl">Full-Time Package</span>
                      <span className="spec-val">{opp.fullTimePackage}</span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-lbl">Min CGPA</span>
                      <span className="spec-val">{opp.minCgpa} CGPA</span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-lbl">Eligibility</span>
                      <span className="spec-val status-val" style={{ color: opp.statusColor || '#10b981' }}>
                        ● {opp.eligibilityStatus || 'Eligible'}
                      </span>
                    </div>
                  </div>

                  <div className="opp-skills-section">
                    <span className="skill-label">Required Skills:</span>
                    <div className="opp-skill-tags">
                      {opp.requiredSkills.map((sk) => {
                        const normSk = sk.toLowerCase().replace(/[^a-z0-9]/g, '');
                        const hasSkill = profile.skills.some(
                          (s) =>
                            s.name.toLowerCase().replace(/[^a-z0-9]/g, '') === normSk ||
                            (s.id && s.id.toLowerCase().replace(/[^a-z0-9]/g, '') === normSk)
                        );
                        return (
                          <span key={sk} className={`opp-skill-pill ${hasSkill ? 'acquired' : 'missing'}`}>
                            {hasSkill ? '✓ ' : '✕ '} {sk}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="opp-footer-actions">
                    <span className="opp-deadline">Deadline: {opp.deadline}</span>
                    {(() => {
                      const submitted = myApplications.find((a) => a.opportunityId === opp.id);
                      if (submitted) {
                        return (
                          <span className={`table-status-pill status-${submitted.status.toLowerCase().replace(/\s+/g, '-')}`}>
                            ✓ Applied &bull; {submitted.status}
                          </span>
                        );
                      }
                      return (
                        <button
                          type="button"
                          className="opp-apply-btn"
                          onClick={() => handleApplyToDrive(opp)}
                          disabled={applyingOppId === opp.id}
                        >
                          {applyingOppId === opp.id ? 'Submitting...' : 'Apply via College TPO →'}
                        </button>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Add Skill Modal */}
      {showAddSkillModal && (
        <div className="modal-backdrop" onClick={() => setShowAddSkillModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Skill to Your Profile</h3>
              <button type="button" className="modal-close" onClick={() => setShowAddSkillModal(false)}>×</button>
            </div>
            <form onSubmit={handleAddSkill} className="modal-form">
              <div className="form-group">
                <label>Skill Name</label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="e.g. TypeScript, Docker, Kubernetes..."
                  value={newSkillName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewSkillName(val);
                    const matchedTax = availableSkills.find((s) => s.name.toLowerCase() === val.trim().toLowerCase());
                    if (matchedTax?.category) setNewSkillCategory(matchedTax.category);
                  }}
                  list="skill-suggestions"
                  required
                  autoFocus
                />
                <datalist id="skill-suggestions">
                  {availableSkills.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  className="modal-select"
                  value={newSkillCategory}
                  onChange={(e) => setNewSkillCategory(e.target.value)}
                >
                  <option value="Frontend Development">Frontend Development</option>
                  <option value="Backend & APIs">Backend & APIs</option>
                  <option value="Databases & Storage">Databases & Storage</option>
                  <option value="Cloud & DevOps">Cloud & DevOps</option>
                  <option value="Data Science & AI/ML">Data Science & AI/ML</option>
                  <option value="Core Computer Science & Soft Skills">Core Computer Science & Soft Skills</option>
                </select>
              </div>

              <div className="form-group">
                <label>Proficiency Level</label>
                <div className="modal-proficiency-options">
                  {PROFICIENCY_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      className={`modal-lvl-pill ${newSkillProficiency === lvl ? 'active' : ''}`}
                      onClick={() => setNewSkillProficiency(lvl)}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowAddSkillModal(false)}>Cancel</button>
                <button type="submit" className="modal-submit-btn">Add to Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Project Modal */}
      {showAddProjectModal && (
        <div className="modal-backdrop" onClick={() => setShowAddProjectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Project to Portfolio</h3>
              <button type="button" className="modal-close" onClick={() => setShowAddProjectModal(false)}>×</button>
            </div>
            <form onSubmit={handleAddProject} className="modal-form">
              <div className="form-group">
                <label>Project Title</label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="e.g. Distributed Task Scheduler"
                  value={newProjTitle}
                  onChange={(e) => setNewProjTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Tech Stack (Comma-separated)</label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="e.g. React, Node.js, Redis, Docker"
                  value={newProjStack}
                  onChange={(e) => setNewProjStack(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Project Description</label>
                <textarea
                  className="modal-input"
                  rows={2}
                  style={{ height: 'auto', padding: '8px 12px' }}
                  placeholder="What problem does this project solve? What did you build?"
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>GitHub Repository URL</label>
                <input
                  type="url"
                  className="modal-input"
                  placeholder="https://github.com/..."
                  value={newProjGithub}
                  onChange={(e) => setNewProjGithub(e.target.value)}
                />
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowAddProjectModal(false)}>Cancel</button>
                <button type="submit" className="modal-submit-btn">Save Project</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Certification Modal */}
      {showAddCertModal && (
        <div className="modal-backdrop" onClick={() => setShowAddCertModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Certification / Course</h3>
              <button type="button" className="modal-close" onClick={() => setShowAddCertModal(false)}>×</button>
            </div>
            <form onSubmit={handleAddCert} className="modal-form">
              <div className="form-group">
                <label>Certification Name</label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="e.g. AWS Certified Cloud Practitioner"
                  value={newCertName}
                  onChange={(e) => setNewCertName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Issuing Organization</label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="e.g. Amazon Web Services / Coursera"
                  value={newCertIssuer}
                  onChange={(e) => setNewCertIssuer(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Year Issued</label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="2025"
                  value={newCertYear}
                  onChange={(e) => setNewCertYear(e.target.value)}
                  required
                />
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowAddCertModal(false)}>Cancel</button>
                <button type="submit" className="modal-submit-btn">Save Certification</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resume Text Skill Extractor Modal */}
      {showResumeModal && (
        <div className="modal-backdrop" onClick={() => setShowResumeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>⚡ Extract Skills from Resume / Bio</h3>
              <button type="button" className="modal-close" onClick={() => setShowResumeModal(false)}>×</button>
            </div>
            <form onSubmit={handleExtractFromResume} className="modal-form">
              <div className="form-group">
                <label>Paste Resume Summary, Experience, or Tech Stack Text</label>
                <textarea
                  className="modal-input"
                  rows={5}
                  style={{ height: 'auto', padding: '10px 12px' }}
                  placeholder="e.g. Built microservices with Node.js, Express, MongoDB, Docker, AWS, and React with TypeScript..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  required
                />
              </div>
              <div className="modal-footer-actions">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowResumeModal(false)}>Cancel</button>
                <button type="submit" className="modal-submit-btn">Scan &amp; Add Skills</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="portal-footer">
        <p>
          Portal for Academia-Industry Collaboration &bull; Skill Mapping, Internships &amp; Placement
        </p>
      </footer>
    </div>
  );
}
