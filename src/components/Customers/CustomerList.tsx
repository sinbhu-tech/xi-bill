import React from 'react';
import { Users as UsersIcon } from 'lucide-react';
import { CustomerWithRewardPoints } from '../../hooks/Customers/useCustomers';
import CustomerCard from './CustomerCard';

interface CustomerListProps {
  customers: CustomerWithRewardPoints[];
  onEditCustomer: (customer: CustomerWithRewardPoints) => void;
  onDeactivateCustomer: (customerId: string, customerName: string) => void;
  onReactivateCustomer: (customerId: string, customerName: string) => void;
}

const CustomerList: React.FC<CustomerListProps> = ({
  customers,
  onEditCustomer,
  onDeactivateCustomer,
  onReactivateCustomer,
}) => {
  if (customers.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow-md">
        <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
        <p className="text-gray-600">Try adjusting your filters or add a new customer.</p>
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
          onDeactivate={onDeactivateCustomer}
          onReactivate={onReactivateCustomer}
        />
      ))}
    </div>
  );
};

export default CustomerList;