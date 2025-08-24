import React from 'react';
import { useUser } from '../../context/UserContext';
import { useDashboardStats } from '../../hooks/common/useDashboardStats';
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';
import { RefreshCw } from 'lucide-react';
import BusinessOwnerDashboard from './BusinessOwnerDashboard';
import SalesAssociateDashboard from './SalesAssociateDashboard';
import StoreManagerDashboard from './StoreManagerDashboard';
import InventoryManagerDashboard from './InventoryManagerDashboard'; // Import the new dashboard

const Dashboard: React.FC = () => {
    const { user, loading: userLoading } = useUser();
    const clientId = user?.client_id ?? null;
    const { stats, loading: statsLoading, error, refetch } = useDashboardStats(clientId);

    if (userLoading || (statsLoading && clientId)) {
        return <div className="flex h-full w-full items-center justify-center"><LoadingSpinner /></div>;
    }

    if (error) {
        return <div className="p-6 text-center text-red-600"><p>Error loading dashboard data: {error}</p></div>;
    }
    
    if (!stats) {
        return <div className="p-6 text-center text-gray-600"><p>No dashboard data available.</p></div>;
    }

    const renderDashboardByRole = () => {
        const role = user?.user_metadata.role;

        switch (role) {
            case 'Administrator':
            case 'Business Owner':
                return <BusinessOwnerDashboard stats={stats} />;
            
            case 'Store Manager':
                return <StoreManagerDashboard stats={stats} />;

            // FIX: Add a new case for the Inventory Manager role
            case 'Inventory Manager':
                return <InventoryManagerDashboard stats={stats} />;

            case 'Sales Associate':
                 return <SalesAssociateDashboard stats={stats} />;

            default:
                // Fallback to the simplest dashboard if role is unknown
                return <SalesAssociateDashboard stats={stats} />;
        }
    };

    return (
        <div className="p-6 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Welcome, {user?.user_metadata?.full_name || 'User'}!</h1>
                    <p className="text-gray-600">Here's your overview for today.</p>
                </div>
                {/* FIX: Add the Refresh button */}
                <Button onClick={() => refetch()} icon={<RefreshCw size={16} />}>
                    Refresh
                </Button>
            </div>
          </div>
          {renderDashboardByRole()}
        </div>
    );
};

export default Dashboard;