import React from 'react';
import { Outlet } from 'react-router-dom';

const MasterAdminLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              Master Admin Panel
            </h1>
        </div>
      </header>
      <main>
        <div className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
            {/* All admin pages will render here */}
            <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MasterAdminLayout;