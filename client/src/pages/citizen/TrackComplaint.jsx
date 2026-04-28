import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import api, { getAssetUrl } from '../../services/api';
import { formatDate, formatDateTime, formatLabel } from '../../utils/formatters';

const TrackComplaint = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadComplaint = async () => {
      try {
        const response = await api.get(`/complaints/${id}`);
        if (!cancelled) {
          setComplaint(response.data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || 'Unable to load complaint details.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadComplaint();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <div className="panel p-10 text-center text-slate-600">Loading complaint details...</div>;
  }

  if (error) {
    return <div className="panel p-10 text-center text-rose-700">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Complaint Tracking</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">{complaint.title}</h1>
        </div>
        <Link className="button-secondary" to="/citizen">
          Back to dashboard
        </Link>
      </div>

      <section className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
        <div className="panel p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={complaint.status} />
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {formatLabel(complaint.issueType)}
            </span>
          </div>
          <p className="mt-5 text-sm leading-7 text-slate-700">{complaint.description}</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Location</p>
              <p className="mt-3 text-sm font-semibold text-slate-900">{complaint.location}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Department</p>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {complaint.departmentId?.departmentName || 'Unassigned'}
              </p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Created</p>
              <p className="mt-3 text-sm font-semibold text-slate-900">{formatDateTime(complaint.createdAt)}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">SLA deadline</p>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {complaint.sla?.deadline ? formatDateTime(complaint.sla.deadline) : 'Pending'}
              </p>
            </div>
          </div>

          {complaint.imageUrl ? (
            <div className="mt-6">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Evidence image</p>
              <img
                alt={complaint.title}
                className="mt-4 w-full rounded-[28px] object-cover shadow-lg shadow-slate-900/10"
                src={getAssetUrl(complaint.imageUrl)}
              />
            </div>
          ) : null}
        </div>

        <div className="space-y-6">
          <section className="panel p-6">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Status Timeline</p>
            <div className="mt-6 space-y-5">
              {complaint.statusHistory?.map((entry, index) => (
                <div className="flex gap-4" key={`${entry.status}-${entry.changedAt}-${index}`}>
                  <div className="flex flex-col items-center">
                    <div className="h-3 w-3 rounded-full bg-slate-900" />
                    {index < complaint.statusHistory.length - 1 ? <div className="mt-2 h-full w-px bg-slate-300" /> : null}
                  </div>
                  <div className="pb-5">
                    <p className="text-sm font-semibold text-slate-900">{entry.status}</p>
                    <p className="mt-2 text-sm text-slate-600">{entry.note || 'Status updated.'}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                      {formatDateTime(entry.changedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel p-6">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Escalation</p>
            {complaint.escalation ? (
              <div className="mt-5 rounded-[24px] bg-rose-50 p-5">
                <p className="text-sm font-semibold text-rose-700">Escalated on {formatDate(complaint.escalation.escalatedAt)}</p>
                <p className="mt-3 text-sm leading-6 text-slate-700">{complaint.escalation.reason}</p>
              </div>
            ) : (
              <div className="mt-5 rounded-[24px] bg-emerald-50 p-5 text-sm text-emerald-700">
                No escalation record yet. The complaint is still within its active workflow.
              </div>
            )}
          </section>
        </div>
      </section>
    </div>
  );
};

export default TrackComplaint;

