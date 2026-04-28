import { useEffect, useState } from 'react';
import api from '../../services/api';

const ManageDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [assignments, setAssignments] = useState({});
  const [departmentName, setDepartmentName] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingDepartmentId, setSavingDepartmentId] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    const [departmentResponse, officerResponse] = await Promise.all([
      api.get('/departments'),
      api.get('/departments/officers'),
    ]);

    setDepartments(departmentResponse.data);
    setOfficers(officerResponse.data);
    setAssignments(
      departmentResponse.data.reduce((map, department) => {
        map[department._id] = department.assignedOfficers.map((officer) => officer._id);
        return map;
      }, {})
    );
  };

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      try {
        await loadData();
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.response?.data?.message || 'Unable to load department data.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    hydrate();

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleOfficer = (departmentId, officerId) => {
    setAssignments((current) => {
      const selected = current[departmentId] || [];
      const nextSelection = selected.includes(officerId)
        ? selected.filter((currentOfficerId) => currentOfficerId !== officerId)
        : [...selected, officerId];

      return {
        ...current,
        [departmentId]: nextSelection,
      };
    });
  };

  const createDepartment = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await api.post('/departments', { departmentName });
      setDepartmentName('');
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create department.');
    }
  };

  const saveAssignments = async (departmentId) => {
    setSavingDepartmentId(departmentId);
    setError('');

    try {
      await api.patch(`/departments/${departmentId}/assign-officers`, {
        officerIds: assignments[departmentId] || [],
      });
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update officer assignments.');
    } finally {
      setSavingDepartmentId('');
    }
  };

  return (
    <div className="space-y-8">
      <section className="panel p-8 md:p-10">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Department Control</p>
        <h1 className="mt-4 page-title">Create departments and place officers where they can act quickly.</h1>
      </section>

      <section className="panel p-6">
        <form className="flex flex-col gap-4 md:flex-row" onSubmit={createDepartment}>
          <input
            className="input"
            onChange={(event) => setDepartmentName(event.target.value)}
            placeholder="New department name"
            value={departmentName}
          />
          <button className="button-primary md:w-max" type="submit">
            Create department
          </button>
        </form>
        {error ? <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
      </section>

      {loading ? <div className="panel p-10 text-center text-slate-600">Loading departments...</div> : null}

      {!loading ? (
        <div className="space-y-6">
          {departments.map((department) => (
            <section className="panel p-6" key={department._id}>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Department</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-900">{department.departmentName}</h2>
                </div>
                <button
                  className="button-secondary"
                  disabled={savingDepartmentId === department._id}
                  onClick={() => saveAssignments(department._id)}
                  type="button"
                >
                  {savingDepartmentId === department._id ? 'Saving...' : 'Save assignments'}
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {officers.length ? (
                  officers.map((officer) => (
                    <label
                      className="flex cursor-pointer items-start gap-3 rounded-[24px] border border-slate-200 bg-white/75 p-4"
                      key={officer._id}
                    >
                      <input
                        checked={(assignments[department._id] || []).includes(officer._id)}
                        onChange={() => toggleOfficer(department._id, officer._id)}
                        type="checkbox"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{officer.name}</p>
                        <p className="mt-1 text-sm text-slate-600">{officer.email}</p>
                        <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                          Current: {officer.department?.departmentName || 'Unassigned'}
                        </p>
                      </div>
                    </label>
                  ))
                ) : (
                  <div className="rounded-[24px] bg-slate-50 px-4 py-6 text-sm text-slate-600">
                    No officer accounts are available yet.
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default ManageDepartments;

