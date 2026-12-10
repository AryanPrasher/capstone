// Client-side fallback profile evaluator
// Mirrors the server algorithm when the backend API is disconnected

const PROFICIENCY_SCORES = { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 };

function normalizeSkillKey(val = '') {
  return String(val).toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function evaluateProfileLocally(profileData, benchmarks, opportunities) {
  const currentBenchmark = benchmarks.find((b) => b.id === profileData.targetRole) || benchmarks[0];
  const studentMap = new Map();
  (profileData.skills || []).forEach((s) => {
    const idKey = normalizeSkillKey(s.id);
    const nameKey = normalizeSkillKey(s.name);
    if (idKey) studentMap.set(idKey, s);
    if (nameKey) studentMap.set(nameKey, s);
  });

  // Also index benchmark aliases so manual skill names/IDs resolve uniformly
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

  currentBenchmark.requiredSkills.forEach((req) => {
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
        requiredLevel: req.minLevel,
        studentLevel: studentSkill.proficiency,
        isMandatory: req.isMandatory,
        matchPercentage: Math.round(ratio * 100),
        status: ratio >= 1 ? 'Proficient' : 'Upskilling Needed'
      });
    } else {
      missing.push({
        id: req.id,
        name: req.name,
        requiredLevel: req.minLevel,
        isMandatory: req.isMandatory,
        severity: req.isMandatory ? 'Critical Gap' : 'Recommended'
      });
    }
  });

  const matchScore = totalWeight > 0 ? Math.min(100, Math.round((earnedWeight / totalWeight) * 100)) : 0;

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
        readinessLevel: score >= 80 ? 'Industry Ready' : score >= 60 ? 'Competitive' : 'Developing',
        badgeColor: score >= 80 ? '#10b981' : score >= 60 ? '#6366f1' : '#f59e0b'
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  const matchedOpps = opportunities
    .map((opp) => {
      let earned = 0;
      opp.requiredSkills.forEach((req) => {
        if (studentMap.has(req.toLowerCase().replace(/[^a-z0-9]/g, ''))) earned += 1.5;
      });
      const maxPts = opp.requiredSkills.length * 1.5;
      const oppScore = maxPts > 0 ? Math.min(100, Math.round((earned / maxPts) * 100)) : 0;
      const isEligible = Number(profileData.cgpa) >= opp.minCgpa;
      return {
        ...opp,
        matchPercentage: oppScore,
        isEligible,
        eligibilityStatus:
          isEligible && oppScore >= 60
            ? 'High Compatibility & Eligible'
            : isEligible
            ? 'Eligible (Partial Match)'
            : `CGPA Cutoff Unmet (Min ${opp.minCgpa})`,
        statusColor: isEligible && oppScore >= 60 ? '#10b981' : isEligible ? '#6366f1' : '#ef4444'
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  let completeness = 0;
  if ((profileData.name || '').trim()) completeness += 15;
  if ((profileData.institutionName || '').trim() && (profileData.degree || '').trim()) completeness += 20;
  if (Number(profileData.cgpa) > 0) completeness += 15;
  if ((profileData.skills || []).length >= 3) completeness += 25;
  if ((profileData.projects || []).length >= 1) completeness += 15;
  if ((profileData.certifications || []).length >= 1) completeness += 10;

  return {
    completeness: Math.min(100, completeness),
    roleComparisons,
    skillAnalysis: {
      matchScore,
      readinessLevel:
        matchScore >= 80
          ? 'Industry Ready (Top 10%)'
          : matchScore >= 60
          ? 'Competitive Candidate'
          : 'Developing Profile',
      badgeColor: matchScore >= 80 ? '#10b981' : matchScore >= 60 ? '#6366f1' : '#f59e0b',
      benchmark: currentBenchmark,
      matchedSkills: matched,
      missingSkills: missing,
      recommendations: currentBenchmark.recommendedCourses || []
    },
    matchedOpportunities: matchedOpps,
    suggestions: [
      {
        type: 'critical',
        title: 'Core Skill Deficiency Analysis',
        message:
          missing.filter((m) => m.isMandatory).length > 0
            ? `Your target role strictly demands: ${missing
                .filter((m) => m.isMandatory)
                .map((m) => m.name)
                .join(', ')}. Acquiring these will boost eligibility significantly.`
            : 'Excellent coverage! You meet all mandatory competencies.',
        action: 'Level up missing proficiencies using the learning pathways below.'
      },
      {
        type: 'opportunity',
        title: 'Internship & Campus Placement Matches',
        message: `You currently qualify for ${
          matchedOpps.filter((o) => o.isEligible).length
        } out of ${matchedOpps.length} active campus corporate drives.`,
        action: 'Apply to matched drives or bridge criteria.'
      }
    ]
  };
}
