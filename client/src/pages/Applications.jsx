import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import useDebounce from '../hooks/useDebounce';
import { deleteApplication, getApplications } from '../services/applicationService';
import { getErrorMessage } from '../services/api';
import { STATUSES } from '../utils/constants';
import { formatDate } from '../utils/format';

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('newest');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounce(search);

  // Filtering, searching and sorting are done by the backend; we just send the query params.
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setApps(await getApplications({ search: debouncedSearch, status, sort }));
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setLoading(false); }
  }, [debouncedSearch, status, sort]);

  useEffect(() => { load(); }, [load]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteApplication(toDelete._id);
      toast.success('Application deleted');
      setToDelete(null);
      load();
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setDeleting(false); }
  };

  const filtering = debouncedSearch || status !== 'All';

  return (
    <>
      <div className="page-head">
        <div><h1>Applications</h1><p className="muted">{apps.length} {apps.length === 1 ? 'application' : 'applications'}{filtering ? ' match your filters' : ''}</p></div>
        <Link to="/applications/new" className="btn btn-primary"><Plus size={18} /> Add application</Link>
      </div>

      <div className="card toolbar">
        <div className="search">
          <Search size={18} />
          <input placeholder="Search company, role or location" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search applications" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="All">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by date">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {loading ? <Loader label="Loading applications" /> : apps.length === 0 ? (
        filtering
          ? <EmptyState title="No matches" message="Try a different search or clear the status filter." />
          : <EmptyState title="No applications yet" message="Add your first application to start tracking." actionLabel="Add application" actionTo="/applications/new" />
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Company</th><th>Role</th><th>Location</th><th>Applied on</th><th>Status</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a._id}>
                  <td><Link to={`/applications/${a._id}`} className="strong-link">{a.companyName}</Link></td>
                  <td>{a.jobRole}</td>
                  <td>{a.location || '—'}</td>
                  <td>{formatDate(a.applicationDate)}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td className="row-actions">
                    <Link to={`/applications/${a._id}/edit`} className="icon-btn" aria-label={`Edit ${a.companyName}`}><Pencil size={16} /></Link>
                    <button className="icon-btn danger" onClick={() => setToDelete(a)} aria-label={`Delete ${a.companyName}`}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog open={!!toDelete} busy={deleting} title="Delete this application?"
        message={toDelete ? `${toDelete.jobRole} at ${toDelete.companyName} will be removed permanently.` : ''}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
