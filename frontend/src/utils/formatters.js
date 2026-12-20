/**
 * Formats an ISO timestamp into a concise relative string (e.g., "5m ago", "2d ago").
 */
export function formatRelativeTime(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 45) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Formats an ISO timestamp into a full readable date and time string.
 */
export function formatDateTime(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Returns up to two uppercase initials for reporter avatars.
 */
export function getInitials(name) {
  if (!name || typeof name !== 'string') return 'AN';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Safely escapes a single CSV field according to RFC 4180.
 */
function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Triggers a browser download of the currently displayed bugs as a CSV file.
 */
export function exportBugsToCsv(bugs, filename = 'bugtrack-export.csv') {
  const headers = [
    'Bug ID',
    'Title',
    'Description',
    'Priority',
    'Status',
    'Module',
    'Reporter',
    'Created At',
    'Updated At',
    'Resolved At',
  ];

  const rows = bugs.map((bug) => [
    bug.bugKey || bug._id,
    bug.title,
    bug.description,
    bug.priority,
    bug.status,
    bug.module || 'Other',
    bug.reporter || 'Anonymous',
    formatDateTime(bug.createdAt),
    formatDateTime(bug.updatedAt),
    bug.resolvedAt ? formatDateTime(bug.resolvedAt) : '',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
