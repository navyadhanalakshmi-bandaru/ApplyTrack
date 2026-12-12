export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

// yyyy-mm-dd for <input type="date">
export const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');
