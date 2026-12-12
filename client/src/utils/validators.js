export const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);
export const isUrl = (v) => { try { const u = new URL(v); return ['http:', 'https:'].includes(u.protocol); } catch { return false; } };

export function validateRegister({ name, email, password, confirmPassword }) {
  const e = {};
  if (!name.trim()) e.name = 'Enter your full name';
  if (!isEmail(email)) e.email = 'Enter a valid email address';
  if (password.length < 6) e.password = 'Use at least 6 characters';
  if (confirmPassword !== password) e.confirmPassword = 'Passwords do not match';
  return e;
}

export function validateLogin({ email, password }) {
  const e = {};
  if (!isEmail(email)) e.email = 'Enter a valid email address';
  if (!password) e.password = 'Enter your password';
  return e;
}

export function validateApplication(f) {
  const e = {};
  if (!f.companyName.trim()) e.companyName = 'Company name is required';
  if (!f.jobRole.trim()) e.jobRole = 'Job role is required';
  if (f.jobUrl && !isUrl(f.jobUrl)) e.jobUrl = 'Enter a full URL starting with https://';
  return e;
}
