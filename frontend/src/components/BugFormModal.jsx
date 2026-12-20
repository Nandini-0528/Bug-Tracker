import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Bug, Loader2, Save, X } from 'lucide-react';
import { MODULE_OPTIONS, PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants/bugOptions';
import { validateBugForm } from '../utils/validateBugForm';

const EMPTY_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'Open',
  module: 'Frontend',
  reporter: '',
};

export default function BugFormModal({ isOpen, initialBug, isSubmitting, onClose, onSubmit }) {
  const isEditing = Boolean(initialBug);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (initialBug) {
        setForm({
          title: initialBug.title || '',
          description: initialBug.description || '',
          priority: initialBug.priority || 'Medium',
          status: initialBug.status || 'Open',
          module: initialBug.module || 'Frontend',
          reporter: initialBug.reporter === 'Anonymous' ? '' : initialBug.reporter || '',
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
      setServerError('');

      // Focus title input smoothly after render
      const timer = setTimeout(() => {
        titleInputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, initialBug]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateBugForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setServerError('');

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        status: form.status,
        module: form.module,
        reporter: form.reporter.trim() || 'Anonymous',
      });
    } catch (err) {
      if (err?.errors && typeof err.errors === 'object') {
        setErrors(err.errors);
      }
      setServerError(err?.message || 'Could not save the bug. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bug-form-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px] animate-fade-in"
        onClick={() => !isSubmitting && onClose()}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
              <Bug className="h-5 w-5" />
            </div>
            <div>
              <h2 id="bug-form-modal-title" className="text-base font-bold text-slate-900">
                {isEditing ? `Edit Bug ${initialBug.bugKey || ''}` : 'Report a New Bug'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEditing
                  ? 'Update the bug details, priority, or resolution status.'
                  : 'Capture enough detail so your team can reproduce and fix it quickly.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Bug Title */}
          <div>
            <label htmlFor="bug-title" className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>
                Bug Title <span className="text-rose-500">*</span>
              </span>
              <span className="font-mono text-[11px] font-normal text-slate-400">
                {form.title.length}/120
              </span>
            </label>
            <input
              ref={titleInputRef}
              id="bug-title"
              type="text"
              maxLength={120}
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="e.g., Login button stays disabled after retrying password"
              className={`h-10 w-full rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/15'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="bug-description"
              className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700"
            >
              <span>
                Description <span className="text-rose-500">*</span>
              </span>
              <span className="font-mono text-[11px] font-normal text-slate-400">
                {form.description.length}/2000
              </span>
            </label>
            <textarea
              id="bug-description"
              rows={4}
              maxLength={2000}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Describe what happened, expected behavior, and steps to reproduce..."
              className={`w-full resize-y rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/15'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
            )}
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bug-priority" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Priority <span className="text-rose-500">*</span>
              </label>
              <select
                id="bug-priority"
                value={form.priority}
                onChange={(e) => handleChange('priority', e.target.value)}
                className={`h-10 w-full rounded-xl border px-3 text-sm font-medium text-slate-800 transition focus:outline-none focus:ring-2 ${
                  errors.priority
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/15'
                }`}
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              {errors.priority && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.priority}</p>
              )}
            </div>

            <div>
              <label htmlFor="bug-status" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Status <span className="text-rose-500">*</span>
              </label>
              <select
                id="bug-status"
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className={`h-10 w-full rounded-xl border px-3 text-sm font-medium text-slate-800 transition focus:outline-none focus:ring-2 ${
                  errors.status
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/15'
                }`}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.status}</p>
              )}
            </div>
          </div>

          {/* Module & Reporter (Optional enrichment) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bug-module" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Module / Component
              </label>
              <select
                id="bug-module"
                value={form.module}
                onChange={(e) => handleChange('module', e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              >
                {MODULE_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bug-reporter" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Reporter Name <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="bug-reporter"
                type="text"
                maxLength={60}
                value={form.reporter}
                onChange={(e) => handleChange('reporter', e.target.value)}
                placeholder="e.g., Dhiraj Kumar"
                className={`h-10 w-full rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                  errors.reporter
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/15'
                }`}
              />
              {errors.reporter && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.reporter}</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isEditing ? 'Saving...' : 'Submitting...'}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditing ? 'Save Changes' : 'Submit Bug Report'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
