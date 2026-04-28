import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDateTime, statusOptions } from '../../utils/formatters';

const UpdateStatus = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [form, setForm] = useState({
    status: 'In Progress',
    note: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadComplaint = async () => {
      try {
        const response = await api.get(`/complaints/${id}`);
        if (!cancelled) {
          setComplaint(response.data);
          setForm((current) => ({
            ...current,
            status: response.data.status,
          }));
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || 'Unable to load complaint.');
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

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      await api.patch(`/complaints/${id}/status`, form);
      navigate(user.role === 'admin' ? '/admin/complaints' : '/officer');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update complaint status.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="panel p-10 text-center text-slate-600">Loading complaint...</div>;
  }

  if (error && !complaint) {
    return <div className="panel p-10 text-center text-rose-700">{error}</div>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Workflow Update</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">{complaint.title}</h1>
        </div>
        <Link className="button-secondary" to={user.role === 'admin' ? '/admin/complaints' : '/officer'}>
          Back
        </Link>
      </div>

      <section className="panel p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={complaint.status} />
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {complaint.departmentId?.departmentName || 'Unassigned'}
          </span>
        </div>
        <p className="mt-5 text-sm leading-7 text-slate-700">{complaint.description}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Citizen</p>
            <p className="mt-3 text-sm font-semibold text-slate-900">{complaint.userId?.name}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Created</p>
            <p className="mt-3 text-sm font-semibold text-slate-900">{formatDateTime(complaint.createdAt)}</p>
          </div>
        </div>
      </section>

      <section className="panel p-6 md:p-8">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="status">
              New status
            </label>
            <select className="input" id="status" name="status" onChange={handleChange} value={form.status}>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="note">
              Update note
            </label>
            <textarea
              className="textarea"
              id="note"
              name="note"
              onChange={handleChange}
              placeholder="Explain what changed, what was done on the ground, or why escalation is needed."
              value={form.note}
            />
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <button className="button-primary" disabled={saving} type="submit">
            {saving ? 'Saving update...' : 'Save status update'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default UpdateStatus;

