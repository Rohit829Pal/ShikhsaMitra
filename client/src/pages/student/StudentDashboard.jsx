import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  TrendingUp,
  Clock,
  Award,
  ArrowRight,
  Calendar,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/student')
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

  if (loading) return <LoadingSpinner label="Loading your Student Dashboard..." />;

  const stats = data?.stats || {
    enrolledCourses: 0,
    avgProgress: 0,
    pendingAssignments: 0,
    averageGradePercent: null,
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl brand-gradient text-white p-6 sm:p-8 shadow-md shadow-violet-600/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            ShikshaMitra Student Dashboard
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {user?.name}!
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-violet-100 max-w-xl">
            Track your enrolled courses, complete interactive lessons, and stay ahead of upcoming deadlines.
          </p>
        </div>
        <Link to="/student/courses" className="shrink-0">
          <Button variant="secondary" size="md">
            Explore Course Catalog
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          label="Enrolled Courses"
          value={stats.enrolledCourses}
          subtitle="Active enrollments"
          icon={BookOpen}
          accent="blue"
        />
        <StatCard
          label="Average Progress"
          value={`${stats.avgProgress}%`}
          subtitle="Across enrolled courses"
          icon={TrendingUp}
          accent="purple"
        />
        <StatCard
          label="Pending Tasks"
          value={stats.pendingAssignments}
          subtitle="Assignments awaiting submission"
          icon={Clock}
          accent="indigo"
        />
        <StatCard
          label="Average Grade"
          value={stats.averageGradePercent !== null ? `${stats.averageGradePercent}%` : '—'}
          subtitle="From graded submissions"
          icon={Award}
          accent="blue"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Continue Learning</h2>
            <Link
              to="/student/courses"
              className="text-sm font-semibold text-violet-700 hover:text-blue-600 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data?.recentCourses?.length ? (
            <EmptyState
              icon={BookOpen}
              title="No enrolled courses yet"
              description="Browse the ShikshaMitra catalog to enroll in your first course."
              action={
                <Link to="/student/courses">
                  <Button variant="primary" size="sm">
                    Browse Catalog
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {data.recentCourses.map((course) => (
                <Card key={course._id} hover padding="p-5" className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="purple">{course.code}</Badge>
                      <span className="text-xs text-slate-500 font-medium">
                        {course.completedCount}/{course.lessons?.length || 0} lessons
                      </span>
                    </div>
                    <h3 className="mt-3 font-bold text-slate-900 line-clamp-1">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {course.teacher?.name || 'ShikshaMitra Faculty'}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <ProgressBar percent={course.progressPercent} />
                    <Link to={`/student/courses/${course._id}`} className="block">
                      <Button variant="secondary" size="sm" className="w-full">
                        Resume Course
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Upcoming Assignments</h2>
              <Link
                to="/student/assignments"
                className="text-sm font-semibold text-violet-700 hover:text-blue-600"
              >
                See all
              </Link>
            </div>
            <Card padding="p-4">
              {!data?.upcomingAssignments?.length ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  All caught up! No pending assignments.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.upcomingAssignments.map((item) => (
                    <li key={item._id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{item.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.course?.code} • {item.course?.title}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg shrink-0">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.dueDate).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Recent Grades</h2>
            <Card padding="p-4">
              {!data?.recentGrades?.length ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  Graded feedback will appear here once reviewed.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.recentGrades.map((sub) => (
                    <li key={sub._id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {sub.assignment?.title}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {sub.feedback || sub.course?.title}
                        </p>
                      </div>
                      <Badge tone="emerald">
                        {sub.score}/{sub.assignment?.maxScore || 100}
                      </Badge>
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
