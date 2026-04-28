import { useEffect, useState } from 'react';
import ComplaintCard from '../../components/ComplaintCard';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { summarizeComplaints } from '../../utils/formatters';

const OfficerDashboard = () => {
  const { user } = useAuth();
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
          setError(requestError.response?.data?.message || 'Unable to load assigned complaints.');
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
        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Officer Dashboard</p>
        <h1 className="mt-4 page-title">Work the queue for your assigned department.</h1>
        <p className="mt-4 page-copy">
          Department: <span className="font-semibold text-slate-900">{user.department?.departmentName || 'Not assigned'}</span>
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard accent="from-slate-900 to-slate-700" label="Assigned Complaints" value={summary.total} />
        <StatCard accent="from-blue-600 to-sky-400" label="Registered" value={summary.byStatus.Registered} />
        <StatCard accent="from-amber-500 to-orange-400" label="In Progress" value={summary.byStatus['In Progress']} />
        <StatCard accent="from-rose-600 to-rose-400" label="Escalated" value={summary.byStatus.Escalated} />
      </section>

      {loading ? <div className="panel p-10 text-center text-slate-600">Loading assigned complaints...</div> : null}
      {error ? <div className="panel p-10 text-center text-rose-700">{error}</div> : null}

      {!loading && !error && complaints.length ? (
        <div className="space-y-5">
          {complaints.map((complaint) => (
            <ComplaintCard
              actionLabel="Update status"
              actionTo={`/officer/complaints/${complaint._id}/status`}
              complaint={complaint}
              key={complaint._id}
              showReporter
            />
          ))}
        </div>
      ) : null}

      {!loading && !error && !complaints.length ? (
        <div className="panel p-10 text-center text-slate-600">No complaints are assigned to your department yet.</div>
      ) : null}
    </div>
  );
};

export default OfficerDashboard;

