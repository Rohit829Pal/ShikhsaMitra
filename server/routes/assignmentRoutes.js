import express from 'express';
import {
  getMyAssignments,
  createAssignment,
  deleteAssignment,
  submitAssignment,
  getSubmissionsForAssignment,
  gradeSubmission,
} from '../controllers/assignmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getMyAssignments);
router.post('/', authorize('teacher'), createAssignment);
router.delete('/:id', authorize('teacher'), deleteAssignment);

router.post('/:id/submit', authorize('student'), submitAssignment);
router.get('/:id/submissions', authorize('teacher'), getSubmissionsForAssignment);
router.patch('/submissions/:submissionId/grade', authorize('teacher'), gradeSubmission);

export default router;
