// src/components/Customers/CustomerStats.tsx
import React from 'react';
import { CustomerDashboardStats } from '../../hooks/Customers/useCustomers';
import { Users, UserPlus } from 'lucide-react';

interface CustomerStatsProps {
  stats: CustomerDashboardStats | null;
}

const StatCard: React.FC<{ title: string; value: string | number; icon?: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-white p-4 rounded-lg shadow-md flex items-center gap-4">
    {icon && <div className="p-3 bg-gray-100 rounded-full">{icon}</div>}
    <div>
      <h3 className="text-sm font-semibold text-gray-500">{title}</h3>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

const CustomerStats: React.FC<CustomerStatsProps> = ({ stats }) => {
  if (!stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-gray-200 h-24 rounded-lg"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <StatCard title="Total Customers" value={stats.total_customers} icon={<Users className="h-6 w-6 text-purple-600" />} />
      <StatCard title="Total Resellers" value={stats.total_resellers} icon={<Users className="h-6 w-6 text-green-600" />} />
      <StatCard title="New Customers (Month)" value={stats.new_customers_month} icon={<UserPlus className="h-6 w-6 text-blue-600" />} />
      <StatCard title="New Resellers (Month)" value={stats.new_resellers_month} icon={<UserPlus className="h-6 w-6 text-teal-600" />} />
      
      <div className="col-span-2 bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-sm font-semibold text-gray-500 mb-2">Customers by Tag</h3>
        <div className="flex flex-wrap gap-4">
          {/* FIX: Check if tag_counts is not null before mapping */}
          {stats.tag_counts && stats.tag_counts.map(tag => (
            <div key={tag.name} className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: tag.color }}></div>
              <div>
                <p className="text-xl font-bold text-gray-800">{tag.count}</p>
                <p className="text-xs text-gray-500">{tag.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerStats;
