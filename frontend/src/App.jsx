import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

import Profile from './pages/Profile.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import RescuerDashboard from './pages/RescuerDashboard.jsx';
import CaseDetails from './pages/CaseDetails.jsx';
import PublicDashboard from './pages/PublicDashboard.jsx';
export default function App() {
  return (
    <Routes>

      {/* Public Routes */}
      {/* Public User Dashboard */}

<Route
  path="/dashboard"
  element={
    <ProtectedRoute roles={['public']}>
      <PublicDashboard />
    </ProtectedRoute>
  }
/>


      <Route
  path="/cases/:id"
  element={
    <ProtectedRoute>
      <CaseDetails />
    </ProtectedRoute>
  }
/>
      <Route
  path="/rescuer"
  element={
    <ProtectedRoute roles={['rescuer']}>
      <RescuerDashboard />
    </ProtectedRoute>
  }
/>

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/reset-password/:uid/:token"
        element={<ResetPassword />}
      />

      {/* Normal User Dashboard */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={['public', 'rescuer', 'shelter']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin Dashboard */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Profile */}

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Change Password */}

      <Route
        path="/change-password"
        element={
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        }
      />

      {/* Default Route */}

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}