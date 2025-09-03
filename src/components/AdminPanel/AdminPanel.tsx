import React, { useState } from 'react';
// NEW: Imported a new icon for our tab
import { Users, Heart, ShoppingCart, Package, Shield, Building2 } from 'lucide-react';
import LoyaltySettingsTab from './LoyaltySettingsTab';
import CustomerSettingsTab from './CustomerSettingsTab';
import BusinessProfileTab from './BusinessProfileTab'; // NEW: Import the new tab component

type AdminTab = 'customers' | 'loyalty' | 'pos' | 'inventory' | 'roles' | 'profile'; // NEW: Added 'profile'

const AdminPanel: React.FC = () => {
    const [activeTab, setActiveTab] = useState<AdminTab>('profile'); // NEW: Set the new tab as the default

    const tabs = [
        { id: 'profile', name: 'Business Profile', icon: Building2 }, // NEW: Added the new tab
        { id: 'customers', name: 'Customers', icon: Users },
        { id: 'loyalty', name: 'Loyalty Program', icon: Heart },
        { id: 'pos', name: 'POS & Billing', icon: ShoppingCart },
        { id: 'inventory', name: 'Inventory', icon: Package },
        { id: 'roles', name: 'Staff & Roles', icon: Shield },
    ];

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Admin Panel</h1>
            
            <div className="flex border-b overflow-x-auto">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as AdminTab)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors flex-shrink-0 ${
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
                {activeTab === 'profile' && <BusinessProfileTab />} {/* NEW: Render the new component */}
                {activeTab === 'customers' && <CustomerSettingsTab />}
                {activeTab === 'loyalty' && <LoyaltySettingsTab />}
                {/* Add other tab components here when they are built */}
            </div>
        </div>
    );
};

export default AdminPanel;