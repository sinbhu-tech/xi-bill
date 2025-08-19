import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useUser } from '../../context/UserContext'; // Reverting to use the context
import LoadingSpinner from '../ui/LoadingSpinner';

const AuthLayoutGuard: React.FC = () => {
  // This component now relies entirely on the UserProvider for session info.
  // This is much faster as it doesn't make its own network requests.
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
  
  // The original logic for handling the password change redirect remains.
  if (user.requires_password_change) {
    return <Navigate to="/force-password-change" replace />;
  }

  return <Outlet />;
};

export default AuthLayoutGuard;
