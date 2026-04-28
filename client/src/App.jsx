import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import EscalationList from './pages/admin/EscalationList';
import ManageComplaints from './pages/admin/ManageComplaints';
import ManageDepartments from './pages/admin/ManageDepartments';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import SubmitComplaint from './pages/citizen/SubmitComplaint';
import TrackComplaint from './pages/citizen/TrackComplaint';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import UpdateStatus from './pages/officer/UpdateStatus';
import PublicDashboard from './pages/PublicDashboard';
import { roleHome } from './utils/formatters';

const AppShell = () => (
  <div className="min-h-screen">
    <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-amber-200/30 via-transparent to-transparent" />
    <Navbar />
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Outlet />
    </main>
  </div>
);

const DashboardRedirect = () => {
  const { user } = useAuth();
  return <Navigate replace to={roleHome[user.role] || '/'} />;
};

const App = () => {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route element={<PublicDashboard />} index />
        <Route element={<Login />} path="/login" />
        <Route element={<Register />} path="/register" />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardRedirect />} path="/dashboard" />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
          <Route element={<CitizenDashboard />} path="/citizen" />
          <Route element={<SubmitComplaint />} path="/citizen/submit" />
          <Route element={<TrackComplaint />} path="/citizen/complaints/:id" />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['officer']} />}>
          <Route element={<OfficerDashboard />} path="/officer" />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['officer', 'admin']} />}>
          <Route element={<UpdateStatus />} path="/officer/complaints/:id/status" />
          <Route element={<UpdateStatus />} path="/admin/complaints/:id/status" />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<AdminDashboard />} path="/admin" />
          <Route element={<ManageComplaints />} path="/admin/complaints" />
          <Route element={<ManageDepartments />} path="/admin/departments" />
          <Route element={<EscalationList />} path="/admin/escalations" />
        </Route>

        <Route element={<Navigate replace to="/" />} path="*" />
      </Route>
    </Routes>
  );
};

export default App;

