import { useEffect, useState, useCallback } from 'react';
import { Search, BookOpen, Compass } from 'lucide-react';
import api from '../../services/api';
import CourseCard from '../../components/courses/CourseCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

const CATEGORIES = ['All', 'Computer Science', 'Mathematics', 'Data Science', 'Design', 'Business'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function StudentCoursesPage() {
  const [tab, setTab] = useState('catalog');
  const [catalog, setCatalog] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [catRes, enrRes] = await Promise.all([
        api.get('/courses', { params: { search, category, level } }),
        api.get('/courses/student/enrolled'),
      ]);
      setCatalog(catRes.data.courses || []);
      setEnrollments(enrRes.data.enrollments || []);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, [search, category, level]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/courses', { params: { search, category, level } }),
      api.get('/courses/student/enrolled'),
    ])
      .then(([catRes, enrRes]) => {
        if (!active) return;
        setCatalog(catRes.data.courses || []);
        setEnrollments(enrRes.data.enrollments || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, level]);

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    try {
      await api.post(`/courses/${courseId}/enroll`);
      await loadData();
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Courses & Learning Catalog</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Switch between your enrolled courses and the full ShikshaMitra catalog.
          </p>
        </div>

        <div className="inline-flex p-1 bg-white rounded-xl border border-slate-200 shadow-xs self-start">
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              tab === 'catalog'
                ? 'brand-gradient text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="h-4 w-4" />
            All Courses ({catalog.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('enrolled')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              tab === 'enrolled'
                ? 'brand-gradient text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            My Enrolled ({enrollments.length})
          </button>
        </div>
      </div>

      {tab === 'catalog' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by course title, code (e.g. CS301), or topic..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                Level: {l}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Fetching courses..." />
      ) : tab === 'catalog' ? (
        catalog.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No matching courses found"
            description="Try clearing your search query or selecting a different category."
          />
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {catalog.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                mode="student"
                onEnroll={handleEnroll}
                enrolling={enrollingId === course._id}
              />
            ))}
          </div>
        )
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="You have not enrolled in any courses yet"
          description="Switch to the All Courses tab to explore and enroll."
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {enrollments.map((item) => (
            <CourseCard
              key={item.enrollmentId}
              course={item.course}
              mode="student"
              progressPercent={item.progressPercent}
            />
          ))}
        </div>
      )}
    </div>
  );
}
