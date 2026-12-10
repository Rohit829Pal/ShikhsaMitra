import { Link } from 'react-router-dom';
import {
  Sparkles,
  Target,
  HeartHandshake,
  Cpu,
  ShieldCheck,
  Database,
  ArrowRight,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const pillars = [
  {
    icon: Target,
    title: 'Focused Academic Experience',
    description:
      'ShikshaMitra removes clutter so students focus on mastering lessons and teachers focus on mentoring.',
    tone: 'text-violet-600 bg-violet-50',
  },
  {
    icon: HeartHandshake,
    title: 'Built for Two Distinct Roles',
    description:
      'Students and Teachers share one clean authentication portal while enjoying dedicated, role-tailored workspaces.',
    tone: 'text-blue-600 bg-blue-50',
  },
  {
    icon: ShieldCheck,
    title: 'Security by Default',
    description:
      'Every endpoint and dashboard route enforces JWT verification and strict role authorization guards.',
    tone: 'text-indigo-600 bg-indigo-50',
  },
];

const stack = [
  { name: 'React.js + Vite', detail: 'Fast modular SPA with protected role routing' },
  { name: 'Tailwind CSS', detail: 'Responsive purple, blue, and white design system' },
  { name: 'Node.js + Express.js', detail: 'Clean RESTful API architecture' },
  { name: 'MongoDB + Mongoose', detail: 'Courses, lessons, enrollments & grading persistence' },
];

export default function AboutPage() {
  return (
    <div>
      {/* Header Banner */}
      <section className="bg-gradient-to-b from-violet-50/70 via-blue-50/30 to-white py-16 border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-violet-200 text-xs font-bold text-violet-700">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            About ShikshaMitra
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Bridging Teaching & Learning with{' '}
            <span className="brand-text-gradient">Clarity and Speed</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            ShikshaMitra (meaning “A Friend in Learning”) is a full-stack Learning Management System crafted to give educators effortless course control and learners an inspiring study hub.
          </p>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid md:grid-cols-3 gap-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} hover className="space-y-3">
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Architecture Overview */}
      <section className="py-16 bg-[#f8faff] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Cpu className="h-4 w-4" />
              MERN Technology Stack
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Engineered for Reliability & Scale
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              From hashed credentials and signed JWT sessions to automatic progress calculations in MongoDB, ShikshaMitra follows clean full-stack engineering practices.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/features">
                <Button variant="primary" size="md">
                  Explore Features
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="secondary" size="md">
                  Contact Team
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {stack.map((tech) => (
              <Card key={tech.name} padding="p-5" className="flex items-start gap-3">
                <Database className="h-5 w-5 text-violet-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{tech.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{tech.detail}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
