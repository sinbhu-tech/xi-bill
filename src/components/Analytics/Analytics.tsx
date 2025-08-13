import React, { useState } from 'react';
import { BarChart2, TrendingUp, DollarSign, Package } from 'lucide-react'; // Added icons
import { useClientData } from '../../hooks/common/useClientData';
import { useAnalytics } from '../../hooks/analytics/useAnalytics'; // Import useAnalytics hook
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';

// Import report sub-components
import RecentSalesList from './RecentSalesList'; // Will create this
import TopSellingProductsList from './TopSellingProductsList'; // Will create this

const Analytics: React.FC = () => {
  const { clientId } = useClientData();
  const { recentSales, topSellingProducts, loading, error, refetch } = useAnalytics({ clientId });

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        <p>Error loading analytics data: {error}</p>
        <Button onClick={refetch} className="mt-4">Try Again</Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Analytics & Reports</h1>
        {/* Potentially add date range picker here later */}
      </div>

      {/* Overview Cards (Placeholder for now, can be populated with useAnalytics data) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <DollarSign className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Total Revenue</p>
            <p className="text-2xl font-bold text-gray-900">₹{recentSales.reduce((sum, item) => sum + item.total_price, 0).toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-green-100 rounded-full">
            <TrendingUp className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Total Items Sold</p>
            <p className="text-2xl font-bold text-gray-900">{recentSales.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()}</p>
          </div>
        </div>
        {/* More overview cards can be added here */}
      </div>

      {/* Reports Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales Report */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Recent Sales</h2>
          <RecentSalesList sales={recentSales} />
        </div>

        {/* Top Selling Products Report */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Top Selling Products</h2>
          <TopSellingProductsList products={topSellingProducts} />
        </div>
      </div>
    </div>
  );
};

export default Analytics;