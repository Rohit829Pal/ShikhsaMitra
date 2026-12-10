import express from 'express';
import {
  getPublicCourses,
  getCourses,
  getTeacherCourses,
  getEnrolledCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  removeLesson,
  enrollInCourse,
  toggleLessonComplete,
  getCourseStudents,
} from '../controllers/courseController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/public', getPublicCourses);

router.use(protect);

router.get('/', getCourses);
router.get('/teacher/mine', authorize('teacher'), getTeacherCourses);
router.get('/student/enrolled', authorize('student'), getEnrolledCourses);

router.post('/', authorize('teacher'), createCourse);
router.get('/:id', getCourseById);
router.put('/:id', authorize('teacher'), updateCourse);
router.delete('/:id', authorize('teacher'), deleteCourse);

router.post('/:id/lessons', authorize('teacher'), addLesson);
router.delete('/:id/lessons/:lessonId', authorize('teacher'), removeLesson);
router.get('/:id/students', authorize('teacher'), getCourseStudents);

router.post('/:id/enroll', authorize('student'), enrollInCourse);
router.post('/:id/lessons/:lessonId/toggle', authorize('student'), toggleLessonComplete);

export default router;
