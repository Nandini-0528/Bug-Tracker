import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-[80] flex flex-col gap-2.5 sm:bottom-6 sm:left-6 sm:right-auto sm:w-full sm:max-w-sm lg:left-[284px]"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';

        const Icon = isError ? AlertCircle : isInfo ? Info : CheckCircle2;
        const containerClass = isError
          ? 'border-rose-200 bg-white text-rose-900'
          : isInfo
            ? 'border-indigo-200 bg-white text-slate-900'
            : 'border-emerald-200 bg-white text-slate-900';

        const iconClass = isError
          ? 'text-rose-500'
          : isInfo
            ? 'text-indigo-500'
            : 'text-emerald-500';

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-in flex items-start gap-3 rounded-xl border p-3.5 shadow-lg shadow-slate-900/10 ${containerClass}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} strokeWidth={2.1} />
            <div className="min-w-0 flex-1">
              {toast.title && <p className="text-xs font-bold text-slate-900">{toast.title}</p>}
              <p className="text-xs leading-relaxed text-slate-600">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
