import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useClient } from '../../context/ClientContext';
import LoadingSpinner from '../ui/LoadingSpinner';

const ClientBoundary: React.FC = () => {
  const { clientStatus } = useClient();

  if (clientStatus === 'LOADING') {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // If the context determined the client was not found, redirect.
  if (clientStatus === 'NOT_FOUND') {
    return <Navigate to="/invalid-subdomain" replace />;
  }

  // Otherwise, the client is found or not applicable (e.g., on master domain),
  // so render the requested page.
  return <Outlet />;
};

export default ClientBoundary;