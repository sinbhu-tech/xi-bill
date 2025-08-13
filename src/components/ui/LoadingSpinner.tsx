import React from 'react';
import { Loader2 } from 'lucide-react'; // Example, adjust if you prefer a different spinner icon

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className="animate-spin h-12 w-12 text-purple-600" />
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  );
};

export default LoadingSpinner;