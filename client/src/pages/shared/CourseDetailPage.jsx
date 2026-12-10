import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  Users,
  Calendar,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import Modal from '../../components/ui/Modal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isTeacher = user?.role === 'teacher';
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState(null);
  const [enrolling, setEnrolling] = useState(false);

  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [lessonForm, setLessonForm] = useState({
    title: '',
    summary: '',
    content: '',
    durationMinutes: 25,
  });
  const [savingLesson, setSavingLesson] = useState(false);

  const fetchCourse = useCallback(async () => {
    const { data } = await api.get(`/courses/${id}`);
    let nextStudents = [];
    if (user?.role === 'teacher' && String(data.course?.teacher?._id) === String(user?.id)) {
      const stuRes = await api.get(`/courses/${id}/students`);
      nextStudents = stuRes.data.students || [];
    }
    return { data, nextStudents };
  }, [id, user?.id, user?.role]);

  const applyCourseData = useCallback(({ data, nextStudents }) => {
    setCourse(data.course);
    setEnrollment(data.enrollment);
    setAssignments(data.assignments || []);
    setStudents(nextStudents);
    setActiveLesson((prev) => prev || data.course?.lessons?.[0] || null);
  }, []);

  const loadCourse = useCallback(async () => {
    try {
      const result = await fetchCourse();
      applyCourseData(result);
    } finally {
      setLoading(false);
    }
  }, [fetchCourse, applyCourseData]);

  useEffect(() => {
    let active = true;
    fetchCourse()
      .then((result) => {
        if (active) applyCourseData(result);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchCourse, applyCourseData]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const { data } = await api.post(`/courses/${id}/enroll`);
      setEnrollment(data.enrollment);
      await loadCourse();
    } finally {
      setEnrolling(false);
    }
  };

  const handleToggleLesson = async (lessonId) => {
    const { data } = await api.post(`/courses/${id}/lessons/${lessonId}/toggle`);
    setEnrollment(data.enrollment);
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setSavingLesson(true);
    try {
      const { data } = await api.post(`/courses/${id}/lessons`, lessonForm);
      setCourse((prev) => ({ ...prev, lessons: data.course.lessons }));
      setLessonModalOpen(false);
      setLessonForm({ title: '', summary: '', content: '', durationMinutes: 25 });
      const newest = data.course.lessons[data.course.lessons.length - 1];
      if (newest) setActiveLesson(newest);
    } finally {
      setSavingLesson(false);
    }
  };

  const handleRemoveLesson = async (lessonId) => {
    if (!window.confirm('Remove this lesson from the syllabus?')) return;
    const { data } = await api.delete(`/courses/${id}/lessons/${lessonId}`);
    setCourse((prev) => ({ ...prev, lessons: data.course.lessons }));
    if (activeLesson?._id === lessonId) {
      setActiveLesson(data.course.lessons[0] || null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading course syllabus..." />;

  if (!course) {
    return (
      <Card className="text-center py-12">
        <p className="text-slate-600 font-semibold">Course not found.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Card>
    );
  }

  const completedSet = new Set((enrollment?.completedLessons || []).map(String));
  const isOwnerTeacher = isTeacher && String(course.teacher?._id) === String(user?.id);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(isTeacher ? '/teacher/courses' : '/student/courses')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-violet-700 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Courses
      </button>

      <div className="rounded-2xl brand-gradient text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
                {course.code}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold">
                {course.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold">
                {course.level}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{course.title}</h1>
            <p className="text-sm sm:text-base text-violet-100 leading-relaxed">
              {course.description}
            </p>
            <p className="text-xs text-blue-100 pt-1">
              Instructor: <span className="font-bold text-white">{course.teacher?.name}</span> •{' '}
              {course.enrolledCount || 0} enrolled learners
            </p>
          </div>

          <div className="shrink-0 flex flex-col gap-3 min-w-[210px]">
            {!isTeacher && !enrollment && (
              <Button variant="secondary" size="lg" onClick={handleEnroll} disabled={enrolling}>
                {enrolling ? 'Enrolling...' : 'Enroll in This Course'}
              </Button>
            )}
            {!isTeacher && enrollment && (
              <div className="bg-white/95 text-slate-900 rounded-xl p-4 shadow-sm">
                <ProgressBar percent={enrollment.progressPercent} />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  {completedSet.size} of {course.lessons?.length || 0} lessons completed
                </p>
              </div>
            )}
            {isOwnerTeacher && (
              <Button variant="secondary" onClick={() => setLessonModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Add New Lesson
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Course Syllabus ({course.lessons?.length || 0})
            </h2>
          </div>

          {!course.lessons?.length ? (
            <Card className="text-center py-8 text-sm text-slate-500">
              No lessons added to this course yet.
            </Card>
          ) : (
            <div className="space-y-2.5">
              {course.lessons.map((lesson, idx) => {
                const isDone = completedSet.has(String(lesson._id));
                const isSelected = activeLesson?._id === lesson._id;
                return (
                  <div
                    key={lesson._id}
                    onClick={() => setActiveLesson(lesson)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-white border-violet-500 ring-2 ring-violet-500/15 shadow-sm'
                        : 'bg-white border-slate-200/80 hover:border-violet-200'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {!isTeacher && enrollment ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleLesson(lesson._id);
                          }}
                          className="mt-0.5 text-violet-600 hover:scale-110 transition-transform cursor-pointer"
                          title={isDone ? 'Mark incomplete' : 'Mark complete'}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-300" />
                          )}
                        </button>
                      ) : (
                        <span className="h-6 w-6 rounded-lg bg-violet-50 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 leading-snug">
                          {lesson.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {lesson.durationMinutes} min
                        </p>
                      </div>
                    </div>

                    {isOwnerTeacher && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveLesson(lesson._id);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        aria-label="Remove lesson"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          <Card>
            {activeLesson ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <Badge tone="blue">{activeLesson.durationMinutes} min lesson</Badge>
                    <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                      {activeLesson.title}
                    </h3>
                  </div>
                  {!isTeacher && enrollment && (
                    <Button
                      variant={
                        completedSet.has(String(activeLesson._id)) ? 'secondary' : 'primary'
                      }
                      size="sm"
                      onClick={() => handleToggleLesson(activeLesson._id)}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {completedSet.has(String(activeLesson._id))
                        ? 'Completed'
                        : 'Mark as Complete'}
                    </Button>
                  )}
                </div>

                {activeLesson.summary && (
                  <p className="text-sm font-semibold text-violet-700 bg-violet-50/70 p-3 rounded-xl border border-violet-100">
                    {activeLesson.summary}
                  </p>
                )}

                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {activeLesson.content ||
                    'Lesson notes and study materials will be detailed here by the instructor.'}
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-sm">
                <BookOpen className="h-8 w-8 mx-auto text-violet-400 mb-2" />
                Select a lesson from the syllabus to read its content.
              </div>
            )}
          </Card>

          <Card>
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Course Assignments ({assignments.length})
            </h3>
            {assignments.length === 0 ? (
              <p className="text-sm text-slate-500">No assignments posted for this course yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {assignments.map((a) => (
                  <li key={a._id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{a.title}</p>
                      <p className="text-xs text-slate-500">Max {a.maxScore} pts</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
                      <Calendar className="h-3.5 w-3.5" />
                      Due {new Date(a.dueDate).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {isOwnerTeacher && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-900 inline-flex items-center gap-2">
                  <Users className="h-4 w-4 text-violet-600" />
                  Enrolled Students ({students.length})
                </h3>
              </div>
              {students.length === 0 ? (
                <p className="text-sm text-slate-500">No students have enrolled yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {students.map((s) => (
                    <li key={s._id} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{s.student?.name}</p>
                        <p className="text-xs text-slate-500">{s.student?.email}</p>
                      </div>
                      <Badge tone="purple">{s.progressPercent}% progress</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      </div>

      <Modal
        isOpen={lessonModalOpen}
        onClose={() => setLessonModalOpen(false)}
        title="Add Lesson Module"
        subtitle={`Adding to ${course.code} — ${course.title}`}
      >
        <form onSubmit={handleAddLesson} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Lesson Title
              </label>
              <input
                type="text"
                required
                value={lessonForm.title}
                onChange={(e) => setLessonForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Middleware & Error Handling"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Duration (min)
              </label>
              <input
                type="number"
                min={1}
                required
                value={lessonForm.durationMinutes}
                onChange={(e) =>
                  setLessonForm((p) => ({ ...p, durationMinutes: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Short Summary
            </label>
            <input
              type="text"
              value={lessonForm.summary}
              onChange={(e) => setLessonForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="One-line takeaway for students"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Lesson Content / Notes
            </label>
            <textarea
              rows={5}
              value={lessonForm.content}
              onChange={(e) => setLessonForm((p) => ({ ...p, content: e.target.value }))}
              placeholder="Write lecture notes, key concepts, and study prompts..."
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setLessonModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={savingLesson}>
              {savingLesson ? 'Adding...' : 'Add Lesson'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
