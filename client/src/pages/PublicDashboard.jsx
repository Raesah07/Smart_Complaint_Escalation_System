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
import StatCard from '../components/StatCard';
import api from '../services/api';
import { formatDateTime, formatLabel } from '../utils/formatters';

const pieColors = ['#1f3c88', '#d97706', '#059669', '#e11d48'];

const PublicDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const response = await api.get('/dashboard/public');
        if (!cancelled) {
          setDashboard(response.data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || 'Unable to load public complaint metrics.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div className="panel p-10 text-center text-slate-600">Loading public dashboard...</div>;
  }

  if (error) {
    return <div className="panel p-10 text-center text-rose-700">{error}</div>;
  }

  return (
    <div className="space-y-8">
      <section className="panel overflow-hidden p-8 md:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Public Transparency Dashboard</p>
            <h1 className="mt-4 page-title">Municipal complaint performance, visible to everyone.</h1>
            <p className="mt-4 page-copy">
              Track complaint volume, resolution rate, and escalation pressure without logging in. Sensitive
              citizen data stays protected, but service performance remains visible.
            </p>
          </div>
          <div className="rounded-[30px] bg-slate-900 p-8 text-white shadow-2xl shadow-slate-900/20">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Resolution rate</p>
            <p className="mt-4 text-6xl font-semibold">{dashboard.totals.resolutionRate}%</p>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Based on all complaints currently recorded in the system.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard accent="from-slate-900 to-slate-700" label="Total Complaints" value={dashboard.totals.totalComplaints} />
        <StatCard accent="from-emerald-600 to-emerald-400" label="Resolved" value={dashboard.totals.resolvedComplaints} />
        <StatCard accent="from-rose-600 to-rose-400" label="Escalated" value={dashboard.totals.escalatedComplaints} />
        <StatCard accent="from-amber-500 to-orange-400" label="Resolution Rate" value={`${dashboard.totals.resolutionRate}%`} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
        <div className="panel p-6">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Issue Mix</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Complaints by issue type</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={dashboard.byIssueType}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe4ec" />
                <XAxis dataKey="name" tickFormatter={formatLabel} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#3d8490" radius={[14, 14, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-6">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Status Overview</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Current complaint status split</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <PieChart>
                <Pie data={dashboard.byStatus} dataKey="value" innerRadius={65} outerRadius={110} paddingAngle={4}>
                  {dashboard.byStatus.map((entry, index) => (
                    <Cell fill={pieColors[index % pieColors.length]} key={entry.name} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {dashboard.byStatus.map((item, index) => (
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3" key={item.name}>
                <span
                  className="inline-flex h-3 w-3 rounded-full"
                  style={{ backgroundColor: pieColors[index % pieColors.length] }}
                />
                <span className="text-sm font-medium text-slate-700">
                  {item.name}: {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Recent Activity</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Latest complaints submitted</h2>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {dashboard.recentComplaints.map((complaint) => (
            <div className="rounded-[24px] border border-slate-200 bg-white/80 p-5" key={complaint._id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-slate-900">{complaint.title}</p>
                  <p className="mt-2 text-sm text-slate-600">{complaint.location}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {formatLabel(complaint.issueType)}
                </span>
              </div>
              <p className="mt-4 text-sm uppercase tracking-[0.18em] text-slate-500">
                {complaint.status} • {formatDateTime(complaint.createdAt)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PublicDashboard;

