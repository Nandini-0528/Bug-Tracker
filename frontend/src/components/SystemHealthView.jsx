import { CheckCircle2, Database, RefreshCw, Server, Terminal, XCircle } from 'lucide-react';

const ENDPOINTS = [
  { method: 'GET', path: '/api/health', desc: 'Express API & MongoDB health diagnostics' },
  { method: 'GET', path: '/api/bugs', desc: 'List bugs with search, status, priority, module & sort' },
  { method: 'GET', path: '/api/bugs/stats', desc: 'Real-time dashboard KPIs & aggregation metrics' },
  { method: 'GET', path: '/api/bugs/:id', desc: 'Fetch single bug by ObjectId or BUG-XXXX key' },
  { method: 'POST', path: '/api/bugs', desc: 'Create a new bug report with validation' },
  { method: 'PUT', path: '/api/bugs/:id', desc: 'Update bug title, description, priority, status, module' },
  { method: 'PATCH', path: '/api/bugs/:id/status', desc: 'Fast inline status update endpoint' },
  { method: 'DELETE', path: '/api/bugs/:id', desc: 'Delete a bug report from MongoDB' },
];

const METHOD_COLORS = {
  GET: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  POST: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  PUT: 'bg-amber-50 text-amber-800 ring-amber-200',
  PATCH: 'bg-sky-50 text-sky-700 ring-sky-200',
  DELETE: 'bg-rose-50 text-rose-700 ring-rose-200',
};

function formatUptime(seconds) {
  if (!seconds && seconds !== 0) return '—';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export default function SystemHealthView({ health, onRefresh, isRefreshing }) {
  const apiUp = Boolean(health?.reachable);
  const dbUp = Boolean(health?.database?.isConnected);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Express Server Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  apiUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                }`}
              >
                <Server className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Express Backend API</h3>
                <p className="font-mono text-xs text-slate-500">http://localhost:5000/api</p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                apiUp
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
              }`}
            >
              {apiUp ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              {apiUp ? 'Online' : 'Offline'}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
            <div>
              <dt className="text-slate-500">Environment</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                {health?.environment || 'unknown'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Uptime</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                {apiUp ? formatUptime(health?.uptimeSeconds) : '—'}
              </dd>
            </div>
          </dl>
        </div>

        {/* MongoDB Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  dbUp ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}
              >
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">MongoDB Database</h3>
                <p className="font-mono text-xs text-slate-500">
                  {health?.database?.host || 'Configured via MONGO_URI'}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                dbUp
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              }`}
            >
              {dbUp ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              {health?.database?.state || 'disconnected'}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
            <div>
              <dt className="text-slate-500">Database Name</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                {health?.database?.database || 'bugtrack'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Last Check</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                {health?.timestamp ? new Date(health.timestamp).toLocaleTimeString() : '—'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* REST API Reference Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-4.5 w-4.5 text-indigo-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">REST API Endpoints</h3>
              <p className="text-xs text-slate-500">
                Connected backend endpoints exposed by Express &amp; Mongoose
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Re-check Health
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {ENDPOINTS.map((ep) => (
            <div
              key={`${ep.method}-${ep.path}`}
              className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex w-16 justify-center rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ring-1 ring-inset ${
                    METHOD_COLORS[ep.method]
                  }`}
                >
                  {ep.method}
                </span>
                <code className="font-mono text-xs font-semibold text-slate-800">{ep.path}</code>
              </div>
              <p className="text-xs text-slate-500 sm:text-right">{ep.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
