import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TenantProvider } from './contexts/TenantContext';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { RequestsPage } from './pages/RequestsPage';
import { SupportPage } from './pages/SupportPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { AppToaster } from './components/AppToaster';
import { RegisterPage } from './pages/RegisterPage';

function App() {
  return (
    <BrowserRouter>
      <TenantProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Routes>
        <AppToaster />
      </TenantProvider>
    </BrowserRouter>
  );
}

export default App;
