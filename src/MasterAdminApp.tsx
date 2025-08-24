// src/MasterAdminApp.tsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import SuperAdminGuard from './components/Admin/SuperAdminGuard';
import MasterAdminLayout from './components/Admin/MasterAdminLayout';
import ClientDashboard from './components/Admin/ClientDashboard';
import MasterAdminLoginPage from './components/Admin/MasterAdminLoginPage';
import ClientDetailPage from './components/Admin/ClientDetailPage';

const MasterAdminApp: React.FC = () => {
  return (
    <Routes>
      {/* Public login route specifically for the master admin */}
      <Route path="/login" element={<MasterAdminLoginPage />} />

      {/* All protected admin routes are children of the SuperAdminGuard */}
      <Route element={<SuperAdminGuard />}>
        <Route element={<MasterAdminLayout />}>
          {/* The root of the admin app is the client dashboard */}
          <Route path="/" element={<ClientDashboard />} />
          <Route path="/clients/:clientId" element={<ClientDetailPage />} />
          {/* Redirect any other path to the admin dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default MasterAdminApp;