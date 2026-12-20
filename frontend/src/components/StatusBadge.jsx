import {
  AlertOctagon,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  CircleDot,
  Clock3,
} from 'lucide-react';
import { MODULE_COLORS, PRIORITY_STYLES, STATUS_STYLES } from '../constants/bugOptions';

export function StatusBadge({ status, size = 'sm' }) {
  const styles = STATUS_STYLES[status] || STATUS_STYLES.Open;
  const padding = size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2.5 py-0.5 text-xs';

  const Icon =
    status === 'Resolved' ? CheckCircle2 : status === 'In Progress' ? Clock3 : CircleDot;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ${padding} ${styles.badge}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority, size = 'sm' }) {
  const styles = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  const padding = size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-xs';

  let Icon = ArrowRight;
  if (priority === 'Critical') Icon = AlertOctagon;
  else if (priority === 'High') Icon = ArrowUp;
  else if (priority === 'Low') Icon = ArrowDown;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-semibold whitespace-nowrap ${padding} ${styles.badge}`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2.5} />
      {priority}
    </span>
  );
}

export function ModuleTag({ module }) {
  const label = module || 'Other';
  const colorClass = MODULE_COLORS[label] || MODULE_COLORS.Other;

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${colorClass}`}
    >
      {label}
    </span>
  );
}
