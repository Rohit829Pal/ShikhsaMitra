import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  ClipboardList,
  CheckSquare,
  ArrowRight,
  Plus,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/teacher')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner label="Loading your Teacher Studio..." />;

  const stats = data?.stats || {
    totalCourses: 0,
    totalStudents: 0,
    totalAssignments: 0,
    pendingReviews: 0,
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl brand-gradient text-white p-6 sm:p-8 shadow-md shadow-violet-600/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            ShikshaMitra Teacher Dashboard
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-violet-100 max-w-xl">
            Build curriculum modules, monitor student enrollment, and grade incoming assignments from one hub.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/teacher/courses">
            <Button variant="secondary" size="md">
              <Plus className="h-4 w-4" />
              Manage Courses
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          label="Published Courses"
          value={stats.totalCourses}
          subtitle="Active courses you teach"
          icon={BookOpen}
          accent="purple"
        />
        <StatCard
          label="Enrolled Students"
          value={stats.totalStudents}
          subtitle="Unique learners across courses"
          icon={Users}
          accent="blue"
        />
        <StatCard
          label="Assignments"
          value={stats.totalAssignments}
          subtitle="Created across your courses"
          icon={ClipboardList}
          accent="indigo"
        />
        <StatCard
          label="Pending Reviews"
          value={stats.pendingReviews}
          subtitle="Submissions waiting for grade"
          icon={CheckSquare}
          accent="purple"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Your Active Courses</h2>
            <Link
              to="/teacher/courses"
              className="text-sm font-semibold text-violet-700 hover:text-blue-600 inline-flex items-center gap-1"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data?.courses?.length ? (
            <EmptyState
              icon={BookOpen}
              title="No courses created yet"
              description="Publish your first course on ShikshaMitra to start enrolling students."
              action={
                <Link to="/teacher/courses">
                  <Button variant="primary" size="sm">
                    Create Course
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {data.courses.map((course) => (
                <Card key={course._id} hover padding="p-5" className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="purple">{course.code}</Badge>
                      <Badge tone="blue">{course.enrolledCount} students</Badge>
                    </div>
                    <h3 className="mt-3 font-bold text-slate-900 line-clamp-1">{course.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {course.lessons?.length || 0} lessons • {course.level}
                    </p>
                  </div>
                  <Link to={`/teacher/courses/${course._id}`}>
                    <Button variant="secondary" size="sm" className="w-full">
                      Open Syllabus & Roster
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Submissions to Grade</h2>
              <Link
                to="/teacher/assignments"
                className="text-sm font-semibold text-violet-700 hover:text-blue-600"
              >
                Open Grading
              </Link>
            </div>
            <Card padding="p-4">
              {!data?.pendingSubmissions?.length ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  No ungraded submissions right now.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.pendingSubmissions.map((sub) => (
                    <li key={sub._id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {sub.student?.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {sub.course?.code} • {sub.assignment?.title}
                        </p>
                      </div>
                      <Link to="/teacher/assignments">
                        <Badge tone="amber">Needs Review</Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Recent Student Enrollments</h2>
            <Card padding="p-4">
              {!data?.recentEnrollments?.length ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  New student enrollments will appear here.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.recentEnrollments.map((enr) => (
                    <li key={enr._id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {enr.student?.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{enr.course?.title}</p>
                      </div>
                      <Badge tone="blue">{enr.progressPercent}% done</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
