const toneMap = {
  Registered: 'bg-blue-100 text-blue-700',
  'In Progress': 'bg-amber-100 text-amber-700',
  Resolved: 'bg-emerald-100 text-emerald-700',
  Escalated: 'bg-rose-100 text-rose-700',
};

const StatusBadge = ({ status }) => (
  <span className={`status-chip ${toneMap[status] || 'bg-slate-100 text-slate-700'}`}>{status}</span>
);

export default StatusBadge;

