import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import BrandLogo from '../../components/ui/BrandLogo';
import Button from '../../components/ui/Button';

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login({ email, password });
      navigate(loggedUser.role === 'teacher' ? '/teacher' : '/student', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (role) => {
    setError('');
    if (role === 'teacher') {
      setEmail('teacher@shikshamitra.edu');
      setPassword('Password123');
    } else {
      setEmail('student@shikshamitra.edu');
      setPassword('Password123');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      <div className="lg:w-5/12 brand-gradient text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <BrandLogo to="/" inverted size="lg" />
        </div>

        <div className="relative z-10 my-12 space-y-5">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Shared Student & Teacher Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            Welcome back to ShikshaMitra
          </h1>
          <p className="text-violet-100 text-sm sm:text-base leading-relaxed max-w-md">
            Sign in once with your ShikshaMitra account — we automatically take you to your personalized Student or Teacher dashboard.
          </p>
        </div>

        <p className="relative z-10 text-xs text-violet-100/80">
          Secured with JWT Authentication • Role-Protected Workspaces
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-[#f8faff]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">Sign In</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your email and password to access ShikshaMitra.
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
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@shikshamitra.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In to ShikshaMitra'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 mb-2.5">
              Quick Demo Access (seeded accounts):
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemoAccount('student')}
                className="px-3 py-2 rounded-xl border border-blue-200 bg-blue-50/70 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
              >
                Use Student Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('teacher')}
                className="px-3 py-2 rounded-xl border border-violet-200 bg-violet-50/70 text-violet-700 text-xs font-semibold hover:bg-violet-100 transition-colors cursor-pointer"
              >
                Use Teacher Demo
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to ShikshaMitra?{' '}
            <Link to="/register" className="font-bold text-violet-700 hover:text-blue-600">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
