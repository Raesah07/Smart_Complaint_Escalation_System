import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDate, formatLabel } from '../utils/formatters';

const ComplaintCard = ({ complaint, actionLabel = 'View details', actionTo, showReporter = false }) => {
  return (
    <article className="panel p-6 transition hover:-translate-y-0.5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-semibold text-slate-900">{complaint.title}</h3>
            <StatusBadge status={complaint.status} />
          </div>
          <p className="text-sm leading-6 text-slate-600">{complaint.description}</p>
        </div>
        {actionTo ? (
          <Link className="button-secondary shrink-0" to={actionTo}>
            {actionLabel}
          </Link>
        ) : null}
      </div>

      <div className="mt-5 grid gap-3 text-sm text-slate-600 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <p className="font-semibold text-slate-800">Issue</p>
          <p>{formatLabel(complaint.issueType)}</p>
        </div>
        <div>
          <p className="font-semibold text-slate-800">Location</p>
          <p>{complaint.location}</p>
        </div>
        <div>
          <p className="font-semibold text-slate-800">Created</p>
          <p>{formatDate(complaint.createdAt)}</p>
        </div>
        <div>
          <p className="font-semibold text-slate-800">SLA deadline</p>
          <p>{complaint.sla?.deadline ? formatDate(complaint.sla.deadline) : 'Pending'}</p>
        </div>
      </div>

      {showReporter && complaint.userId ? (
        <div className="mt-4 text-sm text-slate-500">
          Reporter: <span className="font-semibold text-slate-700">{complaint.userId.name}</span>
        </div>
      ) : null}
    </article>
  );
};

export default ComplaintCard;

