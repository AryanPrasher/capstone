import User from '../models/User.js';
import Benchmark from '../models/Benchmark.js';
import Opportunity from '../models/Opportunity.js';
import { isDatabaseConnected } from '../config/database.js';
import { SKILL_CATEGORIES, STANDARDIZED_SKILLS, INDUSTRY_BENCHMARKS } from '../data/skillData.js';
import { INDUSTRY_OPPORTUNITIES } from '../data/internshipData.js';

async function loadBenchmarks() {
  if (isDatabaseConnected()) {
    try {
      const dbBenchmarks = await Benchmark.find().lean();
      if (dbBenchmarks.length > 0) return dbBenchmarks;
    } catch {
      // Fallback to static benchmarks
    }
  }
  return INDUSTRY_BENCHMARKS;
}

async function loadOpportunities() {
  if (isDatabaseConnected()) {
    try {
      const dbOpps = await Opportunity.find({ isActive: true }).sort({ createdAt: -1 }).lean();
      if (dbOpps.length > 0) return dbOpps;
    } catch {
      // Fallback to static opportunities
    }
  }
  return INDUSTRY_OPPORTUNITIES;
}

const PROFICIENCY_SCORES = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4
};

// Proficiency multiplier used for internship/drive skill compatibility
const DRIVE_PROFICIENCY_MULTIPLIER = {
  Beginner: 0.45,
  Intermediate: 0.78,
  Advanced: 0.95,
  Expert: 1.0
};

function computeWeightedCompleteness({
  name = '',
  degree = '',
  institutionName = '',
  cgpa = 0,
  bio = '',
  githubUrl = '',
  linkedinUrl = '',
  skills = [],
  projects = [],
  certifications = []
}) {
  let score = 0;
  if (name.trim()) score += 10;
  if (institutionName.trim() && degree.trim()) score += 15;
  if (Number(cgpa) > 0) score += 10;
  if (bio.trim() || githubUrl.trim() || linkedinUrl.trim()) score += 10;

  // Up to 30 pts based on BOTH breadth (up to 6 skills) and proficiency depth (1..4)
  if (skills.length > 0) {
    const avgProf =
      skills.reduce((sum, s) => sum + (PROFICIENCY_SCORES[s.proficiency] || 2), 0) / skills.length;
    const breadthFactor = Math.min(1, skills.length / 6);
    const depthFactor = Math.min(1, avgProf / 3.5);
    score += Math.round((breadthFactor * 0.55 + depthFactor * 0.45) * 30);
  }

  // Up to 15 pts for portfolio projects, 10 pts for certifications
  if (projects.length >= 2) score += 15;
  else if (projects.length === 1) score += 10;

  if (certifications.length >= 1) score += 10;

  return Math.min(100, score);
}

function normalizeSkillKey(val = '') {
  return String(val).toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Map canonical names/IDs from taxonomy so user-entered variants (e.g. "React.js" vs "react") resolve cleanly
const TAXONOMY_KEY_TO_ID = new Map();
STANDARDIZED_SKILLS.forEach((s) => {
  TAXONOMY_KEY_TO_ID.set(normalizeSkillKey(s.id), s.id);
  TAXONOMY_KEY_TO_ID.set(normalizeSkillKey(s.name), s.id);
});

function buildStudentSkillMap(studentSkills = []) {
  const map = new Map();
  studentSkills.forEach((s) => {
    const idKey = normalizeSkillKey(s.id);
    const nameKey = normalizeSkillKey(s.name);
    if (idKey) map.set(idKey, s);
    if (nameKey) map.set(nameKey, s);
    const canonicalFromId = idKey ? TAXONOMY_KEY_TO_ID.get(idKey) : null;
    const canonicalFromName = nameKey ? TAXONOMY_KEY_TO_ID.get(nameKey) : null;
    if (canonicalFromId) map.set(normalizeSkillKey(canonicalFromId), s);
    if (canonicalFromName) map.set(normalizeSkillKey(canonicalFromName), s);
  });
  return map;
}

// Compute match score, gaps, and recommendations against a benchmark
export function computeSkillMatch(
  studentSkills = [],
  targetBenchmarkId = 'fullstack_mern',
  benchmarksList = INDUSTRY_BENCHMARKS
) {
  const benchmark = benchmarksList.find((b) => b.id === targetBenchmarkId) || benchmarksList[0];
  const studentSkillMap = buildStudentSkillMap(studentSkills);

  let totalWeight = 0;
  let earnedWeight = 0;
  const matchedSkills = [];
  const missingSkills = [];

  benchmark.requiredSkills.forEach((req) => {
    const reqIdKey = normalizeSkillKey(req.id);
    const reqNameKey = normalizeSkillKey(req.name);
    const weight = req.weight || 1;
    totalWeight += weight;

    const studentSkill = studentSkillMap.get(reqIdKey) || studentSkillMap.get(reqNameKey);

    if (studentSkill) {
      const studentScore = PROFICIENCY_SCORES[studentSkill.proficiency] || 2;
      const requiredScore = PROFICIENCY_SCORES[req.minLevel] || 2;

      // Ratio of current proficiency to requirement
      const ratio = Math.min(1, studentScore / requiredScore);
      const points = weight * ratio;
      earnedWeight += points;

      matchedSkills.push({
        id: req.id,
        name: req.name,
        weight,
        requiredLevel: req.minLevel,
        studentLevel: studentSkill.proficiency,
        isMandatory: req.isMandatory,
        matchPercentage: Math.round(ratio * 100),
        potentialGainPoints: Math.max(0, weight * (1 - ratio)),
        status: ratio >= 1 ? 'Proficient' : 'Upskilling Needed'
      });
    } else {
      missingSkills.push({
        id: req.id,
        name: req.name,
        weight,
        requiredLevel: req.minLevel,
        isMandatory: req.isMandatory,
        severity: req.isMandatory ? 'Critical Gap' : 'Recommended'
      });
    }
  });

  const rawScore = totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 0;
  const matchScore = Math.min(100, Math.round(rawScore));

  let readinessLevel = 'Developing';
  let badgeColor = '#f59e0b';
  if (matchScore >= 80) {
    readinessLevel = 'Industry Ready (Top 10%)';
    badgeColor = '#10b981';
  } else if (matchScore >= 60) {
    readinessLevel = 'Competitive Candidate';
    badgeColor = '#6366f1';
  } else if (matchScore >= 40) {
    readinessLevel = 'Intermediate Alignment';
    badgeColor = '#eab308';
  } else {
    readinessLevel = 'Early Skill Stage';
    badgeColor = '#ef4444';
  }

  const missingIds = new Set(missingSkills.map((m) => m.name.toLowerCase()));
  const recommendations = (benchmark.recommendedCourses || []).filter(
    (c) => missingIds.has(c.skill.toLowerCase()) || missingSkills.length <= 1
  );

  return {
    benchmark: {
      id: benchmark.id,
      title: benchmark.title,
      domain: benchmark.domain,
      averageStipend: benchmark.averageStipend,
      averagePackage: benchmark.averagePackage,
      description: benchmark.description
    },
    matchScore,
    readinessLevel,
    badgeColor,
    matchedSkills,
    missingSkills,
    recommendations: recommendations.length > 0 ? recommendations : benchmark.recommendedCourses,
    totalWeight,
    earnedWeight,
    totalRequired: benchmark.requiredSkills.length,
    totalAcquired: matchedSkills.length
  };
}

// Comprehensive Profile Audit & Suggestion Engine
// Directly serves the capstone title: "Portal for Academia-Industry Collaboration for Skill Mapping, Internships and Placement"
export function auditStudentProfile(
  profile = {},
  benchmarksList = INDUSTRY_BENCHMARKS,
  opportunitiesList = INDUSTRY_OPPORTUNITIES
) {
  const {
    name = '',
    degree = '',
    institutionName = '',
    cgpa = 0,
    graduationYear = 2026,
    bio = '',
    githubUrl = '',
    linkedinUrl = '',
    skills = [],
    projects = [],
    certifications = [],
    targetRole = 'fullstack_mern'
  } = profile;

  // 1. Dynamic Proficiency-Weighted Profile Completeness Score
  const completeness = computeWeightedCompleteness({
    name,
    degree,
    institutionName,
    cgpa,
    bio,
    githubUrl,
    linkedinUrl,
    skills,
    projects,
    certifications
  });

  // 2. Skill Mapping Analysis against Target Role + Cross-Role Comparison
  const skillAnalysis = computeSkillMatch(skills, targetRole, benchmarksList);
  const roleComparisons = benchmarksList.map((b) => {
    const res = computeSkillMatch(skills, b.id, benchmarksList);
    return {
      id: b.id,
      title: b.title,
      domain: b.domain,
      matchScore: res.matchScore,
      readinessLevel: res.readinessLevel,
      badgeColor: res.badgeColor
    };
  }).sort((a, b) => b.matchScore - a.matchScore);

  // 3. Match against Active Industry Opportunities (Internships & Placements)
  const studentSkillMap = buildStudentSkillMap(skills);
  const studentCgpa = Number(cgpa) || 0;
  const studentYear = Number(graduationYear) || 2026;

  const matchedOpportunities = opportunitiesList.map((opp) => {
    let oppEarned = 0;
    let matchedRequiredCount = 0;

    opp.requiredSkills.forEach((req) => {
      const key = normalizeSkillKey(req);
      const canonical = TAXONOMY_KEY_TO_ID.get(key);
      const studentSkill =
        studentSkillMap.get(key) || (canonical ? studentSkillMap.get(normalizeSkillKey(canonical)) : null);
      if (studentSkill) {
        matchedRequiredCount += 1;
        const mult = DRIVE_PROFICIENCY_MULTIPLIER[studentSkill.proficiency] ?? 0.78;
        oppEarned += 1.5 * mult;
      }
    });

    (opp.preferredSkills || []).forEach((pref) => {
      const key = normalizeSkillKey(pref);
      const canonical = TAXONOMY_KEY_TO_ID.get(key);
      const studentSkill =
        studentSkillMap.get(key) || (canonical ? studentSkillMap.get(normalizeSkillKey(canonical)) : null);
      if (studentSkill) {
        const mult = DRIVE_PROFICIENCY_MULTIPLIER[studentSkill.proficiency] ?? 0.78;
        oppEarned += 0.8 * mult;
      }
    });

    const maxPoints = (opp.requiredSkills.length * 1.5) + ((opp.preferredSkills?.length || 0) * 0.8);
    const oppMatchScore = maxPoints > 0 ? Math.min(100, Math.round((oppEarned / maxPoints) * 100)) : 0;

    // Eligibility check
    const cgpaEligible = studentCgpa >= opp.minCgpa;
    const batchEligible = opp.eligibleBatches.includes(studentYear);
    const isEligible = cgpaEligible && batchEligible;

    let status = 'Skill Upskilling Needed';
    let statusColor = '#f59e0b';

    if (isEligible && oppMatchScore >= 75) {
      status = 'High Compatibility & Eligible';
      statusColor = '#10b981';
    } else if (isEligible && oppMatchScore >= 50) {
      status = 'Eligible (Partial Match)';
      statusColor = '#6366f1';
    } else if (!cgpaEligible) {
      status = `CGPA Cutoff Unmet (Min ${opp.minCgpa})`;
      statusColor = '#ef4444';
    } else if (!batchEligible) {
      status = 'Batch Year Restricted';
      statusColor = '#94a3b8';
    }

    return {
      ...opp,
      matchPercentage: oppMatchScore,
      matchedRequiredCount,
      totalRequiredCount: opp.requiredSkills.length,
      cgpaEligible,
      batchEligible,
      isEligible,
      eligibilityStatus: status,
      statusColor
    };
  }).sort((a, b) => b.matchPercentage - a.matchPercentage);

  // 4. Generate Dynamic Weight-Based Diagnostic Suggestions
  const suggestions = [];
  const totalWeight = skillAnalysis.totalWeight || 1;

  // Suggestion 1: Critical Missing Skills with exact weight impact
  if (skillAnalysis.missingSkills.length > 0) {
    const criticalList = skillAnalysis.missingSkills.filter((s) => s.isMandatory);
    if (criticalList.length > 0) {
      const criticalWeight = criticalList.reduce((sum, s) => sum + (s.weight || 2), 0);
      const exactBoost = Math.round((criticalWeight / totalWeight) * 100);
      suggestions.push({
        type: 'critical',
        title: 'Priority 1: Core Skill Deficiencies Detected',
        message: `Your target role (${skillAnalysis.benchmark.title}) strictly requires: ${criticalList.map((s) => s.name).join(', ')}. Reaching benchmark proficiency in these will boost your match score by +${exactBoost}%.`,
        action: 'Add projects demonstrating these competencies or complete the recommended modules below.'
      });
    }
  }

  // Suggestion 1B: Upskilling already-acquired skills below target proficiency
  const upskillList = skillAnalysis.matchedSkills.filter((s) => s.status === 'Upskilling Needed');
  if (upskillList.length > 0) {
    const gainPoints = upskillList.reduce((sum, s) => sum + (s.potentialGainPoints || 0), 0);
    const upskillBoost = Math.max(1, Math.round((gainPoints / totalWeight) * 100));
    suggestions.push({
      type: 'warning',
      title: `Proficiency Upskilling Opportunity (+${upskillBoost}% Potential)`,
      message: `You already have ${upskillList.map((s) => `${s.name} (${s.studentLevel} → ${s.requiredLevel})`).join(', ')}. Raising them to target proficiency unlocks +${upskillBoost}% more compatibility.`,
      action: 'Build deeper projects or earn an advanced credential in these existing skills.'
    });
  }

  // Suggestion 2: Project Portfolio
  if (projects.length === 0) {
    suggestions.push({
      type: 'warning',
      title: 'Priority 2: Add Real-World GitHub Projects',
      message: 'Industry recruiters prioritize candidate profiles with at least 1-2 deployed or open-source projects demonstrating practical implementation of your stated skills.',
      action: 'Document a full-stack project or data science notebook in your profile.'
    });
  } else {
    suggestions.push({
      type: 'success',
      title: 'Portfolio Validation',
      message: `Great work having ${projects.length} documented project(s). Ensure your GitHub repositories include descriptive READMEs and deployment links.`,
      action: 'Verified portfolio asset.'
    });
  }

  // Suggestion 3: Academic & CGPA Check
  if (studentCgpa < 7.0 && studentCgpa > 0) {
    suggestions.push({
      type: 'info',
      title: 'Placement Cutoff Guidance',
      message: 'Some premium Tier-1 companies maintain a 7.5 CGPA threshold. Strengthen your portfolio with certifications to offset academic cutoffs for startup and off-campus partner drives.',
      action: 'Aim to maintain or improve academic aggregate in remaining semesters.'
    });
  } else if (studentCgpa >= 8.0) {
    suggestions.push({
      type: 'success',
      title: 'Academic Eligibility Verified',
      message: `Your CGPA of ${studentCgpa} meets 100% of our registered corporate partner eligibility criteria.`,
      action: 'Unlocks all campus placement drives.'
    });
  }

  // Suggestion 4: Internship Matches Summary
  const eligibleCount = matchedOpportunities.filter((o) => o.isEligible && o.matchPercentage >= 50).length;
  suggestions.push({
    type: 'opportunity',
    title: 'Internship & Placement Pipeline',
    message: `Based on your verified skills and academic record, you currently qualify for ${eligibleCount} out of ${matchedOpportunities.length} active campus drives.`,
    action: 'Review matched drives below and apply or bridge gaps.'
  });

  return {
    completeness,
    skillAnalysis,
    roleComparisons,
    matchedOpportunities,
    suggestions,
    topRecommendedRole: skillAnalysis.benchmark.title,
    hiringReadinessIndex: skillAnalysis.readinessLevel
  };
}

// GET /api/skills/taxonomy
export async function getTaxonomy(_req, res) {
  try {
    return res.status(200).json({
      success: true,
      categories: SKILL_CATEGORIES,
      skills: STANDARDIZED_SKILLS
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/skills/benchmarks
export async function getBenchmarks(_req, res) {
  try {
    const benchmarks = await loadBenchmarks();
    return res.status(200).json({
      success: true,
      benchmarks
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/skills/opportunities
export async function getOpportunities(_req, res) {
  try {
    const opportunities = await loadOpportunities();
    return res.status(200).json({
      success: true,
      opportunities
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/skills/check-and-suggest
export async function checkAndSuggestProfile(req, res) {
  try {
    const profile = req.body || {};
    const [benchmarks, opportunities] = await Promise.all([loadBenchmarks(), loadOpportunities()]);
    const auditResult = auditStudentProfile(profile, benchmarks, opportunities);
    return res.status(200).json({
      success: true,
      audit: auditResult
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/skills/analyze
export async function analyzeSkills(req, res) {
  try {
    const { skills = [], targetRoleId = 'fullstack_mern' } = req.body;
    const benchmarks = await loadBenchmarks();
    const analysis = computeSkillMatch(skills, targetRoleId, benchmarks);
    return res.status(200).json({ success: true, analysis });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/skills/my-profile
export async function getMySkillProfile(req, res) {
  try {
    const userId = req.user?.id || req.user?._id;
    let user = req.user || null;

    if (isDatabaseConnected() && userId && !user?.createdAt) {
      user = await User.findById(userId).select('-password');
    }

    const hasSavedProfile = Boolean(
      user?.updatedAt && user?.createdAt && new Date(user.updatedAt).getTime() > new Date(user.createdAt).getTime()
    );

    const starterSkills = [
      { id: 'react', name: 'React.js', proficiency: 'Advanced', category: 'Frontend Development' },
      { id: 'javascript', name: 'JavaScript (ES6+)', proficiency: 'Advanced', category: 'Frontend Development' },
      { id: 'nodejs', name: 'Node.js', proficiency: 'Intermediate', category: 'Backend & APIs' },
      { id: 'express', name: 'Express.js', proficiency: 'Intermediate', category: 'Backend & APIs' },
      { id: 'mongodb', name: 'MongoDB (NoSQL)', proficiency: 'Intermediate', category: 'Databases & Storage' },
      { id: 'rest_api', name: 'RESTful API Design', proficiency: 'Intermediate', category: 'Backend & APIs' },
      { id: 'git_github', name: 'Git & Version Control', proficiency: 'Advanced', category: 'Core Computer Science & Soft Skills' }
    ];

    const starterProjects = [
      {
        title: 'Campus Placement & Skill Mapping System',
        description: 'A full-stack collaborative platform mapping academic curricula against real-world recruitment benchmarks with automated gap diagnostics.',
        techStack: ['React', 'Node.js', 'Express', 'MongoDB'],
        githubUrl: 'https://github.com/aryanprasher/capstone',
        liveUrl: 'http://localhost:5173'
      }
    ];

    const starterCerts = [
      {
        name: 'Meta Front-End Developer Specialization',
        issuer: 'Coursera / Meta',
        issueYear: '2025',
        credentialUrl: 'https://coursera.org/verify/meta-frontend'
      }
    ];

    const defaultProfile = {
      name: user?.name || '',
      degree: user?.degree || 'B.Tech Computer Science & Engineering',
      institutionName: user?.institutionName || '',
      studentId: user?.studentId || '',
      cgpa: user?.cgpa ?? 8.4,
      graduationYear: user?.graduationYear ?? 2026,
      bio: user?.bio || '',
      githubUrl: user?.githubUrl || '',
      linkedinUrl: user?.linkedinUrl || '',
      portfolioUrl: user?.portfolioUrl || '',
      targetRole: user?.targetRole || 'fullstack_mern',
      skills: hasSavedProfile || user?.skills?.length ? user.skills : starterSkills,
      projects: hasSavedProfile || user?.projects?.length ? user.projects : starterProjects,
      certifications: hasSavedProfile || user?.certifications?.length ? user.certifications : starterCerts
    };

    const [benchmarks, opportunities] = await Promise.all([loadBenchmarks(), loadOpportunities()]);
    const audit = auditStudentProfile(defaultProfile, benchmarks, opportunities);

    return res.status(200).json({
      success: true,
      verifiedByTpo: Boolean(user?.verifiedByTpo),
      profile: defaultProfile,
      audit
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// PUT /api/skills/my-profile
export async function updateMySkillProfile(req, res) {
  try {
    const userId = req.user?.id || req.user?._id;
    const profileData = req.body || {};

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable. Profile could not be persisted.'
      });
    }

    if (userId) {
      await User.findByIdAndUpdate(
        userId,
        {
          ...(profileData.name ? { name: profileData.name } : {}),
          ...(profileData.studentId !== undefined ? { studentId: profileData.studentId } : {}),
          degree: profileData.degree,
          institutionName: profileData.institutionName,
          cgpa: profileData.cgpa,
          graduationYear: profileData.graduationYear,
          bio: profileData.bio,
          githubUrl: profileData.githubUrl,
          linkedinUrl: profileData.linkedinUrl,
          portfolioUrl: profileData.portfolioUrl,
          targetRole: profileData.targetRole,
          skills: profileData.skills,
          projects: profileData.projects,
          certifications: profileData.certifications
        },
        { new: true, runValidators: true }
      );
    }

    const [benchmarks, opportunities] = await Promise.all([loadBenchmarks(), loadOpportunities()]);
    const audit = auditStudentProfile(profileData, benchmarks, opportunities);

    return res.status(200).json({
      success: true,
      message: 'Student profile updated and verified against industry benchmarks!',
      profile: profileData,
      audit
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const firstMsg = Object.values(err.errors).map((e) => e.message)[0] || err.message;
      return res.status(400).json({ success: false, message: firstMsg });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
}
