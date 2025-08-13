// src/components/Layout/AuthLayoutGuard.tsx

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import LoadingSpinner from '../ui/LoadingSpinner';

const AuthLayoutGuard: React.FC = () => {
  const { user, session, loading } = useUser();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!user || !session) {
    return <Navigate to="/login" replace />;
  }
  
  if (user.requires_password_change) {
    return <Navigate to="/force-password-change" replace />;
  }

  return <Outlet />;
};

export default AuthLayoutGuard;