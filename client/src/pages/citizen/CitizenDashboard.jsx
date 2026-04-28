import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ComplaintCard from '../../components/ComplaintCard';
import StatCard from '../../components/StatCard';
import api from '../../services/api';
import { summarizeComplaints } from '../../utils/formatters';

const CitizenDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadComplaints = async () => {
      try {
        const response = await api.get('/complaints');
        if (!cancelled) {
          setComplaints(response.data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || 'Unable to load your complaints.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadComplaints();

    return () => {
      cancelled = true;
    };
  }, []);

  const summary = summarizeComplaints(complaints);

  return (
    <div className="space-y-8">
      <section className="panel p-8 md:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Citizen Dashboard</p>
            <h1 className="mt-4 page-title">Track what you reported and what the municipality did next.</h1>
            <p className="mt-4 page-copy">
              Every complaint shows its current status, SLA deadline, and escalation trail so you do not have
              to guess what is happening.
            </p>
          </div>
          <Link className="button-primary" to="/citizen/submit">
            Submit new complaint
          </Link>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard accent="from-slate-900 to-slate-700" label="Total Complaints" value={summary.total} />
        <StatCard accent="from-blue-600 to-sky-400" label="Registered" value={summary.byStatus.Registered} />
        <StatCard accent="from-amber-500 to-orange-400" label="In Progress" value={summary.byStatus['In Progress']} />
        <StatCard accent="from-emerald-600 to-emerald-400" label="Resolved" value={summary.byStatus.Resolved} />
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Your Complaint Feed</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Submitted complaints</h2>
          </div>
        </div>

        {loading ? <div className="panel p-10 text-center text-slate-600">Loading complaints...</div> : null}
        {error ? <div className="panel p-10 text-center text-rose-700">{error}</div> : null}

        {!loading && !error && complaints.length ? (
          <div className="space-y-5">
            {complaints.map((complaint) => (
              <ComplaintCard
                actionLabel="Track complaint"
                actionTo={`/citizen/complaints/${complaint._id}`}
                complaint={complaint}
                key={complaint._id}
              />
            ))}
          </div>
        ) : null}

        {!loading && !error && !complaints.length ? (
          <div className="panel p-10 text-center">
            <p className="text-lg font-semibold text-slate-900">No complaints yet</p>
            <p className="mt-3 text-sm text-slate-600">
              File your first municipal issue and it will appear here with SLA tracking.
            </p>
          </div>
        ) : null}
      </section>
    </div>
  );
};

export default CitizenDashboard;

