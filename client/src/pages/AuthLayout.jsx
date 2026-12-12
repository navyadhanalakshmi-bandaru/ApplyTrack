import Logo from '../components/Logo';

// Shared frame for Login and Register.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <div className="auth-side">
        <Logo light />
        <p>Track applications, interview rounds and outcomes in one place.</p>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="auth-foot">{footer}</p>
        </div>
      </div>
    </div>
  );
}
