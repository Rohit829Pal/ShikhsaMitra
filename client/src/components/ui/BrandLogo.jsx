import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', size = 'md', inverted = false }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${iconSize} rounded-xl ${
          inverted ? 'bg-white text-violet-700' : 'brand-gradient text-white'
        } flex items-center justify-center shadow-md shadow-violet-500/20 transition-transform duration-200 group-hover:scale-105`}
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-extrabold tracking-tight ${
            inverted ? 'text-white' : 'text-slate-900'
          }`}
        >
          Shiksha<span className={inverted ? 'text-blue-200' : 'brand-text-gradient'}>Mitra</span>
        </span>
        {size !== 'sm' && (
          <span
            className={`text-[10px] font-semibold uppercase tracking-widest mt-0.5 ${
              inverted ? 'text-violet-100/80' : 'text-slate-400'
            }`}
          >
            Learning Portal
          </span>
        )}
      </div>
    </Link>
  );
}
