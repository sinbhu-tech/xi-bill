import React from 'react';
import LogoUploader from './LogoUploader';

const BusinessProfileTab: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <LogoUploader />
      {/* You can add other components for business settings here in the future */}
    </div>
  );
};

export default BusinessProfileTab;