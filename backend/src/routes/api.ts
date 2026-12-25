import { Router } from 'express';
import { register, login, forgotPassword, verifyOtp } from '../controllers/authController';
import {
  saveAssessment,
  submitAssessment,
  getAssessmentQuestions,
  getLatestAssessment,
  getAssessmentHistory
} from '../controllers/assessmentController';
import {
  getStudentProfile,
  getStudentSkills,
  getStudentCareers,
  getStudentRoadmap,
  updateStudentRoadmap,
  getStudentAchievements
} from '../controllers/studentController';
import { getTeacherStudents, getTeacherAnalytics } from '../controllers/teacherController';
import { getChildProgress } from '../controllers/parentController';
import { getAllUsers, updateUserRole, getAdminAnalytics } from '../controllers/adminController';
import { chatWithMentor, analyzeSkillGap, downloadReport, downloadStudentReportForTeacher } from '../controllers/aiController';
import { authMiddleware, requireRole } from '../middleware/authMiddleware';

const router = Router();

// --- PUBLIC ROUTES ---
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/forgot-password', forgotPassword);
router.post('/auth/verify-otp', verifyOtp);

// --- PROTECTED ROUTES (All authenticated users) ---
router.post('/ai/chat', authMiddleware, chatWithMentor);
router.post('/ai/skill-gap', authMiddleware, analyzeSkillGap);

// --- STUDENT PORTAL ROUTES ---
router.get('/assessments/questions', authMiddleware, requireRole(['STUDENT']), getAssessmentQuestions);
router.get('/assessments/latest', authMiddleware, requireRole(['STUDENT', 'TEACHER', 'PARENT', 'ADMIN']), getLatestAssessment);
router.get('/assessments/history', authMiddleware, requireRole(['STUDENT']), getAssessmentHistory);
router.post('/assessments/save', authMiddleware, requireRole(['STUDENT']), saveAssessment);
router.post('/assessments/submit', authMiddleware, requireRole(['STUDENT']), submitAssessment);

router.get('/student/profile', authMiddleware, requireRole(['STUDENT']), getStudentProfile);
router.get('/student/skills', authMiddleware, requireRole(['STUDENT']), getStudentSkills);
router.get('/student/careers', authMiddleware, requireRole(['STUDENT']), getStudentCareers);
router.get('/student/roadmap', authMiddleware, requireRole(['STUDENT']), getStudentRoadmap);
router.post('/student/update-roadmap', authMiddleware, requireRole(['STUDENT']), updateStudentRoadmap);
router.get('/ai/report/download', authMiddleware, requireRole(['STUDENT', 'PARENT', 'TEACHER', 'ADMIN']), downloadReport);

// --- TEACHER PORTAL ROUTES ---
router.get('/teacher/students', authMiddleware, requireRole(['TEACHER']), getTeacherStudents);
router.get('/teacher/analytics', authMiddleware, requireRole(['TEACHER']), getTeacherAnalytics);
router.get('/teacher/report/:studentId', authMiddleware, requireRole(['TEACHER', 'ADMIN']), downloadStudentReportForTeacher);

// --- PARENT PORTAL ROUTES ---
router.get('/parent/child-progress', authMiddleware, requireRole(['PARENT']), getChildProgress);

// --- ADMIN PORTAL ROUTES ---
router.get('/admin/users', authMiddleware, requireRole(['ADMIN']), getAllUsers);
router.post('/admin/users/:id/role', authMiddleware, requireRole(['ADMIN']), updateUserRole);
router.get('/admin/analytics', authMiddleware, requireRole(['ADMIN']), getAdminAnalytics);

export default router;
