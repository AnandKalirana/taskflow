import { Routes, Route, Navigate } from 'react-router-dom';

import ProtectedRoute from './components/common/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import AdminPage from './pages/AdminPage';

const App = () => (
  <Routes>

    {/* PUBLIC ROUTES */}
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />

    {/* PROTECTED LAYOUT */}
    <Route element={<ProtectedRoute />}>
      <Route element={<AppLayout />}>

        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/tasks" element={<TasksPage />} />

        {/* ADMIN ONLY */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminPage />
            </ProtectedRoute>
          }
        />

      </Route>
    </Route>

    {/* DEFAULT REDIRECT */}
    <Route path="*" element={<Navigate to="/dashboard" replace />} />

  </Routes>
);

export default App;