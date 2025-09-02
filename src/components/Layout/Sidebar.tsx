import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Briefcase, Gift, BarChart2,
  SlidersHorizontal, ChevronsLeft, ChevronsRight, ChevronDown, ChevronRight
} from 'lucide-react';

// Define the structure for our navigation items and sections
interface NavigationItem {
  name: string;
  href: string;
}

interface NavigationSection {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavigationItem[];
}

const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['Inventory', 'Point of Sale']));
  const location = useLocation();

  // Define the sidebar structure
  const navigationSections: NavigationSection[] = [
    { name: 'Dashboard', icon: LayoutDashboard, items: [{ name: 'Dashboard', href: '/dashboard' }] },
    {
      name: 'Inventory',
      icon: Package,
      items: [
        { name: 'Product List', href: '/inventory' },
        { name: 'Low Stock Report', href: '/low-stock-report' },
      ],
    },
    {
      name: 'Point of Sale',
      icon: ShoppingCart,
      items: [
        { name: 'POS Terminal', href: '/pos' },
        { name: 'Bill History', href: '/bill-history' },
      ],
    },
    { name: 'Customers', icon: Users, items: [{ name: 'Customers', href: '/customers' }] },
    { name: 'Employees', icon: Briefcase, items: [{ name: 'Employees', href: '/employees' }] },
    { name: 'Offers', icon: Gift, items: [{ name: 'Offers', href: '/offers' }] },
    { name: 'Analytics', icon: BarChart2, items: [{ name: 'Analytics', href: '/analytics' }] },
    { name: 'Admin Panel', icon: SlidersHorizontal, items: [{ name: 'Admin Panel', href: '/admin-panel' }] },
  ];

  const toggleSection = (sectionName: string) => {
    if (isCollapsed) return;
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionName)) {
        newSet.delete(sectionName);
      } else {
        newSet.add(sectionName);
      }
      return newSet;
    });
  };

  const renderNavItem = (item: NavigationItem) => (
    <NavLink
      key={item.href}
      to={item.href}
      end
      className={({ isActive }) =>
        `flex items-center w-full py-2 px-3 rounded-md text-sm transition-colors duration-200 ${
          isActive
            ? 'bg-purple-700 text-white font-medium'
            : 'text-purple-200 hover:bg-purple-700 hover:text-white'
        }`
      }
    >
      {item.name}
    </NavLink>
  );

  return (
    <aside
      className={`bg-gradient-to-b from-purple-800 to-indigo-900 text-white flex flex-col shadow-lg transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex items-center h-20 px-4 border-b border-purple-700/50">
        {!isCollapsed && <span className="text-2xl font-bold tracking-wider">ApparelBiz</span>}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
        {navigationSections.map(section => {
          const isExpanded = expandedSections.has(section.name);
          const hasMultipleItems = section.items.length > 1;

          return (
            <div key={section.name}>
              <button
                onClick={() => hasMultipleItems ? toggleSection(section.name) : undefined}
                className={`w-full flex items-center p-2.5 rounded-lg transition-colors duration-200 ${isCollapsed ? 'justify-center' : ''} ${hasMultipleItems ? 'hover:bg-purple-700' : ''}`}
                title={isCollapsed ? section.name : ''}
              >
                {hasMultipleItems ? (
                  <>
                    <section.icon className="h-5 w-5 flex-shrink-0" />
                    {!isCollapsed && <span className="flex-1 ml-4 font-semibold text-left">{section.name}</span>}
                    {!isCollapsed && (isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
                  </>
                ) : (
                   <NavLink to={section.items[0].href} className="flex items-center w-full">
                     <section.icon className="h-5 w-5 flex-shrink-0" />
                     {!isCollapsed && <span className="flex-1 ml-4 font-semibold text-left">{section.name}</span>}
                   </NavLink>
                )}
              </button>
              
              {(!isCollapsed && isExpanded && hasMultipleItems) && (
                <div className="mt-1 pl-6 ml-2 border-l border-purple-600/50 space-y-1">
                  {section.items.map(renderNavItem)}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-purple-700/50">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center justify-center p-3 rounded-md hover:bg-purple-700 transition-colors"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronsRight size={20} /> : <ChevronsLeft size={20} />}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;