import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import type { UserRole } from '../types/medilink';
import { useAuthStore } from '../store/useAuthStore';
import PublicLayout from './layouts/PublicLayout';
import PortalLayout from './layouts/PortalLayout';
import HomePage from '../features/home/HomePage';
import SearchPage from '../features/search/SearchPage';
import OrdersPage from '../features/orders/OrdersPage';
import DeliveryPage from '../features/delivery/DeliveryPage';
import LoginPage from '../features/auth/LoginPage';
import HospitalPortalPage from '../features/hospital/HospitalPortalPage';
import PharmacyPortalPage from '../features/pharmacy/PharmacyPortalPage';
import AdminPortalPage from '../features/admin/AdminPortalPage';

function ProtectedRoute({ allowedRoles, children }: { allowedRoles: UserRole[]; children: React.ReactNode }) {
  const { user, pendingRedirect, clearPendingRedirect } = useAuthStore();
  const location = useLocation();
  const unauthorized = !user || !allowedRoles.includes(user.role);
  const redirectingBySwitch = Boolean(pendingRedirect && pendingRedirect !== location.pathname);

  useEffect(() => {
    if (pendingRedirect && pendingRedirect === location.pathname) {
      clearPendingRedirect();
    } else if (unauthorized && !redirectingBySwitch) {
      toast.warning(`Please sign in as ${allowedRoles[0]} to open ${location.pathname}`);
    }
  }, [unauthorized, redirectingBySwitch, pendingRedirect, clearPendingRedirect, allowedRoles, location.pathname]);

  if (redirectingBySwitch && pendingRedirect) {
    return <Navigate to={pendingRedirect} replace />;
  }

  if (unauthorized) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}&role=${allowedRoles[0]}`} replace />;
  }

  return <>{children}</>;
}

export default function AppRouter() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/delivery/:orderId" element={<DeliveryPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route
          path="/hospital/*"
          element={
            <ProtectedRoute allowedRoles={['HOSPITAL', 'ADMIN']}>
              <PortalLayout portalLabel="Hospital / Clinic ER Portal" />
            </ProtectedRoute>
          }
        >
          <Route index element={<HospitalPortalPage />} />
        </Route>

        <Route
          path="/pharmacy/*"
          element={
            <ProtectedRoute allowedRoles={['PHARMACY', 'ADMIN']}>
              <PortalLayout portalLabel="Pharmacy POS & Operations" />
            </ProtectedRoute>
          }
        >
          <Route index element={<PharmacyPortalPage />} />
        </Route>

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <PortalLayout portalLabel="Admin Compliance Console" />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminPortalPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
