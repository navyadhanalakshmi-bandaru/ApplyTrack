import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MapPin, Pencil, Plus, Trash2, Wallet, Calendar, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import ConfirmDialog from '../components/ConfirmDialog';
import { deleteApplication, getApplication, updateApplication } from '../services/applicationService';
import { getErrorMessage } from '../services/api';
import { STATUSES } from '../utils/constants';
import { formatDate } from '../utils/format';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [round, setRound] = useState({ round: '', date: '', notes: '' });

  useEffect(() => {
    getApplication(id).then(setApp).catch((err) => { toast.error(getErrorMessage(err)); navigate('/applications'); });
  }, [id, navigate]);

  // Quick status change straight from the details page.
  const changeStatus = async (e) => {
    try {
      setApp(await updateApplication(id, { status: e.target.value }));
      toast.success('Status updated');
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const saveInterviews = async (interviews, message) => {
    try {
      setApp(await updateApplication(id, { interviews }));
      toast.success(message);
      return true;
    } catch (err) { toast.error(getErrorMessage(err)); return false; }
  };

  const addRound = async (e) => {
    e.preventDefault();
    if (!round.round.trim()) return toast.error('Give the interview round a name');
    const clean = { round: round.round, notes: round.notes, ...(round.date && { date: round.date }) };
    if (await saveInterviews([...app.interviews, clean], 'Interview round added')) setRound({ round: '', date: '', notes: '' });
  };

  const removeRound = (rid) => saveInterviews(app.interviews.filter((i) => i._id !== rid), 'Interview round removed');

  const remove = async () => {
    setDeleting(true);
    try { await deleteApplication(id); toast.success('Application deleted'); navigate('/applications'); }
    catch (err) { toast.error(getErrorMessage(err)); setDeleting(false); }
  };

  if (!app) return <Loader />;

  return (
    <>
      <Link to="/applications" className="back"><ArrowLeft size={16} /> All applications</Link>
      <div className="page-head">
        <div>
          <h1>{app.jobRole}</h1>
          <p className="muted">{app.companyName}</p>
        </div>
        <div className="head-actions">
          <Link to={`/applications/${id}/edit`} className="btn btn-ghost"><Pencil size={16} /> Edit</Link>
          <button className="btn btn-danger-ghost" onClick={() => setConfirm(true)}><Trash2 size={16} /> Delete</button>
        </div>
      </div>

      <div className="details-grid">
        <div className="stack-lg">
          <section className="card">
            <h2>Overview</h2>
            <dl className="facts">
              <div><dt><Briefcase size={15} /> Job type</dt><dd>{app.jobType}</dd></div>
              <div><dt><MapPin size={15} /> Location</dt><dd>{app.location || '—'}</dd></div>
              <div><dt><Wallet size={15} /> Salary</dt><dd>{app.salary || '—'}</dd></div>
              <div><dt><Calendar size={15} /> Applied on</dt><dd>{formatDate(app.applicationDate)}</dd></div>
            </dl>
            {app.jobUrl && <a href={app.jobUrl} target="_blank" rel="noreferrer noopener" className="ext-link"><ExternalLink size={15} /> View job posting</a>}
            <h3>Job description</h3>
            <p className="prose">{app.jobDescription || 'No description added.'}</p>
            <h3>Notes</h3>
            <p className="prose">{app.notes || 'No notes added.'}</p>
          </section>

          <section className="card">
            <h2>Interview rounds</h2>
            {app.interviews.length === 0 && <p className="muted">No rounds logged yet. Add one below after each interview.</p>}
            <ul className="rounds">
              {app.interviews.map((i) => (
                <li key={i._id}>
                  <div className="round-head">
                    <strong>{i.round}</strong>
                    <span className="muted small">{i.date ? formatDate(i.date) : 'No date'}</span>
                    <button className="icon-btn danger" onClick={() => removeRound(i._id)} aria-label={`Remove ${i.round}`}><Trash2 size={15} /></button>
                  </div>
                  {i.notes && <p className="prose">{i.notes}</p>}
                </li>
              ))}
            </ul>
            <form onSubmit={addRound} className="round-form">
              <input placeholder="Round name, e.g. Technical round 1" value={round.round} onChange={(e) => setRound({ ...round, round: e.target.value })} />
              <input type="date" value={round.date} onChange={(e) => setRound({ ...round, date: e.target.value })} />
              <textarea rows={2} placeholder="What was asked? How did it go?" value={round.notes} onChange={(e) => setRound({ ...round, notes: e.target.value })} />
              <button className="btn btn-primary"><Plus size={16} /> Add round</button>
            </form>
          </section>
        </div>

        <aside className="card status-card">
          <h2>Status</h2>
          <StatusBadge status={app.status} />
          <label className="field">
            <span className="field-label">Update status</span>
            <select value={app.status} onChange={changeStatus}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <p className="muted small">Added {formatDate(app.createdAt)}<br />Last updated {formatDate(app.updatedAt)}</p>
        </aside>
      </div>

      <ConfirmDialog open={confirm} busy={deleting} title="Delete this application?"
        message={`${app.jobRole} at ${app.companyName} will be removed permanently.`} onConfirm={remove} onCancel={() => setConfirm(false)} />
    </>
  );
}
