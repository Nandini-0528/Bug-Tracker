export const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved'];

export const PRIORITY_OPTIONS = ['Critical', 'High', 'Medium', 'Low'];

export const MODULE_OPTIONS = [
  'Frontend',
  'Backend',
  'Database',
  'API',
  'Auth',
  'UI/UX',
  'Performance',
  'Other',
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'updated', label: 'Recently Updated' },
  { value: 'priority_desc', label: 'Highest Priority' },
  { value: 'priority_asc', label: 'Lowest Priority' },
  { value: 'title_asc', label: 'Title (A → Z)' },
];

export const STATUS_STYLES = {
  Open: {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    dot: 'bg-rose-500',
    select: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70 focus:ring-rose-500/20',
    bar: '#e11d48',
    softBg: 'bg-rose-50',
    borderTop: 'border-t-rose-500',
  },
  'In Progress': {
    badge: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200',
    dot: 'bg-amber-500',
    select: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100/70 focus:ring-amber-500/20',
    bar: '#d97706',
    softBg: 'bg-amber-50',
    borderTop: 'border-t-amber-500',
  },
  Resolved: {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    dot: 'bg-emerald-500',
    select:
      'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70 focus:ring-emerald-500/20',
    bar: '#059669',
    softBg: 'bg-emerald-50',
    borderTop: 'border-t-emerald-500',
  },
};

export const PRIORITY_STYLES = {
  Critical: {
    badge: 'bg-red-100/90 text-red-800 ring-1 ring-inset ring-red-200',
    dot: 'bg-red-600',
    bar: '#dc2626',
  },
  High: {
    badge: 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200',
    dot: 'bg-orange-500',
    bar: '#ea580c',
  },
  Medium: {
    badge: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
    dot: 'bg-sky-500',
    bar: '#0284c7',
  },
  Low: {
    badge: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200',
    dot: 'bg-slate-400',
    bar: '#64748b',
  },
};

export const MODULE_COLORS = {
  Frontend: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  Backend: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Database: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  API: 'bg-cyan-50 text-cyan-700 border-cyan-200/70',
  Auth: 'bg-rose-50 text-rose-700 border-rose-200/70',
  'UI/UX': 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/70',
  Performance: 'bg-amber-50 text-amber-800 border-amber-200/70',
  Other: 'bg-slate-100 text-slate-600 border-slate-200',
};
