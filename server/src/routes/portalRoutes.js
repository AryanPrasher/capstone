import express from 'express';
import {
  getPortalStats,
  submitApplication,
  getMyApplications,
  getTpoOverview,
  toggleStudentVerification,
  getRecruiterOverview,
  createOpportunity,
  updateApplicationStatus
} from '../controllers/portalController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Public live portal counts for Home Page
router.get('/stats', getPortalStats);

// Student application routes
router.post('/applications', authenticateToken, submitApplication);
router.get('/applications/mine', authenticateToken, getMyApplications);

// College / TPO governance & verification routes
router.get('/tpo/overview', authenticateToken, authorizeRoles('institution_tpo', 'admin'), getTpoOverview);
router.patch('/tpo/verify/:studentId', authenticateToken, authorizeRoles('institution_tpo', 'admin'), toggleStudentVerification);

// Industry Recruiter drive creation & ATS pipeline routes
router.get('/recruiter/overview', authenticateToken, authorizeRoles('industry_recruiter', 'institution_tpo', 'admin'), getRecruiterOverview);
router.post('/recruiter/opportunities', authenticateToken, authorizeRoles('industry_recruiter', 'institution_tpo', 'admin'), createOpportunity);
router.patch('/recruiter/applications/:id', authenticateToken, authorizeRoles('industry_recruiter', 'institution_tpo', 'admin'), updateApplicationStatus);

export default router;
