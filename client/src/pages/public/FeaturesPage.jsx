import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Presentation,
  CheckCircle2,
  Lock,
  BarChart3,
  FileCheck2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const studentFeatures = [
  'Browse & search the published course catalog by category and level',
  'One-click enrollment with live lesson completion progress bars',
  'Interactive syllabus reader for structured lecture notes',
  'Submit assignments with written answers and reference URLs',
  'View grades, teacher feedback, and personal average score KPIs',
];

const teacherFeatures = [
  'Publish courses with custom codes, categories, levels, and accent themes',
  'Add or remove modular lessons with duration tracking',
  'Monitor enrolled student rosters and individual completion rates',
  'Create assignments with due dates and custom point scales',
  'Review pending submission queues and assign scores + feedback',
];

export default function FeaturesPage() {
  return (
    <div>
      <section className="bg-gradient-to-b from-blue-50/60 via-violet-50/40 to-white py-16 border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-blue-200 text-xs font-bold text-blue-700">
            <Sparkles className="h-3.5 w-3.5 text-violet-600" />
            Platform Capabilities
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Designed Around{' '}
            <span className="brand-text-gradient">Students & Teachers</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
            Every workflow on ShikshaMitra is tailored to the person using it—without sacrificing simplicity or security.
          </p>
        </div>
      </section>

      {/* Role Comparison */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-2 gap-8">
        <Card className="border-blue-100 space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Role 01
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">Student Dashboard</h2>
            </div>
          </div>
          <ul className="space-y-3">
            {studentFeatures.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
          <Link to="/register" className="inline-block pt-2">
            <Button variant="blue" size="md">
              Register as Student
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>

        <Card className="border-violet-100 space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Presentation className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
                Role 02
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">Teacher Studio</h2>
            </div>
          </div>
          <ul className="space-y-3">
            {teacherFeatures.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-violet-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
          <Link to="/register" className="inline-block pt-2">
            <Button variant="primary" size="md">
              Register as Teacher
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>
      </section>

      {/* Bottom Highlights */}
      <section className="py-14 bg-[#f8faff] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid md:grid-cols-3 gap-6">
          <Card padding="p-5" className="space-y-2">
            <Lock className="h-6 w-6 text-violet-600" />
            <h3 className="font-bold text-slate-900">Shared JWT Authentication</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              One unified login and registration flow hashes passwords with bcryptjs and issues signed 7-day JWT tokens.
            </p>
          </Card>
          <Card padding="p-5" className="space-y-2">
            <BarChart3 className="h-6 w-6 text-blue-600" />
            <h3 className="font-bold text-slate-900">Real-Time KPI Metrics</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Dashboards dynamically aggregate enrollment counts, completion percentages, and pending grading queues.
            </p>
          </Card>
          <Card padding="p-5" className="space-y-2">
            <FileCheck2 className="h-6 w-6 text-violet-600" />
            <h3 className="font-bold text-slate-900">End-to-End Grading Loop</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Submissions update live from Pending to Submitted to Graded with instructor notes visible to learners.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
