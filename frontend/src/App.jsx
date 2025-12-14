import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login, Register } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import { MissingReportForm, FoundReportForm } from './pages/Reports';
import LiveIdentification from './pages/LiveIdentification';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/report/missing" element={
            <ProtectedRoute>
              <MissingReportForm />
            </ProtectedRoute>
          } />

          <Route path="/report/found" element={
            <ProtectedRoute>
              <FoundReportForm />
            </ProtectedRoute>
          } />

          <Route path="/live-identify" element={
            <ProtectedRoute>
              <LiveIdentification />
            </ProtectedRoute>
          } />

          <Route path="/admin-dashboard" element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* Redirect root to dashboard or login */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
