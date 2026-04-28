import { useEffect, useState } from 'react';
import ComplaintCard from '../../components/ComplaintCard';
import api from '../../services/api';
import { issueTypeOptions, statusOptions } from '../../utils/formatters';

const initialFilters = {
  search: '',
  status: '',
  issueType: '',
  departmentId: '',
};

const ManageComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadComplaints = async (activeFilters = filters) => {
    const queryString = new URLSearchParams(
      Object.entries(activeFilters).filter(([, value]) => value)
    ).toString();
    const response = await api.get(`/complaints${queryString ? `?${queryString}` : ''}`);
    setComplaints(response.data);
  };

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const [departmentResponse, complaintResponse] = await Promise.all([
          api.get('/departments'),
          api.get('/complaints'),
        ]);

        if (!cancelled) {
          setDepartments(departmentResponse.data);
          setComplaints(complaintResponse.data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || 'Unable to load complaint management data.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (event) => {
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await loadComplaints();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to filter complaints.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="panel p-8 md:p-10">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Complaint Management</p>
        <h1 className="mt-4 page-title">Filter, inspect, and intervene across the entire complaint queue.</h1>
      </section>

      <section className="panel p-6">
        <form className="grid gap-4 lg:grid-cols-4 xl:grid-cols-5" onSubmit={handleSubmit}>
          <input
            className="input xl:col-span-2"
            name="search"
            onChange={handleChange}
            placeholder="Search title, description, or location"
            value={filters.search}
          />
          <select className="input" name="status" onChange={handleChange} value={filters.status}>
            <option value="">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select className="input" name="issueType" onChange={handleChange} value={filters.issueType}>
            <option value="">All issue types</option>
            {issueTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select className="input" name="departmentId" onChange={handleChange} value={filters.departmentId}>
            <option value="">All departments</option>
            {departments.map((department) => (
              <option key={department._id} value={department._id}>
                {department.departmentName}
              </option>
            ))}
          </select>
          <button className="button-primary xl:col-span-5 xl:w-max" type="submit">
            Apply filters
          </button>
        </form>
      </section>

      {loading ? <div className="panel p-10 text-center text-slate-600">Loading complaints...</div> : null}
      {error ? <div className="panel p-10 text-center text-rose-700">{error}</div> : null}

      {!loading && !error && complaints.length ? (
        <div className="space-y-5">
          {complaints.map((complaint) => (
            <ComplaintCard
              actionLabel="Update status"
              actionTo={`/admin/complaints/${complaint._id}/status`}
              complaint={complaint}
              key={complaint._id}
              showReporter
            />
          ))}
        </div>
      ) : null}

      {!loading && !error && !complaints.length ? (
        <div className="panel p-10 text-center text-slate-600">No complaints match the current filters.</div>
      ) : null}
    </div>
  );
};

export default ManageComplaints;

