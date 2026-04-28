import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '../../components/StatCard';
import api from '../../services/api';

const pieColors = ['#0f172a', '#d97706', '#059669', '#e11d48'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        if (!cancelled) {
          setStats(response.data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || 'Unable to load admin analytics.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div className="panel p-10 text-center text-slate-600">Loading admin analytics...</div>;
  }

  if (error) {
    return <div className="panel p-10 text-center text-rose-700">{error}</div>;
  }

  return (
    <div className="space-y-8">
      <section className="panel p-8 md:p-10">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Admin Overview</p>
        <h1 className="mt-4 page-title">Monitor complaint load, department performance, and escalation risk.</h1>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard accent="from-slate-900 to-slate-700" label="Total Complaints" value={stats.totals.totalComplaints} />
        <StatCard accent="from-emerald-600 to-emerald-400" label="Resolved" value={stats.totals.resolvedComplaints} />
        <StatCard accent="from-rose-600 to-rose-400" label="Escalated" value={stats.totals.escalatedComplaints} />
        <StatCard accent="from-cyan-700 to-cyan-500" label="Departments" value={stats.totals.totalDepartments} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
        <div className="panel p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Department Load</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">Complaints by department</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={stats.byDepartment}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe4ec" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#1f3c88" radius={[14, 14, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Status Distribution</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">System-wide complaint mix</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer height="100%" width="100%">
              <PieChart>
                <Pie data={stats.byStatus} dataKey="value" innerRadius={65} outerRadius={110} paddingAngle={4}>
                  {stats.byStatus.map((entry, index) => (
                    <Cell fill={pieColors[index % pieColors.length]} key={entry.name} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="panel p-6">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Recent Complaints</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Newest items entering the system</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {stats.recentComplaints.map((complaint) => (
            <div className="rounded-[24px] border border-slate-200 bg-white/80 p-5" key={complaint._id}>
              <p className="text-lg font-semibold text-slate-900">{complaint.title}</p>
              <p className="mt-2 text-sm text-slate-600">
                {complaint.departmentId?.departmentName || 'Unassigned'} • {complaint.status}
              </p>
              <p className="mt-3 text-sm text-slate-500">{complaint.userId?.name}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;

