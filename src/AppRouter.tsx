import React from 'react';
import App from './App'; // This will now be our Client App
import MasterAdminApp from './MasterAdminApp'; // The new Master Admin App

const AppRouter: React.FC = () => {
  const host = window.location.hostname;
  
  // For development, we treat 'localhost' or hostnames starting with 'master' as the admin domain.
  // In production, you would likely remove the 'localhost' check.
  const isMasterAdminDomain = host.startsWith('master') || host === 'localhost';

  if (isMasterAdminDomain) {
    return <MasterAdminApp />;
  }

  // For all other subdomains, show the regular client app
  return <App />;
};

export default AppRouter;