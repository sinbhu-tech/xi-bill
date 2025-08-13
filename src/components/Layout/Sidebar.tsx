// src/components/Layout/Sidebar.tsx

import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Briefcase,
  Gift,
  BarChart2,
  Settings,
  AlertTriangle,
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, tab: 'dashboard' },
    {
      name: 'Inventory',
      icon: Package,
      tab: 'inventory',
      subItems: [
        { name: 'Product List', tab: 'inventory' },
        { name: 'Low Stock Report', icon: AlertTriangle, tab: 'low-stock-report' },
      ],
    },
    { name: 'Point of Sale', icon: ShoppingCart, tab: 'pos' },
    { name: 'Customers', icon: Users, tab: 'customers' },
    { name: 'Employees', icon: Briefcase, tab: 'employees' },
    { name: 'Offers', icon: Gift, tab: 'offers' },
    { name: 'Analytics', icon: BarChart2, tab: 'analytics' },
    { name: 'Settings', icon: Settings, tab: 'settings' },
  ];

  return (
    <div className="w-64 bg-gradient-to-br from-purple-800 to-indigo-900 text-white flex flex-col shadow-lg">
      <div className="p-6 text-2xl font-bold border-b border-purple-700 border-opacity-50">
        ApparelBiz ERP
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <div key={item.tab}>
            <NavLink
              to={`/${item.tab}`}
              end={item.tab === 'inventory'} // Ensures 'Inventory' isn't active when 'Low Stock' is
              className={({ isActive }) =>
                `flex items-center w-full p-3 rounded-md text-left transition-colors duration-200
                ${isActive ? 'bg-purple-700 bg-opacity-70 font-semibold' : 'hover:bg-purple-700 hover:bg-opacity-50'}`
              }
            >
              {item.icon && <item.icon className="h-5 w-5 mr-3" />}
              <span>{item.name}</span>
            </NavLink>
            {item.subItems && location.pathname.startsWith('/inventory') && (
              <div className="ml-8 mt-1 space-y-1">
                {item.subItems.map((subItem) => (
                  <NavLink
                    key={subItem.tab}
                    to={`/${subItem.tab}`}
                    className={({ isActive }) =>
                      `flex items-center w-full p-2 rounded-md text-left text-sm transition-colors duration-200
                      ${isActive ? 'bg-purple-700 bg-opacity-70 font-semibold' : 'hover:bg-purple-700 hover:bg-opacity-50'}`
                    }
                  >
                    {subItem.icon && <subItem.icon className="h-4 w-4 mr-2" />}
                    <span>{subItem.name}</span>
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
      <div className="p-4 text-sm text-purple-200 border-t border-purple-700 border-opacity-50">
        © 2025 ApparelBiz ERP
      </div>
    </div>
  );
};

export default Sidebar;