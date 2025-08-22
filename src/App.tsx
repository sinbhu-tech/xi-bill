// src/App.tsx

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import AuthLayoutGuard from './components/Layout/AuthLayoutGuard';

// Page Imports - Ensure all these are correct
import LoginPage from './components/Auth/LoginPage';
import ForcePasswordChangePage from './components/Auth/ForcePasswordChangePage';
import Dashboard from './components/Dashboard/Dashboard';
import Inventory from './components/Inventory/Inventory';
import POS from './components/POS/POS';
import Customers from './components/Customers/Customers';
import Employees from './components/Employees/Employees';
import Offers from './components/Offers/Offers';
import Analytics from './components/Analytics/Analytics';
import Settings from './components/Settings/Settings';
import LowStockReport from './components/Inventory/LowStockReport';
import BillHistory from './components/BillHistory/BillHistory';
import AdminPanel from './components/AdminPanel/AdminPanel';

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/force-password-change" element={<ForcePasswordChangePage />} />

      {/* All protected routes are now children of AuthLayoutGuard */}
      <Route element={<AuthLayoutGuard />}>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="pos" element={<POS />} />
          <Route path="/bill-history" element={<BillHistory />} />
          <Route path="customers" element={<Customers />} />
          <Route path="employees" element={<Employees />} />
          <Route path="offers" element={<Offers />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
          <Route path="admin-panel" element={<AdminPanel />} />
          <Route path="low-stock-report" element={<LowStockReport />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;