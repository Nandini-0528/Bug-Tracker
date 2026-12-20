import { AlertTriangle, RefreshCw, ServerOff } from 'lucide-react';

export default function ConnectionBanner({ error, health, onRetry }) {
  if (!error && health?.reachable && health?.database?.isConnected) {
    return null;
  }

  const isBackendDown = health && !health.reachable;

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-amber-950 shadow-xs sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          {isBackendDown ? (
            <ServerOff className="h-4.5 w-4.5" />
          ) : (
            <AlertTriangle className="h-4.5 w-4.5" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-amber-950">
            {isBackendDown
              ? 'Backend server is not reachable'
              : 'MongoDB database connection required'}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
            {error ||
              (isBackendDown
                ? 'Start the Express API server from the backend folder using "npm run dev" on port 5000.'
                : 'Make sure MongoDB is running locally or configure MONGO_URI inside backend/.env with your MongoDB Atlas URI.')}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100/70"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Retry Connection
      </button>
    </div>
  );
}
