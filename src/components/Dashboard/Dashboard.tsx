import React from 'react';
import { ShoppingCart, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { useDashboardStats } from '../../hooks/common/useDashboardStats';
import LoadingSpinner from '../ui/LoadingSpinner';

const Dashboard: React.FC = () => {
    const { user, loading: userLoading } = useUser();
    const clientId = user?.client_id ?? null;
    const { stats, loading: statsLoading, error } = useDashboardStats(clientId);

  if (userLoading || (statsLoading && clientId)) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        <p>Error loading dashboard data: {error}</p>
      </div>
    );
  }

  // --- FIX APPLIED HERE ---
  // We ensure all property names (e.g., stats?.todaySales) exactly match
  // the names returned by our new database function.
  return (
    <div className="p-6 space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-gray-800">Welcome, {user?.name || 'Admin'}!</h1>
        <p className="text-gray-600">Here's an overview of your business today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-purple-100 rounded-full">
            <ShoppingCart className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Sales Today</p>
            <p className="text-2xl font-bold text-gray-900">₹{stats?.todaySales?.toLocaleString('en-IN') || '0.00'}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <Users className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Total Customers</p>
            <p className="text-2xl font-bold text-gray-900">{stats?.totalCustomers || '0'}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-green-100 rounded-full">
            <TrendingUp className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Monthly Sales</p>
            <p className="text-2xl font-bold text-gray-900">₹{stats?.monthlySales?.toLocaleString('en-IN') || '0.00'}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-red-100 rounded-full">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
            <p className="text-2xl font-bold text-gray-900">{stats?.lowStockItems || '0'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;