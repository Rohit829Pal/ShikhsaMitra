import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, Menu, X, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import BrandLogo from '../ui/BrandLogo';
import Button from '../ui/Button';

const publicNavLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/explore', label: 'Courses' },
  { to: '/features', label: 'Features' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath = user?.role === 'teacher' ? '/teacher' : '/student';

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <BrandLogo to="/" />

          <nav className="hidden md:flex items-center gap-1">
            {publicNavLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-violet-50 text-violet-700'
                      : 'text-slate-600 hover:text-violet-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <Link to={dashboardPath}>
                <Button variant="primary" size="sm">
                  <LayoutDashboard className="h-4 w-4" />
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2">
            {publicNavLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive ? 'bg-violet-50 text-violet-700' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {isAuthenticated && user ? (
                <Link to={dashboardPath} onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Open Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="secondary" className="w-full">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>
                    <Button variant="primary" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Active Public Page */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Shared Public Footer */}
      <footer className="border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo to="/" size="sm" />
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
              ShikshaMitra is a modern MERN Learning Management System built to unite Students and Teachers in one structured digital campus.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Explore
            </p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-violet-700">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-violet-700">
                  About ShikshaMitra
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-violet-700">
                  Course Catalog
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-violet-700">
                  Platform Features
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Portals
            </p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/login" className="hover:text-violet-700">
                  Student & Teacher Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-violet-700">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-violet-700">
                  Contact & Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Platform Stack
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              React.js + Vite • Tailwind CSS • Node.js + Express.js • MongoDB • JWT Role Auth
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} <span className="font-semibold text-slate-700">ShikshaMitra</span> Learning Management System. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
