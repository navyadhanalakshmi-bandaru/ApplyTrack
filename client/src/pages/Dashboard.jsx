import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Send, MessagesSquare, Trophy, XCircle, Plus } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { getDashboardStats } from '../services/applicationService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { STATUS_COLORS } from '../utils/constants';
import { formatDate } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStats().then(setStats).catch((err) => toast.error(getErrorMessage(err)));
  }, []);

  if (!stats) return <Loader label="Loading dashboard" />;

  const pieData = Object.entries(stats.byStatus).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }));
  const responseRate = stats.total ? Math.round(((stats.interview + stats.selected) / stats.total) * 100) : 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hello, {user?.name?.split(' ')[0]}</h1>
          <p className="muted">Here is how your job search is going.</p>
        </div>
        <Link to="/applications/new" className="btn btn-primary"><Plus size={18} /> Add application</Link>
      </div>

      <div className="stat-grid">
        <StatCard label="Total applications" value={stats.total} icon={Briefcase} tone="total" />
        <StatCard label="Applied" value={stats.applied} icon={Send} tone="applied" />
        <StatCard label="Interview" value={stats.interview} icon={MessagesSquare} tone="interview" />
        <StatCard label="Selected" value={stats.selected} icon={Trophy} tone="selected" />
        <StatCard label="Rejected" value={stats.rejected} icon={XCircle} tone="rejected" />
      </div>

      {stats.total === 0 ? (
        <EmptyState title="No applications yet" message="Add the first job you applied to and your statistics will appear here."
          actionLabel="Add application" actionTo="/applications/new" />
      ) : (
        <>
          <div className="chart-grid">
            <section className="card">
              <h2>By status</h2>
              <p className="muted small">{responseRate}% of applications reached an interview or offer</p>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>
                      {pieData.map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="legend">
                {pieData.map((d) => <li key={d.name}><i style={{ background: STATUS_COLORS[d.name] }} />{d.name} <b>{d.value}</b></li>)}
              </ul>
            </section>
            <section className="card">
              <h2>Applications per month</h2>
              <p className="muted small">Last six months, by application date</p>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={stats.monthly}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7F2" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={30} />
                    <Tooltip cursor={{ fill: 'rgba(59,91,219,.08)' }} />
                    <Bar dataKey="count" name="Applications" fill="#5C6FE0" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <section className="card">
            <div className="section-head">
              <h2>Recent applications</h2>
              <Link to="/applications">View all</Link>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Company</th><th>Role</th><th>Applied on</th><th>Status</th></tr></thead>
                <tbody>
                  {stats.recent.map((a) => (
                    <tr key={a._id}>
                      <td><Link to={`/applications/${a._id}`} className="strong-link">{a.companyName}</Link></td>
                      <td>{a.jobRole}</td>
                      <td>{formatDate(a.applicationDate)}</td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}
