import React from 'react';
import App from './App'; // This is your existing Client App
import MasterAdminApp from './MasterAdminApp'; // This will be our new Master Admin App

const AppRouter: React.FC = () => {
  const host = window.location.hostname;
  
  // For development, we treat 'localhost' or 'master.localhost' as the master domain.
  // In production, you would remove the 'localhost' check.
  const isMasterAdminDomain = host.startsWith('master') || host === 'localhost';

  if (isMasterAdminDomain) {
    return <MasterAdminApp />;
  }

  // For all other subdomains, show the regular client app
  return <App />;
};

export default AppRouter;