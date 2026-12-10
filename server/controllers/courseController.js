import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';

const calcProgress = (completedCount, totalLessons) => {
  if (!totalLessons || totalLessons === 0) return 0;
  return Math.min(100, Math.round((completedCount / totalLessons) * 100));
};

export const getPublicCourses = async (req, res) => {
  try {
    const { category = '', search = '' } = req.query;
    const filter = { isPublished: true };
    if (category && category !== 'All') filter.category = category;
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { code: regex }, { description: regex }];
    }

    const courses = await Course.find(filter)
      .populate('teacher', 'name department')
      .sort({ createdAt: -1 })
      .lean();

    const courseIds = courses.map((c) => c._id);
    const enrollmentCounts = await Enrollment.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.count]));

    const enriched = courses.map((c) => ({
      _id: c._id,
      title: c.title,
      code: c.code,
      category: c.category,
      level: c.level,
      description: c.description,
      accentTheme: c.accentTheme,
      teacher: c.teacher,
      lessonCount: c.lessons?.length || 0,
      enrolledCount: countMap.get(String(c._id)) || 0,
    }));

    return res.json({ courses: enriched });
  } catch {
    return res.status(500).json({ message: 'Failed to load public course catalog' });
  }
};

export const getCourses = async (req, res) => {
  try {
    const { search = '', category = '', level = '' } = req.query;
    const filter = { isPublished: true };

    if (category && category !== 'All') filter.category = category;
    if (level && level !== 'All') filter.level = level;
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { code: regex }, { description: regex }];
    }

    const courses = await Course.find(filter)
      .populate('teacher', 'name email department')
      .sort({ createdAt: -1 })
      .lean();

    const courseIds = courses.map((c) => c._id);
    const enrollmentCounts = await Enrollment.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.count]));

    let myEnrollmentsMap = new Map();
    if (req.user.role === 'student') {
      const myEnrollments = await Enrollment.find({
        student: req.user._id,
        course: { $in: courseIds },
      }).lean();
      myEnrollmentsMap = new Map(myEnrollments.map((e) => [String(e.course), e]));
    }

    const enriched = courses.map((course) => {
      const idStr = String(course._id);
      const enrollment = myEnrollmentsMap.get(idStr);
      return {
        ...course,
        enrolledCount: countMap.get(idStr) || 0,
        isEnrolled: Boolean(enrollment),
        progressPercent: enrollment ? enrollment.progressPercent : 0,
      };
    });

    return res.json({ courses: enriched });
  } catch {
    return res.status(500).json({ message: 'Failed to load courses' });
  }
};

export const getTeacherCourses = async (req, res) => {
  try {
    const courses = await Course.find({ teacher: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const courseIds = courses.map((c) => c._id);
    const [enrollmentCounts, assignmentCounts] = await Promise.all([
      Enrollment.aggregate([
        { $match: { course: { $in: courseIds } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
      ]),
      Assignment.aggregate([
        { $match: { course: { $in: courseIds } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
      ]),
    ]);

    const enrollMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.count]));
    const assignMap = new Map(assignmentCounts.map((a) => [String(a._id), a.count]));

    const enriched = courses.map((course) => ({
      ...course,
      enrolledCount: enrollMap.get(String(course._id)) || 0,
      assignmentCount: assignMap.get(String(course._id)) || 0,
    }));

    return res.json({ courses: enriched });
  } catch {
    return res.status(500).json({ message: 'Failed to load teacher courses' });
  }
};

export const getEnrolledCourses = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: { path: 'teacher', select: 'name email department' },
      })
      .sort({ updatedAt: -1 })
      .lean();

    const valid = enrollments
      .filter((e) => e.course)
      .map((e) => ({
        enrollmentId: e._id,
        progressPercent: e.progressPercent,
        completedLessons: e.completedLessons || [],
        enrolledAt: e.createdAt,
        course: e.course,
      }));

    return res.json({ enrollments: valid });
  } catch {
    return res.status(500).json({ message: 'Failed to load enrolled courses' });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name email department bio')
      .lean();

    if (!course) return res.status(404).json({ message: 'Course not found' });

    const enrolledCount = await Enrollment.countDocuments({ course: course._id });
    let enrollment = null;
    if (req.user.role === 'student') {
      enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: course._id,
      }).lean();
    }

    const assignments = await Assignment.find({ course: course._id })
      .sort({ dueDate: 1 })
      .lean();

    return res.json({
      course: { ...course, enrolledCount },
      enrollment,
      assignments,
    });
  } catch {
    return res.status(500).json({ message: 'Failed to fetch course details' });
  }
};

export const createCourse = async (req, res) => {
  try {
    const { title, code, category, level, description, accentTheme, lessons } = req.body;
    if (!title || !code || !description) {
      return res.status(400).json({ message: 'Title, course code, and description are required' });
    }

    const course = await Course.create({
      title,
      code,
      category: category || 'Computer Science',
      level: level || 'Beginner',
      description,
      accentTheme: accentTheme || 'violet-blue',
      teacher: req.user._id,
      lessons: Array.isArray(lessons) ? lessons : [],
      isPublished: true,
    });

    return res.status(201).json({ message: 'Course created successfully', course });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not create course' });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only edit your own courses' });
    }

    const allowedFields = ['title', 'code', 'category', 'level', 'description', 'accentTheme', 'isPublished'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) course[field] = req.body[field];
    });

    await course.save();
    return res.json({ message: 'Course updated', course });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update course' });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own courses' });
    }

    await Promise.all([
      Enrollment.deleteMany({ course: course._id }),
      Assignment.deleteMany({ course: course._id }),
      Submission.deleteMany({ course: course._id }),
      course.deleteOne(),
    ]);

    return res.json({ message: 'Course and related records deleted' });
  } catch {
    return res.status(500).json({ message: 'Failed to delete course' });
  }
};

export const addLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only add lessons to your own courses' });
    }

    const { title, summary, content, durationMinutes, resourceUrl } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Lesson title is required' });
    }

    course.lessons.push({
      title: title.trim(),
      summary: summary || '',
      content: content || '',
      durationMinutes: Number(durationMinutes) || 20,
      resourceUrl: resourceUrl || '',
    });

    await course.save();

    const enrollments = await Enrollment.find({ course: course._id });
    const totalLessons = course.lessons.length;
    await Promise.all(
      enrollments.map((enrollment) => {
        enrollment.progressPercent = calcProgress(enrollment.completedLessons.length, totalLessons);
        return enrollment.save();
      })
    );

    return res.status(201).json({ message: 'Lesson added', course });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to add lesson' });
  }
};

export const removeLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only modify your own courses' });
    }

    const lessonId = req.params.lessonId;
    course.lessons = course.lessons.filter((l) => String(l._id) !== lessonId);
    await course.save();

    const enrollments = await Enrollment.find({ course: course._id });
    const totalLessons = course.lessons.length;
    await Promise.all(
      enrollments.map((enrollment) => {
        enrollment.completedLessons = enrollment.completedLessons.filter(
          (id) => String(id) !== lessonId
        );
        enrollment.progressPercent = calcProgress(enrollment.completedLessons.length, totalLessons);
        return enrollment.save();
      })
    );

    return res.json({ message: 'Lesson removed', course });
  } catch {
    return res.status(500).json({ message: 'Failed to remove lesson' });
  }
};

export const enrollInCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const existing = await Enrollment.findOne({
      student: req.user._id,
      course: course._id,
    });
    if (existing) {
      return res.status(200).json({ message: 'Already enrolled', enrollment: existing });
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: course._id,
      completedLessons: [],
      progressPercent: 0,
    });

    return res.status(201).json({ message: 'Enrolled successfully', enrollment });
  } catch {
    return res.status(500).json({ message: 'Failed to enroll in course' });
  }
};

export const toggleLessonComplete = async (req, res) => {
  try {
    const { id: courseId, lessonId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const lessonExists = course.lessons.some((l) => String(l._id) === lessonId);
    if (!lessonExists) return res.status(404).json({ message: 'Lesson not found in this course' });

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: course._id,
    });
    if (!enrollment) return res.status(400).json({ message: 'Please enroll in the course first' });

    const alreadyDone = enrollment.completedLessons.some((id) => String(id) === lessonId);
    if (alreadyDone) {
      enrollment.completedLessons = enrollment.completedLessons.filter(
        (id) => String(id) !== lessonId
      );
    } else {
      enrollment.completedLessons.push(lessonId);
    }

    enrollment.progressPercent = calcProgress(
      enrollment.completedLessons.length,
      course.lessons.length
    );
    await enrollment.save();

    return res.json({
      message: alreadyDone ? 'Lesson marked incomplete' : 'Lesson marked complete',
      enrollment,
    });
  } catch {
    return res.status(500).json({ message: 'Failed to update lesson progress' });
  }
};

export const getCourseStudents = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const enrollments = await Enrollment.find({ course: course._id })
      .populate('student', 'name email department')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ students: enrollments });
  } catch {
    return res.status(500).json({ message: 'Failed to fetch enrolled students' });
  }
};
