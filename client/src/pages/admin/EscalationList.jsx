import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatDateTime, formatLabel } from '../../utils/formatters';

const EscalationList = () => {
  const [escalations, setEscalations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadEscalations = async () => {
      try {
        const response = await api.get('/dashboard/escalations');
        if (!cancelled) {
          setEscalations(response.data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || 'Unable to load escalations.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadEscalations();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      <section className="panel p-8 md:p-10">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Escalation Register</p>
        <h1 className="mt-4 page-title">Review every complaint that crossed its normal handling path.</h1>
      </section>

      {loading ? <div className="panel p-10 text-center text-slate-600">Loading escalations...</div> : null}
      {error ? <div className="panel p-10 text-center text-rose-700">{error}</div> : null}

      {!loading && !error && escalations.length ? (
        <div className="grid gap-5">
          {escalations.map((escalation) => (
            <article className="panel p-6" key={escalation._id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-xl font-semibold text-slate-900">{escalation.complaintId?.title}</p>
                  <p className="mt-2 text-sm text-slate-600">
                    {formatLabel(escalation.complaintId?.issueType)} • {escalation.complaintId?.status}
                  </p>
                </div>
                <div className="rounded-full bg-rose-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
                  Escalated
                </div>
              </div>
              <p className="mt-5 text-sm leading-7 text-slate-700">{escalation.reason}</p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
                <span>Escalated to: {escalation.escalatedTo?.name || 'Unassigned admin'}</span>
                <span>{formatDateTime(escalation.escalatedAt)}</span>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {!loading && !error && !escalations.length ? (
        <div className="panel p-10 text-center text-slate-600">No escalations have been recorded yet.</div>
      ) : null}
    </div>
  );
};

export default EscalationList;

