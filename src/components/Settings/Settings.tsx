// src/components/Settings/Settings.tsx

import React from 'react';
import CategoryManager from './CategoryManager'; // Import the new component

const Settings: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
      
      {/* We can add a tabbed interface here later */}
      <div className="space-y-8">
        {/* Section for Categories */}
        <CategoryManager />

        {/* Placeholder for future settings like Roles & Permissions */}
        <div className="bg-white p-6 rounded-lg shadow-md">
           <h3 className="text-xl font-semibold text-gray-800">Roles & Permissions</h3>
           <p className="text-gray-500 mt-2">Manage user roles and their permissions (coming soon).</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
