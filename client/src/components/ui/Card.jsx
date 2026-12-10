export default function Card({ children, className = '', hover = false, padding = 'p-6' }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs ${
        hover ? 'transition-all duration-200 hover:shadow-md hover:border-violet-200' : ''
      } ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
