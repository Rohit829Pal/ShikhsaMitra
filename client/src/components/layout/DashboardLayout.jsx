import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  UserCircle,
  LogOut,
  Menu,
  X,
  GraduationCap,
  Presentation,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import BrandLogo from '../ui/BrandLogo';
import Badge from '../ui/Badge';

const navByRole = {
  student: [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/courses', label: 'Courses & Catalog', icon: BookOpen },
    { to: '/student/assignments', label: 'Assignments', icon: ClipboardCheck },
    { to: '/student/profile', label: 'My Profile', icon: UserCircle },
  ],
  teacher: [
    { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/teacher/courses', label: 'Manage Courses', icon: BookOpen },
    { to: '/teacher/assignments', label: 'Assignments & Grading', icon: ClipboardCheck },
    { to: '/teacher/profile', label: 'My Profile', icon: UserCircle },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isTeacher = user?.role === 'teacher';
  const navItems = isTeacher ? navByRole.teacher : navByRole.student;
  const homePath = isTeacher ? '/teacher' : '/student';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.name || 'SM')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-[#f8faff]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100">
          <BrandLogo to={homePath} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2">
          <div className="rounded-2xl p-3.5 brand-gradient-soft border border-violet-100 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl brand-gradient text-white flex items-center justify-center shrink-0 shadow-xs">
              {isTeacher ? <Presentation className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {isTeacher ? 'Teacher Workspace' : 'Student Portal'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {user?.department || 'ShikshaMitra Academy'}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'brand-gradient text-white shadow-sm shadow-violet-500/25'
                      : 'text-slate-600 hover:bg-violet-50/70 hover:text-violet-700'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-slate-50/80 border border-slate-100">
            <div className="h-9 w-9 rounded-full brand-gradient text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-500 hidden sm:inline">
              Welcome back to <span className="text-slate-900 font-bold">ShikshaMitra</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Badge tone={isTeacher ? 'purple' : 'blue'}>
              {isTeacher ? 'Teacher' : 'Student'}
            </Badge>
            <span className="text-sm font-semibold text-slate-700 hidden sm:inline">
              {user?.name}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
