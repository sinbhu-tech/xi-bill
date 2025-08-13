import React from 'react';
import { Search } from 'lucide-react';
import Input from '../ui/Input'; // Import reusable Input component

interface CustomerSearchBarProps {
  searchTerm: string;
  onSearchChange: (searchTerm: string) => void;
}

const CustomerSearchBar: React.FC<CustomerSearchBarProps> = ({ searchTerm, onSearchChange }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          id="customer-search" // Use id for accessibility
          type="text"
          placeholder="Search customers by name, mobile, or email..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10" // Add padding-left to accommodate the icon
        />
      </div>
    </div>
  );
};

export default CustomerSearchBar;