import { useEffect, useState, useCallback } from 'react';
import {
  ClipboardCheck,
  Calendar,
  Send,
  CheckCircle2,
  Award,
  ExternalLink,
} from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [answerText, setAnswerText] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadAssignments = useCallback(async () => {
    try {
      const { data } = await api.get('/assignments');
      setAssignments(data.assignments || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/assignments')
      .then((res) => {
        if (active) setAssignments(res.data.assignments || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openModal = (assignment) => {
    setSelected(assignment);
    setAnswerText(assignment.submission?.answerText || '');
    setAttachmentUrl(assignment.submission?.attachmentUrl || '');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setError('');
    setSubmitting(true);
    try {
      await api.post(`/assignments/${selected._id}/submit`, {
        answerText,
        attachmentUrl,
      });
      setSelected(null);
      await loadAssignments();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your assignments..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Assignments & Submissions</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Submit work for your enrolled courses and review instructor grades and feedback.
        </p>
      </div>

      {assignments.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No assignments yet"
          description="Enroll in courses to see assignments published by your teachers."
        />
      ) : (
        <div className="grid gap-4">
          {assignments.map((item) => {
            const sub = item.submission;
            const statusTone =
              sub?.status === 'graded'
                ? 'emerald'
                : sub?.status === 'submitted'
                ? 'blue'
                : 'amber';
            const statusLabel =
              sub?.status === 'graded'
                ? `Graded: ${sub.score}/${item.maxScore}`
                : sub?.status === 'submitted'
                ? 'Submitted'
                : 'Pending';

            return (
              <Card key={item._id} hover className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="purple">{item.course?.code}</Badge>
                    <Badge tone={statusTone}>{statusLabel}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <Calendar className="h-3.5 w-3.5 text-blue-500" />
                      Due {new Date(item.dueDate).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>

                  {sub?.status === 'graded' && sub.feedback && (
                    <div className="mt-2 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                      <Award className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Teacher Feedback: </span>
                        {sub.feedback}
                      </div>
                    </div>
                  )}

                  {sub?.attachmentUrl && (
                    <a
                      href={sub.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      View attached link <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex flex-col items-stretch md:items-end gap-2 shrink-0">
                  <span className="text-xs font-semibold text-slate-500">
                    Max Score: {item.maxScore} pts
                  </span>
                  {sub?.status === 'graded' ? (
                    <Button variant="secondary" size="sm" onClick={() => openModal(item)}>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      View Submission
                    </Button>
                  ) : (
                    <Button variant="primary" size="sm" onClick={() => openModal(item)}>
                      <Send className="h-3.5 w-3.5" />
                      {sub ? 'Update Submission' : 'Submit Assignment'}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || 'Submit Assignment'}
        subtitle={selected ? `${selected.course?.code} • Max ${selected.maxScore} points` : ''}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Your Response / Solution
            </label>
            <textarea
              required
              rows={5}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              disabled={selected?.submission?.status === 'graded'}
              placeholder="Write your answer, explanation, or solution notes..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Reference / Project URL (optional)
            </label>
            <input
              type="url"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              disabled={selected?.submission?.status === 'graded'}
              placeholder="https://github.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:bg-slate-50"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Close
            </Button>
            {selected?.submission?.status !== 'graded' && (
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Work'}
              </Button>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
}
