import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title, message, actionLabel, actionTo }) {
  return (
    <div className="empty">
      <Inbox size={36} />
      <h3>{title}</h3>
      <p>{message}</p>
      {actionLabel && <Link className="btn btn-primary" to={actionTo}>{actionLabel}</Link>}
    </div>
  );
}
