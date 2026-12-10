import Assignment from '../models/Assignment.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Submission from '../models/Submission.js';

export const getMyAssignments = async (req, res) => {
  try {
    if (req.user.role === 'teacher') {
      const assignments = await Assignment.find({ teacher: req.user._id })
        .populate('course', 'title code')
        .sort({ dueDate: 1 })
        .lean();

      const assignmentIds = assignments.map((a) => a._id);
      const subCounts = await Submission.aggregate([
        { $match: { assignment: { $in: assignmentIds } } },
        {
          $group: {
            _id: '$assignment',
            totalSubmissions: { $sum: 1 },
            gradedCount: { $sum: { $cond: [{ $eq: ['$status', 'graded'] }, 1, 0] } },
          },
        },
      ]);
      const countMap = new Map(subCounts.map((s) => [String(s._id), s]));

      const enriched = assignments.map((a) => {
        const stats = countMap.get(String(a._id)) || { totalSubmissions: 0, gradedCount: 0 };
        return { ...a, ...stats };
      });

      return res.json({ assignments: enriched });
    }

    const enrollments = await Enrollment.find({ student: req.user._id }).select('course').lean();
    const courseIds = enrollments.map((e) => e.course);

    const assignments = await Assignment.find({ course: { $in: courseIds } })
      .populate('course', 'title code')
      .populate('teacher', 'name')
      .sort({ dueDate: 1 })
      .lean();

    const mySubmissions = await Submission.find({
      student: req.user._id,
      assignment: { $in: assignments.map((a) => a._id) },
    }).lean();
    const subMap = new Map(mySubmissions.map((s) => [String(s.assignment), s]));

    const enriched = assignments.map((a) => ({
      ...a,
      submission: subMap.get(String(a._id)) || null,
    }));

    return res.json({ assignments: enriched });
  } catch {
    return res.status(500).json({ message: 'Failed to load assignments' });
  }
};

export const createAssignment = async (req, res) => {
  try {
    const { courseId, title, description, dueDate, maxScore } = req.body;
    if (!courseId || !title || !description || !dueDate) {
      return res.status(400).json({ message: 'Course, title, description, and due date are required' });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only add assignments to your own courses' });
    }

    const assignment = await Assignment.create({
      course: course._id,
      teacher: req.user._id,
      title,
      description,
      dueDate: new Date(dueDate),
      maxScore: Number(maxScore) || 100,
    });

    const populated = await assignment.populate('course', 'title code');
    return res.status(201).json({ message: 'Assignment published', assignment: populated });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not create assignment' });
  }
};

export const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (String(assignment.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own assignments' });
    }

    await Submission.deleteMany({ assignment: assignment._id });
    await assignment.deleteOne();

    return res.json({ message: 'Assignment deleted' });
  } catch {
    return res.status(500).json({ message: 'Failed to delete assignment' });
  }
};

export const submitAssignment = async (req, res) => {
  try {
    const { answerText, attachmentUrl } = req.body;
    if (!answerText || !answerText.trim()) {
      return res.status(400).json({ message: 'Submission answer text is required' });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    const enrolled = await Enrollment.findOne({
      student: req.user._id,
      course: assignment.course,
    });
    if (!enrolled) {
      return res.status(403).json({ message: 'You must be enrolled in this course to submit' });
    }

    const existing = await Submission.findOne({
      assignment: assignment._id,
      student: req.user._id,
    });

    if (existing) {
      existing.answerText = answerText.trim();
      existing.attachmentUrl = attachmentUrl ? attachmentUrl.trim() : '';
      existing.status = 'submitted';
      await existing.save();
      return res.json({ message: 'Submission updated', submission: existing });
    }

    const submission = await Submission.create({
      assignment: assignment._id,
      course: assignment.course,
      student: req.user._id,
      answerText: answerText.trim(),
      attachmentUrl: attachmentUrl ? attachmentUrl.trim() : '',
    });

    return res.status(201).json({ message: 'Assignment submitted', submission });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to submit assignment' });
  }
};

export const getSubmissionsForAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course', 'title code');
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (String(assignment.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const submissions = await Submission.find({ assignment: assignment._id })
      .populate('student', 'name email department')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ assignment, submissions });
  } catch {
    return res.status(500).json({ message: 'Failed to load submissions' });
  }
};

export const gradeSubmission = async (req, res) => {
  try {
    const { score, feedback } = req.body;
    const submission = await Submission.findById(req.params.submissionId).populate('assignment');
    if (!submission) return res.status(404).json({ message: 'Submission not found' });
    if (String(submission.assignment.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only grade submissions for your own courses' });
    }

    const numericScore = Number(score);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > submission.assignment.maxScore) {
      return res.status(400).json({
        message: `Score must be between 0 and ${submission.assignment.maxScore}`,
      });
    }

    submission.score = numericScore;
    submission.feedback = feedback ? feedback.trim() : '';
    submission.status = 'graded';
    submission.gradedAt = new Date();
    await submission.save();

    return res.json({ message: 'Submission graded', submission });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to grade submission' });
  }
};
