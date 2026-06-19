export const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);

export function timeAgo(ts) {
  const d = Date.now() - ts;
  const m = 60e3, h = 60 * m, day = 24 * h;
  if (d < m) return 'just now';
  if (d < h) return Math.floor(d / m) + ' min ago';
  if (d < day) return Math.floor(d / h) + 'h ago';
  return Math.floor(d / day) + 'd ago';
}

export function whenLabel(ts) {
  const diff = ts - Date.now();
  const abs = Math.abs(diff);
  const h = 36e5, day = 24 * h;
  const d = new Date(ts);
  const t = d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  if (diff < 0) return 'was ' + t;
  if (diff < day) return 'in ' + (diff < h ? Math.max(1, Math.round(diff / 60e3)) + ' min' : Math.round(diff / h) + 'h') + ' · ' + t;
  return t;
}

export function distanceMiles(a, b) {
  let h = 0;
  const s = (a || '') + '|' + (b || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
  return 0.1 + (h % 28) / 10;
}

export const mockDistance = (a, b) => distanceMiles(a, b).toFixed(1) + ' mi away';

export const money = (n) => '$' + Number(n).toFixed(0);

// Returns a formatted date string for display
export const formatDate = (ts) => {
  const d = new Date(ts);
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
};

export const formatTime = (ts) => {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};
