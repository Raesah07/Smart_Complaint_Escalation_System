import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleHome } from '../../utils/formatters';

const Login = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login, user } = useAuth();
  const [form, setForm] = useState({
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
      const authenticatedUser = await login(form);
      navigate(roleHome[authenticatedUser.role] || '/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to sign in with these credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="grid gap-8 lg:grid-cols-[1.1fr,0.9fr]">
        <section className="panel p-8 md:p-10">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Secure Access</p>
          <h1 className="mt-4 page-title">Log in to the municipal complaint platform.</h1>
          <p className="mt-4 page-copy">
            Citizens can track complaints, officers can update field progress, and admins can supervise SLA
            escalations from the same system.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="label" htmlFor="email">
                Email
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
                placeholder="Enter your password"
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
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Need a citizen account?{' '}
            <Link className="font-semibold text-slate-900 underline decoration-amber-400 decoration-2" to="/register">
              Register here
            </Link>
          </p>
        </section>

        <aside className="panel p-8 md:p-10">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Seeded Access</p>
          <div className="mt-6 space-y-4">
            <div className="rounded-3xl bg-slate-900 px-5 py-5 text-white">
              <p className="text-sm font-semibold">Admin</p>
              <p className="mt-2 text-sm text-slate-200">admin@municipality.gov</p>
              <p className="text-sm text-slate-200">Admin@123</p>
            </div>
            <div className="rounded-3xl bg-amber-100 px-5 py-5 text-slate-900">
              <p className="text-sm font-semibold">Officer</p>
              <p className="mt-2 text-sm">road.officer@municipality.gov</p>
              <p className="text-sm">Officer@123</p>
            </div>
            <div className="rounded-3xl bg-emerald-100 px-5 py-5 text-slate-900">
              <p className="text-sm font-semibold">Citizen</p>
              <p className="mt-2 text-sm">citizen.one@example.com</p>
              <p className="text-sm">Citizen@123</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Login;

