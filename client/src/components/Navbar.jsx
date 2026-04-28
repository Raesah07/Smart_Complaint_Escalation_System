import { Link, NavLink } from 'react-router-dom';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';
import { roleHome } from '../utils/formatters';

const guestLinks = [{ to: '/', label: 'Public Dashboard' }];

const roleLinks = {
  citizen: [
    { to: '/citizen', label: 'Dashboard' },
    { to: '/citizen/submit', label: 'Submit Complaint' },
  ],
  officer: [{ to: '/officer', label: 'Officer Queue' }],
  admin: [
    { to: '/admin', label: 'Overview' },
    { to: '/admin/complaints', label: 'Complaints' },
    { to: '/admin/departments', label: 'Departments' },
    { to: '/admin/escalations', label: 'Escalations' },
  ],
};

const navLinkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-white/80'
  }`;

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const links = isAuthenticated ? roleLinks[user.role] || [] : guestLinks;

  return (
    <header className="sticky top-0 z-20 border-b border-white/40 bg-white/55 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link className="flex items-center gap-3" to={isAuthenticated ? roleHome[user.role] : '/'}>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-sm font-bold text-white">
              SC
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Municipal Tech</p>
              <p className="text-lg font-semibold text-slate-900">Smart Complaints</p>
            </div>
          </Link>

          {isAuthenticated ? (
            <div className="lg:hidden">
              <NotificationBell />
            </div>
          ) : null}
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          {links.map((link) => (
            <NavLink className={navLinkClass} key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="hidden lg:block">
                <NotificationBell />
              </div>
              <div className="hidden text-right lg:block">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{user.role}</p>
              </div>
              <button className="button-secondary" onClick={logout} type="button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="button-secondary" to="/login">
                Login
              </Link>
              <Link className="button-primary" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

