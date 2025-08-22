// src/components/Customers/CustomerList.tsx
import React from 'react';
import { Users as UsersIcon } from 'lucide-react';
import { CustomerWithStats } from '../../hooks/Customers/useCustomers';
import CustomerCard from './CustomerCard';

interface CustomerListProps {
  customers: CustomerWithStats[];
  onEditCustomer: (customer: CustomerWithStats) => void;
  onBlockCustomer: (customer: CustomerWithStats) => void;
  onUnblockCustomer: (customer: CustomerWithStats) => void;
}

const CustomerList: React.FC<CustomerListProps> = ({
  customers,
  onEditCustomer,
  onBlockCustomer,
  onUnblockCustomer,
}) => {
  if (customers.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow-md">
        <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
        <p className="text-gray-600">Try adjusting your search or add a new customer.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {customers.map((customer) => (
        <CustomerCard
          key={customer.id}
          customer={customer}
          onEdit={onEditCustomer}
          onBlock={onBlockCustomer}
          onUnblock={onUnblockCustomer}
        />
      ))}
    </div>
  );
};

export default CustomerList;