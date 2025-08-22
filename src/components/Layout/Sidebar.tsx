// src/components/Layout/Sidebar.tsx
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Briefcase, Gift, BarChart2,
  AlertTriangle, History, ChevronsLeft, ChevronsRight, SlidersHorizontal // New Icon for Admin Panel
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    {
      name: 'Inventory', icon: Package, path: '/inventory',
      subItems: [
        { name: 'Product List', path: '/inventory' },
        { name: 'Low Stock Report', icon: AlertTriangle, path: '/low-stock-report' },
      ],
    },
    { 
      name: 'Point of Sale', icon: ShoppingCart, path: '/pos',
      subItems: [
        { name: 'POS Terminal', path: '/pos' },
        { name: 'Bill History', icon: History, path: '/bill-history' },
      ]
    },
    { name: 'Customers', icon: Users, path: '/customers' },
    { name: 'Employees', icon: Briefcase, path: '/employees' },
    { name: 'Offers', icon: Gift, path: '/offers' },
    { name: 'Analytics', icon: BarChart2, path: '/analytics' },
    // Replaced Settings with Admin Panel
    { name: 'Admin Panel', icon: SlidersHorizontal, path: '/admin-panel' },
  ];

  // ... (The rest of the component remains the same as the last version)
  const NavItem: React.FC<{ item: typeof navItems[0] }> = ({ item }) => {
    const isActive = location.pathname === item.path || (item.subItems && location.pathname.startsWith(item.path));
    
    return (
      <NavLink
        to={item.path}
        end={!item.subItems}
        className={`flex items-center w-full p-3 rounded-md text-left transition-colors duration-200 ${
          isActive
            ? 'bg-purple-700 bg-opacity-70 font-semibold'
            : 'hover:bg-purple-700 hover:bg-opacity-50'
        } ${isCollapsed ? 'justify-center' : ''}`}
        title={isCollapsed ? item.name : ''}
      >
        {item.icon && <item.icon className={`h-5 w-5 ${!isCollapsed ? 'mr-3' : ''}`} />}
        {!isCollapsed && <span>{item.name}</span>}
      </NavLink>
    );
  };

  const SubNavItem: React.FC<{ subItem: NonNullable<typeof navItems[0]['subItems']>[0] }> = ({ subItem }) => {
    const isActive = location.pathname === subItem.path;
    return (
      <NavLink
        to={subItem.path}
        className={`flex items-center w-full p-2 rounded-md text-left text-sm transition-colors duration-200 ${
          isActive
            ? 'bg-purple-700 bg-opacity-70 font-semibold'
            : 'hover:bg-purple-700 hover:bg-opacity-50'
        }`}
      >
        {subItem.icon && <subItem.icon className="h-4 w-4 mr-2" />}
        <span>{subItem.name}</span>
      </NavLink>
    );
  };

  return (
    <div 
      className={`bg-gradient-to-br from-purple-800 to-indigo-900 text-white flex flex-col shadow-lg transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="p-6 text-2xl font-bold border-b border-purple-700 border-opacity-50 flex items-center justify-between">
        {!isCollapsed && <span>ApparelBiz</span>}
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <div key={item.path}>
            <NavItem item={item} />
            {!isCollapsed && item.subItems && location.pathname.startsWith(item.path) && (
              <div className="ml-8 mt-1 space-y-1">
                {item.subItems.map((subItem) => (
                  <SubNavItem key={subItem.path} subItem={subItem} />
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
      <div className="p-4 border-t border-purple-700 border-opacity-50">
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center justify-center p-3 rounded-md hover:bg-purple-700 hover:bg-opacity-50 transition-colors"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronsRight /> : <ChevronsLeft />}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
