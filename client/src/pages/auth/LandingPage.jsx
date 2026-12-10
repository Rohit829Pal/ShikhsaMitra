import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Presentation,
  BookOpenCheck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Layers,
  Award,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/ui/Button';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const dashboardPath = user?.role === 'teacher' ? '/teacher' : '/student';

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-violet-50/80 via-blue-50/40 to-white pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-violet-200/35 blur-3xl pointer-events-none" />
        <div className="absolute top-32 -left-24 h-80 w-80 rounded-full bg-blue-200/35 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-violet-200 shadow-xs text-xs font-bold text-violet-700">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              ShikshaMitra — Modern MERN Education Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
              Empowering{' '}
              <span className="brand-text-gradient">Students & Teachers</span>{' '}
              to Learn Together
            </h1>

            <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
              ShikshaMitra unifies course authoring, interactive lesson tracking, and assignment grading inside one secure, role-based Learning Management System.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {isAuthenticated && user ? (
                <Link to={dashboardPath}>
                  <Button variant="primary" size="lg">
                    Go to {user.role === 'teacher' ? 'Teacher' : 'Student'} Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button variant="primary" size="lg">
                      Create Free Account
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/explore">
                    <Button variant="secondary" size="lg">
                      <Compass className="h-4 w-4" />
                      Explore Courses
                    </Button>
                  </Link>
                </>
              )}
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-violet-600" />
                Shared Login & Registration
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Separate Role Dashboards
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-violet-600" />
                JWT + MongoDB Persistence
              </span>
            </div>
          </div>

          {/* Role Preview Cards */}
          <div className="lg:col-span-5 grid gap-5">
            <div className="bg-white rounded-2xl p-6 border border-blue-100 shadow-lg shadow-blue-500/5 hover:border-blue-300 transition-colors">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    For Students
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    Personal Learning Dashboard
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Discover courses, enroll in one click, check off lessons to track progress, and submit assignments with instant grade feedback.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-violet-100 shadow-lg shadow-violet-500/5 hover:border-violet-300 transition-colors">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                  <Presentation className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
                    For Teachers
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    Instructor Studio & Grading
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Publish structured courses, add lesson modules, post assignments with deadlines, and grade student submissions seamlessly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-16 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-violet-700">
                Built for Modern Campuses
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                Everything needed for teaching & learning
              </h2>
            </div>
            <Link
              to="/features"
              className="text-sm font-bold text-violet-700 hover:text-blue-600 inline-flex items-center gap-1"
            >
              See all platform features <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50/70 border border-slate-100">
              <BookOpenCheck className="h-7 w-7 text-violet-600 mb-3" />
              <h3 className="text-base font-bold text-slate-900">Structured Curriculum</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Organize courses into modular lessons with automatic completion percentage tracking synced to MongoDB.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50/70 border border-slate-100">
              <ShieldCheck className="h-7 w-7 text-blue-600 mb-3" />
              <h3 className="text-base font-bold text-slate-900">JWT Role Isolation</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Shared login and registration automatically direct Students and Teachers to their protected workspaces.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50/70 border border-slate-100">
              <Award className="h-7 w-7 text-violet-600 mb-3" />
              <h3 className="text-base font-bold text-slate-900">Assignments & Grading</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Students submit work and links directly; teachers review queues, assign scores, and leave actionable feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Strip */}
      <section className="py-14 bg-[#f8faff] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Layers className="h-4 w-4" />
              Ready in Seconds
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Start learning or teaching on ShikshaMitra today
            </h2>
            <p className="text-sm text-slate-600">
              Explore our live course catalog, learn about our mission, or sign in with demo Student and Teacher accounts.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/about">
              <Button variant="secondary" size="lg">
                About ShikshaMitra
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="lg">
                Register Account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
