import React, { useState } from 'react';
import { Users, Heart, ShoppingCart, Package, Shield } from 'lucide-react';
import LoyaltySettingsTab from './LoyaltySettingsTab';
import CustomerSettingsTab from './CustomerSettingsTab';

type AdminTab = 'customers' | 'loyalty' | 'pos' | 'inventory' | 'roles';

const AdminPanel: React.FC = () => {
    const [activeTab, setActiveTab] = useState<AdminTab>('customers');

    const tabs = [
        { id: 'customers', name: 'Customers', icon: Users },
        { id: 'loyalty', name: 'Loyalty Program', icon: Heart },
        { id: 'pos', name: 'POS & Billing', icon: ShoppingCart },
        { id: 'inventory', name: 'Inventory', icon: Package },
        { id: 'roles', name: 'Staff & Roles', icon: Shield },
    ];

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Admin Panel</h1>
            
            <div className="flex border-b">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as AdminTab)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
                            activeTab === tab.id
                                ? 'border-b-2 border-purple-600 text-purple-600'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <tab.icon size={16} />
                        {tab.name}
                    </button>
                ))}
            </div>

            <div className="mt-6">
                {activeTab === 'customers' && <CustomerSettingsTab />}
                {activeTab === 'loyalty' && <LoyaltySettingsTab />}
                {/* Add other tab components here when they are built */}
            </div>
        </div>
    );
};

export default AdminPanel;
