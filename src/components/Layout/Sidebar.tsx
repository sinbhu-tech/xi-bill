import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useLayout } from '../../context/LayoutContext';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Briefcase, Gift, BarChart2,
  SlidersHorizontal, ChevronsLeft, ChevronsRight, ChevronDown
} from 'lucide-react';

// Define the structure for our navigation items and sections
interface NavigationItem { name: string; href: string; }
interface NavigationSection { name: string; icon: React.ComponentType<{ className?: string }>; items: NavigationItem[]; }

const Sidebar: React.FC = () => {
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['Inventory', 'Point of Sale']));
  const { isMobileSidebarOpen, toggleMobileSidebar } = useLayout();
  const location = useLocation();

  // Close mobile sidebar on route change
  useEffect(() => {
    if (isMobileSidebarOpen) {
      toggleMobileSidebar();
    }
  }, [location.pathname]);

  const navigationSections: NavigationSection[] = [
    { name: 'Dashboard', icon: LayoutDashboard, items: [{ name: 'Dashboard', href: '/dashboard' }] },
    { name: 'Inventory', icon: Package, items: [{ name: 'Product List', href: '/inventory' }, { name: 'Low Stock Report', href: '/low-stock-report' }] },
    { name: 'Point of Sale', icon: ShoppingCart, items: [{ name: 'POS Terminal', href: '/pos' }, { name: 'Bill History', href: '/bill-history' }] },
    { name: 'Customers', icon: Users, items: [{ name: 'Customers', href: '/customers' }] },
    { name: 'Employees', icon: Briefcase, items: [{ name: 'Employees', href: '/employees' }] },
    { name: 'Offers', icon: Gift, items: [{ name: 'Offers', href: '/offers' }] },
    { name: 'Analytics', icon: BarChart2, items: [{ name: 'Analytics', href: '/analytics' }] },
    { name: 'Admin Panel', icon: SlidersHorizontal, items: [{ name: 'Admin Panel', href: '/admin-panel' }] },
  ];

  const toggleSection = (sectionName: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionName)) newSet.delete(sectionName);
      else newSet.add(sectionName);
      return newSet;
    });
  };

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between h-20 px-4 border-b border-purple-700/50">
        {!isDesktopCollapsed && <span className="text-2xl font-bold tracking-wider">ApparelBiz</span>}
         <button onClick={() => setIsDesktopCollapsed(!isDesktopCollapsed)} className="p-2 rounded-lg hover:bg-purple-700/50 hidden md:block">
          {isDesktopCollapsed ? <ChevronsRight size={20} /> : <ChevronsLeft size={20} />}
        </button>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigationSections.map(section => {
          const isExpanded = expandedSections.has(section.name);
          const hasMultipleItems = section.items.length > 1;
          const isSectionActive = section.items.some(item => location.pathname === item.href);

          return (
            <div key={section.name}>
              <button
                onClick={() => hasMultipleItems ? toggleSection(section.name) : undefined}
                className={`w-full flex items-center p-2.5 rounded-lg transition-colors duration-200 ${isDesktopCollapsed ? 'justify-center' : ''} ${hasMultipleItems ? 'hover:bg-purple-700/50' : ''} ${(isSectionActive && hasMultipleItems) ? 'bg-purple-700/50' : ''}`}
                title={isDesktopCollapsed ? section.name : ''}
              >
                {hasMultipleItems ? (
                  <>
                    <section.icon className="h-5 w-5 flex-shrink-0" />
                    {!isDesktopCollapsed && <span className="flex-1 ml-4 font-semibold text-left">{section.name}</span>}
                    {!isDesktopCollapsed && <ChevronDown size={16} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />}
                  </>
                ) : (
                   <NavLink to={section.items[0].href} className={({isActive}) => `flex items-center w-full ${isActive ? 'text-white' : 'text-purple-200'} hover:text-white`}>
                     <section.icon className="h-5 w-5 flex-shrink-0" />
                     {!isDesktopCollapsed && <span className="flex-1 ml-4 font-semibold text-left">{section.name}</span>}
                   </NavLink>
                )}
              </button>
              {(!isDesktopCollapsed && isExpanded && hasMultipleItems) && (
                <div className="mt-1 pl-8 space-y-1">
                  {section.items.map(item => (
                    <NavLink key={item.href} to={item.href} end className={({ isActive }) => `block py-2 px-3 rounded-md text-sm transition-colors duration-200 ${isActive ? 'bg-purple-600 text-white' : 'text-purple-200 hover:bg-purple-600/50 hover:text-white'}`}>
                      {item.name}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </>
  );

  return (
    <>
      {/* Mobile Overlay */}
      <div onClick={toggleMobileSidebar} className={`fixed inset-0 bg-black/60 z-30 md:hidden ${isMobileSidebarOpen ? 'block' : 'hidden'}`} />
      
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full bg-gradient-to-b from-purple-800 to-indigo-900 text-white flex flex-col shadow-lg z-40 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${isDesktopCollapsed ? 'md:w-20' : 'md:w-64'}`}>
        <SidebarContent />
      </aside>
    </>
  );
};

export default Sidebar;