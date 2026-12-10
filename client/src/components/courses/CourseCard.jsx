import { Link } from 'react-router-dom';
import { BookOpen, Users, ArrowRight, CheckCircle2, Trash2 } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';

const themeHeaders = {
  'violet-blue': 'from-violet-600 via-indigo-600 to-blue-600',
  'indigo-purple': 'from-indigo-600 via-purple-600 to-violet-700',
  'royal-blue': 'from-blue-600 via-indigo-600 to-violet-600',
};

export default function CourseCard({
  course,
  mode = 'student',
  onEnroll,
  enrolling = false,
  onDelete,
  progressPercent,
}) {
  const headerGradient = themeHeaders[course.accentTheme] || themeHeaders['violet-blue'];
  const detailPath =
    mode === 'teacher' ? `/teacher/courses/${course._id}` : `/student/courses/${course._id}`;

  const effectiveProgress =
    progressPercent !== undefined ? progressPercent : course.progressPercent;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-violet-200 transition-all duration-200 overflow-hidden flex flex-col">
      <div className={`bg-gradient-to-r ${headerGradient} px-5 py-4 text-white`}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider uppercase bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full">
            {course.code}
          </span>
          <span className="text-xs font-medium text-blue-50 bg-black/15 px-2.5 py-0.5 rounded-full">
            {course.level}
          </span>
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug line-clamp-1">{course.title}</h3>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <Badge tone="blue">{course.category}</Badge>
            <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5 text-violet-500" />
                {course.lessons?.length || 0} lessons
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-blue-500" />
                {course.enrolledCount ?? 0}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {course.description}
          </p>

          {course.teacher?.name && mode === 'student' && (
            <p className="mt-3 text-xs text-slate-500">
              Instructor: <span className="font-semibold text-slate-700">{course.teacher.name}</span>
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-3">
          {mode === 'student' && (course.isEnrolled || progressPercent !== undefined) && (
            <ProgressBar percent={effectiveProgress || 0} />
          )}

          <div className="flex items-center justify-between gap-2">
            {mode === 'student' ? (
              course.isEnrolled || progressPercent !== undefined ? (
                <Link to={detailPath} className="w-full">
                  <Button variant="primary" size="sm" className="w-full">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Open Course
                    <ArrowRight className="h-3.5 w-3.5 ml-auto" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to={detailPath} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      Preview
                    </Button>
                  </Link>
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    disabled={enrolling}
                    onClick={() => onEnroll?.(course._id)}
                  >
                    {enrolling ? 'Enrolling...' : 'Enroll Now'}
                  </Button>
                </>
              )
            ) : (
              <>
                <Link to={detailPath} className="flex-1">
                  <Button variant="primary" size="sm" className="w-full">
                    Manage Syllabus
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
                {onDelete && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onDelete(course)}
                    aria-label={`Delete ${course.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
