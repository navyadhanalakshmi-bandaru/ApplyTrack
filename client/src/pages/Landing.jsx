import { Link } from 'react-router-dom';
import { BarChart3, CalendarClock, Search, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: Search, title: 'Find any application fast', text: 'Search by company, role or city, filter by status and sort by date.' },
  { icon: CalendarClock, title: 'Log every interview round', text: 'Keep notes for each round so you walk into the next one prepared.' },
  { icon: BarChart3, title: 'See where you stand', text: 'Your dashboard shows how many applications reached each stage, month by month.' },
  { icon: ShieldCheck, title: 'Private to you', text: 'Your account is protected with hashed passwords and token-based sign-in.' },
];

const preview = [
  { c: 'Frigga Cloud Labs', r: 'Software Developer Intern', s: 'Interview' },
  { c: 'Northwind Systems', r: 'Frontend Developer', s: 'Applied' },
  { c: 'Lumen Analytics', r: 'Data Analyst Intern', s: 'Selected' },
  { c: 'Orbit Retail', r: 'Junior Backend Engineer', s: 'Rejected' },
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo />
        <nav>
          {user ? <Link className="btn btn-primary" to="/dashboard">Open dashboard</Link> : (
            <>
              <Link className="btn btn-ghost" to="/login">Log in</Link>
              <Link className="btn btn-primary" to="/register">Create account</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>Every job application, one clear pipeline.</h1>
          <p>ApplyTrack replaces scattered spreadsheets and bookmarks. Record each application, move it from applied to interview to offer, and keep your interview notes next to it.</p>
          <div className="hero-cta">
            <Link className="btn btn-primary btn-lg" to={user ? '/dashboard' : '/register'}>Start tracking for free</Link>
            {!user && <Link className="btn btn-ghost btn-lg" to="/login">I already have an account</Link>}
          </div>
        </div>
        <div className="hero-preview card" aria-hidden="true">
          <div className="pipeline">
            {[['Applied', 12], ['Interview', 5], ['Selected', 2], ['Rejected', 4]].map(([s, n]) => (
              <div key={s} className={`pipe pipe-${s.toLowerCase()}`} style={{ flexGrow: n }}><span>{n}</span>{s}</div>
            ))}
          </div>
          <ul className="preview-list">
            {preview.map((p) => (
              <li key={p.c}><div><strong>{p.c}</strong><span>{p.r}</span></div><StatusBadge status={p.s} /></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="features">
        <h2>Built for the way job hunts actually go</h2>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, text }) => (
            <article key={title} className="feature">
              <Icon size={22} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="landing-foot">ApplyTrack · Built with MongoDB, Express, React and Node.js</footer>
    </div>
  );
}
