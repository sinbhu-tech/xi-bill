// src/components/Admin/SuperAdminGuard.tsx
import React from 'react';
import { useUser } from '../../context/UserContext';
import { Navigate, Outlet } from 'react-router-dom';
import LoadingSpinner from '../ui/LoadingSpinner';

const SuperAdminGuard: React.FC = () => {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (user?.app_metadata?.role === 'super_admin') {
    // If the user is a super admin, render the nested admin pages
    return <Outlet />;
  }

  // FIX: If not a super admin, redirect to the login page, not the root.
  return <Navigate to="/login" replace />;
};

export default SuperAdminGuard;