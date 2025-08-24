import React from 'react';
import { AlertTriangle } from 'lucide-react';

const InvalidSubdomainPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center p-4">
      <AlertTriangle className="w-16 h-16 text-yellow-500 mb-4" />
      <h1 className="text-3xl font-bold text-gray-800">Workspace Not Found</h1>
      <p className="mt-2 text-gray-600 max-w-md">
        The subdomain you entered does not match any of our clients. Please check the URL and try again.
      </p>
      <div className="mt-6">
        <a 
          href="https://your-main-website.com/contact" // Link to your main website's contact page
          className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-colors"
        >
          Contact Us to Get Started
        </a>
      </div>
    </div>
  );
};

export default InvalidSubdomainPage;