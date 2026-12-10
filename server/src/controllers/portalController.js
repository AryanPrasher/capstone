import User from '../models/User.js';
import Opportunity from '../models/Opportunity.js';
import Application from '../models/Application.js';
import Benchmark from '../models/Benchmark.js';
import { isDatabaseConnected } from '../config/database.js';
import { STANDARDIZED_SKILLS, INDUSTRY_BENCHMARKS } from '../data/skillData.js';
import { INDUSTRY_OPPORTUNITIES } from '../data/internshipData.js';
import { computeSkillMatch } from './skillController.js';

// GET /api/portal/stats (Public summary for Home Page)
export async function getPortalStats(_req, res) {
  try {
    if (!isDatabaseConnected()) {
      return res.status(200).json({
        success: true,
        source: 'fallback',
        stats: {
          totalUsers: 0,
          totalStudents: 0,
          totalTpos: 0,
          totalRecruiters: 0,
          totalOpportunities: INDUSTRY_OPPORTUNITIES.length,
          totalApplications: 0,
          totalBenchmarks: INDUSTRY_BENCHMARKS.length,
          totalSkills: STANDARDIZED_SKILLS.length
        }
      });
    }

    const [
      totalUsers,
      totalStudents,
      totalTpos,
      totalRecruiters,
      totalOpportunities,
      totalApplications,
      totalBenchmarks
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'institution_tpo' }),
      User.countDocuments({ role: 'industry_recruiter' }),
      Opportunity.countDocuments({ isActive: true }),
      Application.countDocuments(),
      Benchmark.countDocuments()
    ]);

    return res.status(200).json({
      success: true,
      source: 'mongodb',
      stats: {
        totalUsers,
        totalStudents,
        totalTpos,
        totalRecruiters,
        totalOpportunities: totalOpportunities || INDUSTRY_OPPORTUNITIES.length,
        totalApplications,
        totalBenchmarks: totalBenchmarks || INDUSTRY_BENCHMARKS.length,
        totalSkills: STANDARDIZED_SKILLS.length
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/portal/applications (Student applies to an opportunity)
export async function submitApplication(req, res) {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable. Please try again later.'
      });
    }

    const studentId = req.user?._id || req.user?.id;
    const {
      opportunityId,
      opportunityTitle,
      company,
      matchScore = 0,
      cgpaAtApply = 0,
      isEligible = true,
      coverNote = ''
    } = req.body || {};

    if (!opportunityId || !opportunityTitle || !company) {
      return res.status(400).json({ success: false, message: 'Opportunity details are required to apply.' });
    }

    const existing = await Application.findOne({ student: studentId, opportunityId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `You have already applied to ${opportunityTitle} at ${company}.`,
        application: existing
      });
    }

    const appDoc = await Application.create({
      student: studentId,
      studentName: req.user.name,
      studentEmail: req.user.email,
      institutionName: req.user.institutionName || 'Registered Institution',
      opportunityId,
      opportunityTitle,
      company,
      matchScore: Number(matchScore) || 0,
      cgpaAtApply: Number(cgpaAtApply) || Number(req.user.cgpa) || 0,
      isEligible: Boolean(isEligible),
      coverNote: (coverNote || '').trim(),
      status: 'Applied'
    });

    return res.status(201).json({
      success: true,
      message: `Application submitted to ${company} (${opportunityTitle})!`,
      application: appDoc
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Duplicate application detected.' });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/portal/applications/mine (Student's own applications)
export async function getMyApplications(req, res) {
  try {
    if (!isDatabaseConnected()) {
      return res.status(200).json({ success: true, applications: [] });
    }

    const studentId = req.user?._id || req.user?.id;
    const applications = await Application.find({ student: studentId }).sort({ createdAt: -1 }).lean();

    return res.status(200).json({ success: true, applications });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/portal/tpo/overview (College TPO cohort analytics & verification directory)
export async function getTpoOverview(_req, res) {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, message: 'Database unavailable.' });
    }

    const [students, applications, benchmarks, opportunities] = await Promise.all([
      User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 }).lean(),
      Application.find().sort({ createdAt: -1 }).lean(),
      Benchmark.find().lean(),
      Opportunity.find({ isActive: true }).lean()
    ]);

    const benchmarksList = benchmarks.length > 0 ? benchmarks : INDUSTRY_BENCHMARKS;
    const gapCounts = new Map();
    let cgpaSum = 0;
    let cgpaCount = 0;
    let scoreSum = 0;

    const enrichedStudents = students.map((st) => {
      const analysis = computeSkillMatch(st.skills || [], st.targetRole || 'fullstack_mern', benchmarksList);
      scoreSum += analysis.matchScore;
      if (Number(st.cgpa) > 0) {
        cgpaSum += Number(st.cgpa);
        cgpaCount += 1;
      }
      analysis.missingSkills.forEach((m) => {
        gapCounts.set(m.name, (gapCounts.get(m.name) || 0) + 1);
      });
      return {
        _id: st._id,
        name: st.name,
        email: st.email,
        username: st.username,
        institutionName: st.institutionName || 'Not Specified',
        degree: st.degree,
        cgpa: st.cgpa,
        graduationYear: st.graduationYear,
        targetRole: st.targetRole,
        verifiedByTpo: Boolean(st.verifiedByTpo),
        skillsCount: (st.skills || []).length,
        matchScore: analysis.matchScore,
        readinessLevel: analysis.readinessLevel
      };
    });

    const topSkillGaps = Array.from(gapCounts.entries())
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return res.status(200).json({
      success: true,
      metrics: {
        totalStudents: students.length,
        verifiedStudents: students.filter((s) => s.verifiedByTpo).length,
        averageCgpa: cgpaCount > 0 ? Number((cgpaSum / cgpaCount).toFixed(2)) : 0,
        averageMatchScore: students.length > 0 ? Math.round(scoreSum / students.length) : 0,
        totalApplications: applications.length,
        activeDrives: opportunities.length
      },
      topSkillGaps,
      students: enrichedStudents,
      applications
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// PATCH /api/portal/tpo/verify/:studentId
export async function toggleStudentVerification(req, res) {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, message: 'Database unavailable.' });
    }

    const { studentId } = req.params;
    const student = await User.findOne({ _id: studentId, role: 'student' }).select('-password');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    student.verifiedByTpo = typeof req.body?.verified === 'boolean' ? req.body.verified : !student.verifiedByTpo;
    await student.save();

    return res.status(200).json({
      success: true,
      message: `${student.name} is now ${student.verifiedByTpo ? 'Verified by TPO' : 'Unverified'}.`,
      student
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/portal/recruiter/overview
export async function getRecruiterOverview(_req, res) {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, message: 'Database unavailable.' });
    }

    const [opportunities, applications] = await Promise.all([
      Opportunity.find({ isActive: true }).sort({ createdAt: -1 }).lean(),
      Application.find().sort({ matchScore: -1, createdAt: -1 }).lean()
    ]);

    return res.status(200).json({
      success: true,
      opportunities,
      applications
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/portal/recruiter/opportunities
export async function createOpportunity(req, res) {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, message: 'Database unavailable.' });
    }

    const {
      title,
      company,
      partnerType = 'Industry Partner',
      location = 'Hybrid / India',
      type = 'Internship + PPO',
      stipend = '₹40,000 / month',
      fullTimePackage = '₹12 - 16 LPA',
      minCgpa = 7.0,
      eligibleBatches = [2025, 2026, 2027],
      targetRoleBenchmark = 'fullstack_mern',
      requiredSkills = [],
      preferredSkills = [],
      deadline = '2026-12-31',
      description = ''
    } = req.body || {};

    if (!title || !company) {
      return res.status(400).json({ success: false, message: 'Drive title and company name are required.' });
    }

    const oppDoc = await Opportunity.create({
      id: `opp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      company: company.trim(),
      partnerType: partnerType.trim(),
      location: location.trim(),
      type: type.trim(),
      stipend: stipend.trim(),
      fullTimePackage: fullTimePackage.trim(),
      minCgpa: Number(minCgpa) || 7.0,
      eligibleBatches: Array.isArray(eligibleBatches) && eligibleBatches.length ? eligibleBatches.map(Number) : [2025, 2026, 2027],
      targetRoleBenchmark,
      requiredSkills: Array.isArray(requiredSkills)
        ? requiredSkills
        : String(requiredSkills).split(',').map((s) => s.trim()).filter(Boolean),
      preferredSkills: Array.isArray(preferredSkills)
        ? preferredSkills
        : String(preferredSkills).split(',').map((s) => s.trim()).filter(Boolean),
      deadline,
      description: description.trim() || `Campus recruitment drive for ${title.trim()} at ${company.trim()}.`,
      createdBy: req.user?._id || null
    });

    return res.status(201).json({
      success: true,
      message: `Campus drive "${oppDoc.title}" published to MongoDB!`,
      opportunity: oppDoc
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// PATCH /api/portal/recruiter/applications/:id
export async function updateApplicationStatus(req, res) {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, message: 'Database unavailable.' });
    }

    const { id } = req.params;
    const { status, reviewerNote } = req.body || {};
    const allowedStatuses = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status value.' });
    }

    const updated = await Application.findByIdAndUpdate(
      id,
      { status, ...(reviewerNote !== undefined ? { reviewerNote: reviewerNote.trim() } : {}) },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    return res.status(200).json({
      success: true,
      message: `Candidate ${updated.studentName} marked as ${status}.`,
      application: updated
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
