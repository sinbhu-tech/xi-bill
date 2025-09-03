import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, User, LogOut, ShoppingCart, Menu } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { useClient } from '../../context/ClientContext';
import { useReorder } from '../../context/ReorderContext';
import { useLayout } from '../../context/LayoutContext'; // Import the new layout hook
import ReorderListModal from '../Inventory/ReorderListModal';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const { client } = useClient();
  const { reorderList } = useReorder();
  const { toggleMobileSidebar } = useLayout(); // Get the toggle function
  const [isReorderModalOpen, setIsReorderModalOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between px-4 sm:px-6 h-20">
          
          {/* Left Side: Hamburger Menu (Mobile) & Client Info (Desktop) */}
          <div className="flex-1 flex items-center space-x-4">
            <button onClick={toggleMobileSidebar} className="p-2 text-gray-500 hover:bg-gray-100 rounded-md md:hidden">
              <Menu className="h-6 w-6" />
            </button>
            <div className="hidden md:flex items-center space-x-4">
               {client ? (
                <>
                  {client.logo_url ? ( <img src={client.logo_url} alt={`${client.business_name} Logo`} className="h-10 w-auto object-contain" /> ) : (
                    <div className="h-10 w-10 bg-purple-600 rounded-md flex items-center justify-center">
                      <span className="text-xl font-bold text-white">{client.business_name?.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                  <h1 className="text-2xl font-bold text-gray-800">{client.business_name}</h1>
                </>
              ) : ( <div className="h-10 w-48 bg-gray-200 rounded-md animate-pulse" /> )}
            </div>
          </div>

          {/* Center (Mobile): Client Logo/Name */}
           <div className="md:hidden">
             {client?.logo_url ? (
                <img src={client.logo_url} alt={`${client.business_name} Logo`} className="h-8 w-auto object-contain" />
              ) : (
                <span className="font-bold text-lg">{client?.business_name}</span>
              )}
           </div>

          {/* Right Side: Actions & User Profile */}
          <div className="flex-1 flex items-center justify-end space-x-2 sm:space-x-4">
            <button onClick={() => setIsReorderModalOpen(true)} className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full" title="View Reorder List">
              <ShoppingCart className="h-5 w-5" />
              {reorderList.length > 0 && ( <span className="absolute top-0 right-0 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{reorderList.length}</span> )}
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"><Bell className="h-5 w-5" /></button>
            
            <div className="hidden sm:flex items-center space-x-3">
              <div className="text-right">
                {user ? (
                  <>
                    <p className="text-sm font-medium text-gray-700">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.role}</p>
                  </>
                ) : ( <div className="w-24 h-4 bg-gray-200 rounded animate-pulse" /> )}
              </div>
              <div className="h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center"><User className="h-4 w-4 text-white" /></div>
            </div>
            
            <button onClick={handleLogout} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full" title="Logout"><LogOut className="h-5 w-5" /></button>
          </div>
        </div>
      </header>
      <ReorderListModal isOpen={isReorderModalOpen} onClose={() => setIsReorderModalOpen(false)} />
    </>
  );
};

export default Header;