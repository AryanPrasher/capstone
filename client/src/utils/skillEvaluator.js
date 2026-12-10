// Client-side dynamic profile evaluator
// Mirrors the server algorithm for instant real-time proficiency recalculation & offline resilience

const PROFICIENCY_SCORES = { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 };
const DRIVE_PROFICIENCY_MULTIPLIER = {
  Beginner: 0.45,
  Intermediate: 0.78,
  Advanced: 0.95,
  Expert: 1.0
};

export function normalizeSkillKey(val = '') {
  return String(val).toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function evaluateProfileLocally(profileData = {}, benchmarks = [], opportunities = []) {
  const currentBenchmark = benchmarks.find((b) => b.id === profileData.targetRole) || benchmarks[0] || {
    id: 'fullstack_mern',
    title: 'Full Stack MERN Developer',
    requiredSkills: [],
    recommendedCourses: []
  };

  const studentMap = new Map();
  (profileData.skills || []).forEach((s) => {
    const idKey = normalizeSkillKey(s.id);
    const nameKey = normalizeSkillKey(s.name);
    if (idKey) studentMap.set(idKey, s);
    if (nameKey) studentMap.set(nameKey, s);
  });

  // Index benchmark skill aliases so user-entered variants resolve uniformly
  benchmarks.forEach((b) => {
    (b.requiredSkills || []).forEach((req) => {
      const reqIdKey = normalizeSkillKey(req.id);
      const reqNameKey = normalizeSkillKey(req.name);
      const matched = studentMap.get(reqIdKey) || studentMap.get(reqNameKey);
      if (matched) {
        if (reqIdKey) studentMap.set(reqIdKey, matched);
        if (reqNameKey) studentMap.set(reqNameKey, matched);
      }
    });
  });

  let totalWeight = 0;
  let earnedWeight = 0;
  const matched = [];
  const missing = [];

  (currentBenchmark.requiredSkills || []).forEach((req) => {
    const reqIdKey = normalizeSkillKey(req.id);
    const reqNameKey = normalizeSkillKey(req.name);
    const weight = req.weight || 1;
    totalWeight += weight;

    const studentSkill = studentMap.get(reqIdKey) || studentMap.get(reqNameKey);
    if (studentSkill) {
      const studentScore = PROFICIENCY_SCORES[studentSkill.proficiency] || 2;
      const requiredScore = PROFICIENCY_SCORES[req.minLevel] || 2;
      const ratio = Math.min(1, studentScore / requiredScore);
      earnedWeight += weight * ratio;

      matched.push({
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
      missing.push({
        id: req.id,
        name: req.name,
        weight,
        requiredLevel: req.minLevel,
        isMandatory: req.isMandatory,
        severity: req.isMandatory ? 'Critical Gap' : 'Recommended'
      });
    }
  });

  const matchScore = totalWeight > 0 ? Math.min(100, Math.round((earnedWeight / totalWeight) * 100)) : 0;

  let readinessLevel = 'Early Skill Stage';
  let badgeColor = '#ef4444';
  if (matchScore >= 80) {
    readinessLevel = 'Industry Ready (Top 10%)';
    badgeColor = '#10b981';
  } else if (matchScore >= 60) {
    readinessLevel = 'Competitive Candidate';
    badgeColor = '#6366f1';
  } else if (matchScore >= 40) {
    readinessLevel = 'Intermediate Alignment';
    badgeColor = '#eab308';
  }

  const roleComparisons = benchmarks
    .map((b) => {
      let bTotal = 0;
      let bEarned = 0;
      (b.requiredSkills || []).forEach((req) => {
        const w = req.weight || 1;
        bTotal += w;
        const st = studentMap.get(normalizeSkillKey(req.id)) || studentMap.get(normalizeSkillKey(req.name));
        if (st) {
          const sScore = PROFICIENCY_SCORES[st.proficiency] || 2;
          const rScore = PROFICIENCY_SCORES[req.minLevel] || 2;
          bEarned += w * Math.min(1, sScore / rScore);
        }
      });
      const score = bTotal > 0 ? Math.min(100, Math.round((bEarned / bTotal) * 100)) : 0;
      return {
        id: b.id,
        title: b.title,
        domain: b.domain,
        matchScore: score,
        readinessLevel: score >= 80 ? 'Industry Ready' : score >= 60 ? 'Competitive' : score >= 40 ? 'Intermediate' : 'Developing',
        badgeColor: score >= 80 ? '#10b981' : score >= 60 ? '#6366f1' : score >= 40 ? '#eab308' : '#ef4444'
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  const studentCgpa = Number(profileData.cgpa) || 0;
  const studentYear = Number(profileData.graduationYear) || 2026;

  const matchedOpps = opportunities
    .map((opp) => {
      let earned = 0;
      let matchedRequiredCount = 0;
      (opp.requiredSkills || []).forEach((req) => {
        const st = studentMap.get(normalizeSkillKey(req));
        if (st) {
          matchedRequiredCount += 1;
          earned += 1.5 * (DRIVE_PROFICIENCY_MULTIPLIER[st.proficiency] ?? 0.78);
        }
      });
      (opp.preferredSkills || []).forEach((pref) => {
        const st = studentMap.get(normalizeSkillKey(pref));
        if (st) {
          earned += 0.8 * (DRIVE_PROFICIENCY_MULTIPLIER[st.proficiency] ?? 0.78);
        }
      });
      const maxPts = ((opp.requiredSkills?.length || 0) * 1.5) + ((opp.preferredSkills?.length || 0) * 0.8);
      const oppScore = maxPts > 0 ? Math.min(100, Math.round((earned / maxPts) * 100)) : 0;
      const cgpaEligible = studentCgpa >= opp.minCgpa;
      const batchEligible = !opp.eligibleBatches?.length || opp.eligibleBatches.includes(studentYear);
      const isEligible = cgpaEligible && batchEligible;

      let eligibilityStatus = 'Skill Upskilling Needed';
      let statusColor = '#f59e0b';
      if (isEligible && oppScore >= 75) {
        eligibilityStatus = 'High Compatibility & Eligible';
        statusColor = '#10b981';
      } else if (isEligible && oppScore >= 50) {
        eligibilityStatus = 'Eligible (Partial Match)';
        statusColor = '#6366f1';
      } else if (!cgpaEligible) {
        eligibilityStatus = `CGPA Cutoff Unmet (Min ${opp.minCgpa})`;
        statusColor = '#ef4444';
      } else if (!batchEligible) {
        eligibilityStatus = 'Batch Year Restricted';
        statusColor = '#94a3b8';
      }

      return {
        ...opp,
        matchPercentage: oppScore,
        matchedRequiredCount,
        totalRequiredCount: opp.requiredSkills?.length || 0,
        cgpaEligible,
        batchEligible,
        isEligible,
        eligibilityStatus,
        statusColor
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  // Proficiency-weighted completeness matching backend
  let completeness = 0;
  if ((profileData.name || '').trim()) completeness += 10;
  if ((profileData.institutionName || '').trim() && (profileData.degree || '').trim()) completeness += 15;
  if (studentCgpa > 0) completeness += 10;
  if ((profileData.bio || '').trim() || (profileData.githubUrl || '').trim() || (profileData.linkedinUrl || '').trim()) completeness += 10;
  const skills = profileData.skills || [];
  if (skills.length > 0) {
    const avgProf = skills.reduce((s, sk) => s + (PROFICIENCY_SCORES[sk.proficiency] || 2), 0) / skills.length;
    completeness += Math.round((Math.min(1, skills.length / 6) * 0.55 + Math.min(1, avgProf / 3.5) * 0.45) * 30);
  }
  const projects = profileData.projects || [];
  if (projects.length >= 2) completeness += 15;
  else if (projects.length === 1) completeness += 10;
  if ((profileData.certifications || []).length >= 1) completeness += 10;

  const suggestions = [];
  const criticalList = missing.filter((m) => m.isMandatory);
  if (criticalList.length > 0 && totalWeight > 0) {
    const critWeight = criticalList.reduce((s, m) => s + (m.weight || 2), 0);
    const exactBoost = Math.round((critWeight / totalWeight) * 100);
    suggestions.push({
      type: 'critical',
      title: 'Priority 1: Core Skill Deficiencies Detected',
      message: `Your target role strictly requires: ${criticalList.map((m) => m.name).join(', ')}. Reaching benchmark proficiency boosts your match score by +${exactBoost}%.`,
      action: 'Level up missing skills or add projects demonstrating these competencies.'
    });
  }

  const upskillList = matched.filter((m) => m.status === 'Upskilling Needed');
  if (upskillList.length > 0 && totalWeight > 0) {
    const gainPts = upskillList.reduce((s, m) => s + (m.potentialGainPoints || 0), 0);
    const upBoost = Math.max(1, Math.round((gainPts / totalWeight) * 100));
    suggestions.push({
      type: 'warning',
      title: `Proficiency Upskilling Opportunity (+${upBoost}% Potential)`,
      message: `Upgrade ${upskillList.map((u) => `${u.name} (${u.studentLevel} → ${u.requiredLevel})`).join(', ')} to unlock +${upBoost}% additional alignment.`,
      action: 'Practice deeper projects and raise proficiency levels in Tab 1.'
    });
  }

  suggestions.push({
    type: 'opportunity',
    title: 'Internship & Campus Placement Matches',
    message: `You currently qualify for ${matchedOpps.filter((o) => o.isEligible && o.matchPercentage >= 50).length} out of ${matchedOpps.length} active campus drives.`,
    action: 'Apply to matched drives in Tab 3 or bridge remaining criteria.'
  });

  return {
    completeness: Math.min(100, completeness),
    roleComparisons,
    skillAnalysis: {
      matchScore,
      readinessLevel,
      badgeColor,
      benchmark: currentBenchmark,
      matchedSkills: matched,
      missingSkills: missing,
      recommendations: currentBenchmark.recommendedCourses || []
    },
    matchedOpportunities: matchedOpps,
    suggestions
  };
}
