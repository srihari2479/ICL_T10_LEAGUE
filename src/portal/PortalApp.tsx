import { Navigate, Route, Routes } from 'react-router-dom';
import './portal.css';
import { AuthProvider, isAdminRole, useAuth } from './auth';
import { ToastProvider } from './ui';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import PlayerHome from './pages/player/PlayerHome';
import OtherHome from './pages/player/OtherHome';
import AdminLayout from './pages/admin/AdminLayout';
import Overview from './pages/admin/Overview';
import Enquiries from './pages/admin/Enquiries';
import Players from './pages/admin/Players';
import Franchises from './pages/admin/Franchises';
import Approvals from './pages/admin/Approvals';
import Deals from './pages/admin/Deals';
import Admins from './pages/admin/Admins';
import Audit from './pages/admin/Audit';

function Portal() {
  const { state } = useAuth();
  if (state.status === 'loading') return <div className="pt-boot"><span className="pt-spinner" aria-label="Loading" /></div>;
  if (state.status === 'anon') return <Navigate to="/login?next=/portal" replace />;
  if (isAdminRole(state.user.role)) return <Navigate to="/admin" replace />;
  return state.user.role === 'player' ? <PlayerHome /> : <OtherHome />;
}

/** Login, player dashboard and admin console. Rendered instead of the marketing header and footer. */
export default function PortalApp() {
  return (
    <div className="pt">
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/portal/*" element={<Portal />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Overview />} />
              <Route path="enquiries" element={<Enquiries />} />
              <Route path="players" element={<Players />} />
              <Route path="franchises" element={<Franchises />} />
              <Route path="deals" element={<Deals />} />
              <Route path="approvals" element={<Approvals />} />
              <Route path="admins" element={<Admins />} />
              <Route path="audit" element={<Audit />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </div>
  );
}
