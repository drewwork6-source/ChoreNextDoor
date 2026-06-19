export const SECTORS = [
  { id: 's4', name: 'Sector 4 — Pelican Bay', zips: ['34108', '34109'] },
  { id: 's7', name: 'Sector 7 — Maple Grove', zips: ['34110', '34112'] },
];

export const CATEGORIES = [
  { id: 'lawn',     label: 'Lawn Care',        icon: '🌱' },
  { id: 'pool',     label: 'Pool',             icon: '🏊' },
  { id: 'cleaning', label: 'Cleaning',         icon: '🧹' },
  { id: 'moving',   label: 'Moving Help',      icon: '📦' },
  { id: 'pet',      label: 'Pet Care',         icon: '🐾' },
  { id: 'labor',    label: 'General Labor',    icon: '💪' },
  { id: 'errands',  label: 'Shopping/Errands', icon: '🛒' },
  { id: 'repair',   label: 'Home Repair',      icon: '🔧' },
  { id: 'other',    label: 'Other',            icon: '✨' },
];

export const catOf = (id) =>
  CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];

export const DURATIONS = ['30 min', '1 hr', '2 hrs', 'Half Day', 'Full Day'];

export const PAYMENT_METHODS = [
  { id: 'cash',  label: 'Cash',  icon: '💵' },
  { id: 'venmo', label: 'Venmo', icon: '🅥' },
  { id: 'zelle', label: 'Zelle', icon: '⚡' },
];

export const payMethod = (id) =>
  PAYMENT_METHODS.find((p) => p.id === id) || { id, label: id, icon: '💲' };

export const DURATION_RANK = { '30 min': 1, '1 hr': 2, '2 hrs': 3, 'Half Day': 4, 'Full Day': 5 };

export const SORTS = [
  { value: 'newest',   label: 'Newest' },
  { value: 'pay',      label: 'Highest Pay' },
  { value: 'distance', label: 'Nearest' },
  { value: 'quick',    label: 'Quickest' },
];

export const REVIEW_TAGS = [
  'Punctual', 'Great communicator', 'Left yard clean',
  'Hard worker', 'Trustworthy', 'Friendly',
  'Went above & beyond', 'Clear instructions',
];

export const AVATARS = ['🙂','😀','🧑','👩','👨','🧔','👧','👩‍🦱','👨‍🦰','👩‍🦳','🧓','🐝'];

export const sectorName = (id) =>
  (SECTORS.find((s) => s.id === id) || {}).name || 'Unknown Sector';
