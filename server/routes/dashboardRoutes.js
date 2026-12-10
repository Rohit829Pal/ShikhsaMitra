import express from 'express';
import { getStudentDashboard, getTeacherDashboard } from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/student', authorize('student'), getStudentDashboard);
router.get('/teacher', authorize('teacher'), getTeacherDashboard);

export default router;
