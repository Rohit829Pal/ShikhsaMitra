import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';

export const getStudentDashboard = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: { path: 'teacher', select: 'name email department' },
      })
      .sort({ updatedAt: -1 })
      .lean();

    const validEnrollments = enrollments.filter((e) => e.course);
    const enrolledCourseIds = validEnrollments.map((e) => e.course._id);

    const [assignments, submissions] = await Promise.all([
      Assignment.find({ course: { $in: enrolledCourseIds } })
        .populate('course', 'title code')
        .sort({ dueDate: 1 })
        .lean(),
      Submission.find({ student: req.user._id })
        .populate('assignment', 'title maxScore dueDate')
        .populate('course', 'title code')
        .sort({ updatedAt: -1 })
        .lean(),
    ]);

    const submittedAssignmentIds = new Set(
      submissions.map((s) => String(s.assignment?._id || s.assignment))
    );

    const pendingAssignments = assignments.filter(
      (a) => !submittedAssignmentIds.has(String(a._id))
    );

    const gradedSubmissions = submissions.filter((s) => s.status === 'graded' && s.score !== null);
    const avgScore = gradedSubmissions.length
      ? Math.round(
          gradedSubmissions.reduce((acc, s) => {
            const max = s.assignment?.maxScore || 100;
            return acc + (s.score / max) * 100;
          }, 0) / gradedSubmissions.length
        )
      : null;

    const avgProgress = validEnrollments.length
      ? Math.round(
          validEnrollments.reduce((acc, e) => acc + (e.progressPercent || 0), 0) /
            validEnrollments.length
        )
      : 0;

    return res.json({
      stats: {
        enrolledCourses: validEnrollments.length,
        avgProgress,
        pendingAssignments: pendingAssignments.length,
        averageGradePercent: avgScore,
      },
      recentCourses: validEnrollments.slice(0, 4).map((e) => ({
        ...e.course,
        progressPercent: e.progressPercent,
        completedCount: e.completedLessons?.length || 0,
      })),
      upcomingAssignments: pendingAssignments.slice(0, 5),
      recentGrades: gradedSubmissions.slice(0, 4),
    });
  } catch {
    return res.status(500).json({ message: 'Failed to load student dashboard' });
  }
};

export const getTeacherDashboard = async (req, res) => {
  try {
    const courses = await Course.find({ teacher: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    const courseIds = courses.map((c) => c._id);

    const [enrollments, assignments, submissions] = await Promise.all([
      Enrollment.find({ course: { $in: courseIds } })
        .populate('student', 'name email')
        .populate('course', 'title code')
        .sort({ createdAt: -1 })
        .lean(),
      Assignment.find({ teacher: req.user._id }).sort({ dueDate: 1 }).lean(),
      Submission.find({ course: { $in: courseIds } })
        .populate('student', 'name email')
        .populate('assignment', 'title maxScore')
        .populate('course', 'title code')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const uniqueStudentIds = new Set(enrollments.map((e) => String(e.student?._id || e.student)));
    const pendingReviews = submissions.filter((s) => s.status === 'submitted');

    const enrollmentCountByCourse = new Map();
    enrollments.forEach((e) => {
      const cid = String(e.course?._id || e.course);
      enrollmentCountByCourse.set(cid, (enrollmentCountByCourse.get(cid) || 0) + 1);
    });

    return res.json({
      stats: {
        totalCourses: courses.length,
        totalStudents: uniqueStudentIds.size,
        totalAssignments: assignments.length,
        pendingReviews: pendingReviews.length,
      },
      courses: courses.slice(0, 4).map((c) => ({
        ...c,
        enrolledCount: enrollmentCountByCourse.get(String(c._id)) || 0,
      })),
      pendingSubmissions: pendingReviews.slice(0, 6),
      recentEnrollments: enrollments.slice(0, 5),
    });
  } catch {
    return res.status(500).json({ message: 'Failed to load teacher dashboard' });
  }
};
