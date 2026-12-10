import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Building2,
  GraduationCap,
  Presentation,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import BrandLogo from '../../components/ui/BrandLogo';
import Button from '../../components/ui/Button';

export default function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    department: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />;
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await register(form);
      navigate(createdUser.role === 'teacher' ? '/teacher' : '/student', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      <div className="lg:w-5/12 brand-gradient text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <BrandLogo to="/" inverted size="lg" />
        </div>

        <div className="relative z-10 my-12 space-y-5">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            Join the ShikshaMitra Learning Community
          </h1>
          <p className="text-violet-100 text-sm sm:text-base leading-relaxed max-w-md">
            Whether you are here to teach courses or master new skills, ShikshaMitra gives you a focused, modern academic workspace.
          </p>
        </div>

        <p className="relative z-10 text-xs text-violet-100/80">
          Instant Role Setup • Separate Student & Teacher Dashboards
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-[#f8faff]">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">Create Your Account</h2>
            <p className="text-sm text-slate-500 mt-1">
              Choose your role and enter your details to get started on ShikshaMitra.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Select Your Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleChange('role', 'student')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    form.role === 'student'
                      ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <GraduationCap
                    className={`h-5 w-5 mb-1.5 ${
                      form.role === 'student' ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <p className="text-sm font-bold text-slate-900">Student</p>
                  <p className="text-xs text-slate-500">Enroll & learn courses</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleChange('role', 'teacher')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    form.role === 'teacher'
                      ? 'border-violet-600 bg-violet-50/70 ring-2 ring-violet-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <Presentation
                    className={`h-5 w-5 mb-1.5 ${
                      form.role === 'teacher' ? 'text-violet-600' : 'text-slate-400'
                    }`}
                  />
                  <p className="text-sm font-bold text-slate-900">Teacher</p>
                  <p className="text-xs text-slate-500">Create courses & grade</p>
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Aarav Mehta"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Department / Track
                </label>
                <div className="relative">
                  <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => handleChange('department', e.target.value)}
                    placeholder={form.role === 'teacher' ? 'Computer Science' : 'B.Tech CSE'}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="name@shikshamitra.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password (min 6 chars)
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full mt-2" disabled={submitting}>
              {submitting
                ? 'Creating Account...'
                : `Register as ${form.role === 'teacher' ? 'Teacher' : 'Student'}`}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have a ShikshaMitra account?{' '}
            <Link to="/login" className="font-bold text-violet-700 hover:text-blue-600">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
