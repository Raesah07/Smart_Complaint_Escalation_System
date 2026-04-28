import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleHome } from '../../utils/formatters';

const Register = () => {
  const navigate = useNavigate();
  const { isAuthenticated, register, user } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate replace to={roleHome[user.role] || '/'} />;
  }

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const createdUser = await register(form);
      navigate(roleHome[createdUser.role] || '/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create your account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="grid gap-8 lg:grid-cols-[0.95fr,1.05fr]">
        <aside className="panel p-8 md:p-10">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Citizen Onboarding</p>
          <h1 className="mt-4 page-title">Create your account and submit complaints online.</h1>
          <p className="mt-4 page-copy">
            Registration is limited to citizens. Officer and admin access is managed separately by the
            municipality.
          </p>
          <div className="mt-8 rounded-[28px] bg-amber-100 p-6">
            <p className="text-sm font-semibold text-slate-900">What you get</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
              <li>Submit complaints with photos and precise location details.</li>
              <li>Track SLA deadlines and escalation status in real time.</li>
              <li>Receive notifications whenever the municipality updates your case.</li>
            </ul>
          </div>
        </aside>

        <section className="panel p-8 md:p-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="label" htmlFor="name">
                Full name
              </label>
              <input
                className="input"
                id="name"
                name="name"
                onChange={handleChange}
                placeholder="Your full name"
                value={form.name}
              />
            </div>

            <div>
              <label className="label" htmlFor="email">
                Email address
              </label>
              <input
                className="input"
                id="email"
                name="email"
                onChange={handleChange}
                placeholder="name@example.com"
                type="email"
                value={form.email}
              />
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                className="input"
                id="password"
                name="password"
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                type="password"
                value={form.password}
              />
            </div>

            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            ) : null}

            <button className="button-primary w-full" disabled={loading} type="submit">
              {loading ? 'Creating account...' : 'Create citizen account'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Already have an account?{' '}
            <Link className="font-semibold text-slate-900 underline decoration-amber-400 decoration-2" to="/login">
              Log in
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Register;

