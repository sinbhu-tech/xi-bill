import React from 'react';
import { CustomerWithRewardPoints } from '../../hooks/customers/useCustomers'; // Import the extended type

interface CustomerStatsProps {
  customers: CustomerWithRewardPoints[]; // Use the extended type here
}

const CustomerStats: React.FC<CustomerStatsProps> = ({ customers }) => {
  const totalCustomers = customers.length;
  const vipCustomers = customers.filter(c => c.is_vip).length;
  const totalSpend = customers.reduce((sum, c) => sum + c.total_spend, 0);
  const avgSpend = totalCustomers > 0 ? Math.round(totalSpend / totalCustomers) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800">Total Customers</h3>
        <p className="text-3xl font-bold text-purple-600">{totalCustomers}</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800">VIP Customers</h3>
        <p className="text-3xl font-bold text-yellow-500">{vipCustomers}</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800">Total Spend</h3>
        <p className="text-3xl font-bold text-green-600">₹{totalSpend.toLocaleString('en-IN')}</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800">Avg. Spend</h3>
        <p className="text-3xl font-bold text-blue-600">₹{avgSpend.toLocaleString('en-IN')}</p>
      </div>
    </div>
  );
};

export default CustomerStats;