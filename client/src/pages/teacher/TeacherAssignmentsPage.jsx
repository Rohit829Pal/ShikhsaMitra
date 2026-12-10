import { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  ClipboardCheck,
  Calendar,
  Trash2,
  Users,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function TeacherAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    courseId: '',
    title: '',
    description: '',
    dueDate: '',
    maxScore: 100,
  });

  const [reviewModal, setReviewModal] = useState(null);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [gradeInputs, setGradeInputs] = useState({});
  const [gradingId, setGradingId] = useState(null);

  const applyData = useCallback((assignRes, courseRes) => {
    setAssignments(assignRes.data.assignments || []);
    const teacherCourses = courseRes.data.courses || [];
    setCourses(teacherCourses);
    setForm((prev) => ({
      ...prev,
      courseId: prev.courseId || teacherCourses[0]?._id || '',
    }));
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [assignRes, courseRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/courses/teacher/mine'),
      ]);
      applyData(assignRes, courseRes);
    } finally {
      setLoading(false);
    }
  }, [applyData]);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/assignments'), api.get('/courses/teacher/mine')])
      .then(([assignRes, courseRes]) => {
        if (active) applyData(assignRes, courseRes);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    setSaving(true);
    try {
      await api.post('/assignments', form);
      setCreateOpen(false);
      setForm((prev) => ({
        ...prev,
        title: '',
        description: '',
        dueDate: '',
        maxScore: 100,
      }));
      await loadData();
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create assignment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this assignment and all student submissions?')) return;
    await api.delete(`/assignments/${id}`);
    await loadData();
  };

  const openSubmissions = async (assignment) => {
    setLoadingSubs(true);
    setReviewModal({ assignment, submissions: [] });
    try {
      const { data } = await api.get(`/assignments/${assignment._id}/submissions`);
      const subs = data.submissions || [];
      const initialInputs = {};
      subs.forEach((s) => {
        initialInputs[s._id] = {
          score: s.score ?? '',
          feedback: s.feedback || '',
        };
      });
      setGradeInputs(initialInputs);
      setReviewModal({ assignment: data.assignment, submissions: subs });
    } finally {
      setLoadingSubs(false);
    }
  };

  const handleGrade = async (submissionId) => {
    const input = gradeInputs[submissionId];
    if (!input || input.score === '') return;
    setGradingId(submissionId);
    try {
      await api.patch(`/assignments/submissions/${submissionId}/grade`, {
        score: Number(input.score),
        feedback: input.feedback,
      });
      await openSubmissions(reviewModal.assignment);
      await loadData();
    } finally {
      setGradingId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading assignments..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Assignments & Grading</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create assignments for your courses and grade student submissions.
          </p>
        </div>

        <Button
          variant="primary"
          disabled={courses.length === 0}
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="h-4 w-4" />
          New Assignment
        </Button>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Create a course first"
          description="You need at least one published course before creating assignments."
        />
      ) : assignments.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No assignments posted yet"
          description="Click 'New Assignment' to create an assignment for your students."
          action={
            <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New Assignment
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4">
          {assignments.map((item) => (
            <Card key={item._id} hover className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="purple">{item.course?.code}</Badge>
                  <Badge tone="blue">
                    <Users className="h-3 w-3" />
                    {item.totalSubmissions} submissions ({item.gradedCount} graded)
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                    <Calendar className="h-3.5 w-3.5 text-blue-500" />
                    Due {new Date(item.dueDate).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button variant="primary" size="sm" onClick={() => openSubmissions(item)}>
                  Review Submissions
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(item._id)}
                  aria-label="Delete assignment"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Assignment"
        subtitle="Enrolled students will immediately see this in their workspace."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {createError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {createError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Course
            </label>
            <select
              required
              value={form.courseId}
              onChange={(e) => setForm((p) => ({ ...p, courseId: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Assignment Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Build a RESTful Express Endpoint"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Max Score
              </label>
              <input
                type="number"
                required
                min={1}
                max={1000}
                value={form.maxScore}
                onChange={(e) => setForm((p) => ({ ...p, maxScore: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Instructions
            </label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Provide clear grading criteria and deliverables..."
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Publishing...' : 'Publish Assignment'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(reviewModal)}
        onClose={() => setReviewModal(null)}
        title={reviewModal?.assignment?.title || 'Submissions'}
        subtitle={
          reviewModal?.assignment
            ? `${reviewModal.assignment.course?.code} • Max ${reviewModal.assignment.maxScore} pts`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {loadingSubs ? (
          <LoadingSpinner label="Loading student submissions..." />
        ) : !reviewModal?.submissions?.length ? (
          <p className="text-sm text-slate-500 text-center py-8">
            No students have submitted this assignment yet.
          </p>
        ) : (
          <div className="space-y-4">
            {reviewModal.submissions.map((sub) => {
              const input = gradeInputs[sub._id] || { score: '', feedback: '' };
              return (
                <div
                  key={sub._id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{sub.student?.name}</p>
                      <p className="text-xs text-slate-500">{sub.student?.email}</p>
                    </div>
                    <Badge tone={sub.status === 'graded' ? 'emerald' : 'amber'}>
                      {sub.status === 'graded'
                        ? `Graded: ${sub.score}/${reviewModal.assignment.maxScore}`
                        : 'Pending Review'}
                    </Badge>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap">
                    {sub.answerText}
                  </div>

                  {sub.attachmentUrl && (
                    <a
                      href={sub.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Open attached link <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  <div className="grid sm:grid-cols-12 gap-2.5 pt-2">
                    <div className="sm:col-span-3">
                      <input
                        type="number"
                        min={0}
                        max={reviewModal.assignment.maxScore}
                        placeholder="Score"
                        value={input.score}
                        onChange={(e) =>
                          setGradeInputs((prev) => ({
                            ...prev,
                            [sub._id]: { ...input, score: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <input
                        type="text"
                        placeholder="Feedback for student..."
                        value={input.feedback}
                        onChange={(e) =>
                          setGradeInputs((prev) => ({
                            ...prev,
                            [sub._id]: { ...input, feedback: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full h-full"
                        disabled={gradingId === sub._id || input.score === ''}
                        onClick={() => handleGrade(sub._id)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {gradingId === sub._id ? 'Saving...' : 'Save Grade'}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
