import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Users,
  ArrowRight,
  Compass,
} from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

const CATEGORIES = ['All', 'Computer Science', 'Mathematics', 'Data Science', 'Design', 'Business'];

const themeHeaders = {
  'violet-blue': 'from-violet-600 via-indigo-600 to-blue-600',
  'indigo-purple': 'from-indigo-600 via-purple-600 to-violet-700',
  'royal-blue': 'from-blue-600 via-indigo-600 to-violet-600',
};

export default function PublicCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/courses/public', { params: { search, category } })
      .then((res) => {
        if (active) setCourses(res.data.courses || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category]);

  return (
    <div className="bg-[#f8faff] min-h-[75vh]">
      <section className="bg-gradient-to-b from-violet-50/80 to-[#f8faff] py-14 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-violet-200 text-xs font-bold text-violet-700">
              <Compass className="h-3.5 w-3.5 text-blue-600" />
              ShikshaMitra Course Directory
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Explore Published Courses
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Preview live courses taught by ShikshaMitra faculty. Sign in or register as a Student to enroll and track progress.
            </p>
          </div>

          <Link to="/register" className="shrink-0">
            <Button variant="primary" size="md">
              Register to Enroll
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        {/* Search & Filter */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col md:flex-row gap-3 shadow-xs">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses by title, code (e.g. CS301), or topic..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  category === cat
                    ? 'brand-gradient text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading ShikshaMitra courses..." />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses match your filter"
            description="Try selecting 'All' categories or clearing your search."
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const gradient = themeHeaders[course.accentTheme] || themeHeaders['violet-blue'];
              return (
                <div
                  key={course._id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-violet-200 transition-all overflow-hidden flex flex-col"
                >
                  <div className={`bg-gradient-to-r ${gradient} px-5 py-4 text-white`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase bg-white/20 px-2.5 py-0.5 rounded-full">
                        {course.code}
                      </span>
                      <span className="text-xs font-medium bg-black/15 px-2.5 py-0.5 rounded-full">
                        {course.level}
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-bold line-clamp-1">{course.title}</h2>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <Badge tone="blue">{course.category}</Badge>
                        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5 text-violet-500" />
                            {course.lessonCount} lessons
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-blue-500" />
                            {course.enrolledCount}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                        {course.description}
                      </p>
                      {course.teacher?.name && (
                        <p className="mt-3 text-xs text-slate-500">
                          Instructor:{' '}
                          <span className="font-semibold text-slate-700">
                            {course.teacher.name}
                          </span>
                        </p>
                      )}
                    </div>

                    <Link to="/login" className="pt-2 border-t border-slate-100 block">
                      <Button variant="secondary" size="sm" className="w-full">
                        Sign In to Enroll
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
