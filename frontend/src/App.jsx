import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProfilePage from './pages/ProfilePage';
import JobListPage from './pages/JobListPage';
import JobDetailPage from './pages/JobDetailPage';
import InvitationListPage from './pages/InvitationListPage';
import ContractManagementPage from './pages/ContractManagementPage';
import JobPostForm from './components/job/JobPostForm';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminJobs from './pages/admin/AdminJobs';
import AdminPayments from './pages/admin/AdminPayments';
import AdminVerification from './pages/admin/AdminVerification';
import AdminReports from './pages/admin/AdminReports';
import AdminLogs from './pages/admin/AdminLogs';
import AdminSettings from './pages/admin/AdminSettings';
import AdminMatches from './pages/admin/AdminMatches';
import AdminProfile from './pages/admin/AdminProfile';
import PaymentReturnPage from './pages/PaymentReturnPage';
import ChatPage from './pages/ChatPage';
import FreelancerListPage from './pages/FreelancerListPage';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import useAuthStore from './stores/useAuthStore';
import useThemeStore from './stores/useThemeStore';
import useSocket from './hooks/useSocket';
import MatchingResultsPage from './pages/MatchingResultsPage';
import SecretAdminRegister from './pages/SecretAdminRegister';
import WatchlistPage from './pages/WatchlistPage';
import MyJobsPage from './pages/MyJobsPage';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import PrivacyPolicy from './pages/policies/PrivacyPolicy';
import TermsOfService from './pages/policies/TermsOfService';
import CookiePolicy from './pages/policies/CookiePolicy';
import './index.css';

const AppContent = () => {
  const { isAuthenticated, token, user, _hasHydrated } = useAuthStore();
  const { isDarkMode } = useThemeStore();
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');
  useSocket();

  useEffect(() => {
    // Admin pages always use dark theme by default
    if (isAdminPage || isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode, isAdminPage]);

  if (!_hasHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-inter transition-colors ${isDarkMode && !isAdminPage ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Routes>
        <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!token ? <Register /> : <Navigate to="/" />} />
        <Route path="/forgot-password" element={!token ? <ForgotPassword /> : <Navigate to="/" />} />
        <Route path="/reset-password/:token" element={!token ? <ResetPassword /> : <Navigate to="/" />} />
        <Route path="/bimat" element={<SecretAdminRegister />} />
        
        {/* Public Routes with Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<JobListPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="/payment-return" element={<PaymentReturnPage />} />
        </Route>

        {/* Protected Routes with Layout */}
        <Route element={token ? <Layout /> : <Navigate to="/login" />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/match/:jobId" element={user?.role !== 'freelancer' ? <MatchingResultsPage /> : <Navigate to="/" />} />
          <Route path="/invitations" element={<InvitationListPage />} />
          <Route path="/contracts" element={<ContractManagementPage />} />
          <Route path="/post-job" element={user?.role !== 'freelancer' ? <JobPostForm /> : <Navigate to="/" />} />
          <Route path="/messages" element={<ChatPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/freelancers" element={user?.role !== 'freelancer' ? <FreelancerListPage /> : <Navigate to="/" />} />
          <Route path="/my-jobs" element={user?.role === 'client' ? <MyJobsPage /> : <Navigate to="/" />} />
        </Route>

        {/* Standalone Admin Routes (No public Navbar/Footer) */}
        <Route path="/admin" element={(token && user?.role === 'admin') ? <AdminLayout /> : <Navigate to="/" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="jobs" element={<AdminJobs />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="verify" element={<AdminVerification />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="matches" element={<AdminMatches />} />
          <Route path="logs" element={<AdminLogs />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <Toaster position="top-right" reverseOrder={false} />
      <AppContent />
    </Router>
  );
};

export default App;
