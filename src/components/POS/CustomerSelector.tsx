import React, { useState, useEffect, useRef } from 'react';
import { Search, User, Plus, Gift } from 'lucide-react';
import { CustomerFormData } from '../../components/Customers/types';
import { useCustomers } from '../../hooks/Customers/useCustomers';
import { useNotification } from '../../context/NotificationContext';
import Input from '../ui/Input';
import Button from '../ui/Button';
import CustomerFormModal from '../../components/Customers/CustomerFormModal';
import { CustomerWithRewardPoints } from '../../hooks/pos/usePOS';

interface CustomerSelectorProps {
  customers: CustomerWithRewardPoints[];
  selectedCustomer: CustomerWithRewardPoints | null;
  setSelectedCustomer: (customer: CustomerWithRewardPoints | null) => void;
  setPointsToRedeem: (points: number) => void;
  clientId: string | null;
}

const CustomerSelector: React.FC<CustomerSelectorProps> = ({
  customers,
  selectedCustomer,
  setSelectedCustomer,
  setPointsToRedeem,
  clientId,
}) => {
  const { showNotification } = useNotification();
  const { addCustomer } = useCustomers({ clientId });

  const [searchTerm, setSearchTerm] = useState('');
  const [showCustomerList, setShowCustomerList] = useState(false);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [redeemInput, setRedeemInput] = useState('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!selectedCustomer) {
      setPointsToRedeem(0);
      setRedeemInput('');
    } else {
      setRedeemInput(selectedCustomer.totalRewardPoints > 0 ? selectedCustomer.totalRewardPoints.toString() : '0');
      // Do not auto-apply points here
    }
  }, [selectedCustomer, setPointsToRedeem]);

  const handleSelectCustomer = (customer: CustomerWithRewardPoints) => {
    setSelectedCustomer(customer);
    setSearchTerm(customer.mobile);
    setShowCustomerList(false);
  };

  const handleAddCustomerSubmit = async (formData: CustomerFormData) => {
    try {
      const newCustomer = await addCustomer(formData);
      showNotification('New customer added successfully!', 'success');
      setShowAddCustomerModal(false);
      handleSelectCustomer({ ...newCustomer, totalRewardPoints: 0, expiringPointsInNextMonth: [] });
    } catch (err: any) {
      showNotification(`Error: ${err.message}`, 'error');
    }
  };

  const handleRedeemPoints = () => {
    if (!selectedCustomer) return;
    const points = parseInt(redeemInput);
    if (isNaN(points) || points < 0 || points > selectedCustomer.totalRewardPoints) {
      showNotification(`Please enter a valid number up to ${selectedCustomer.totalRewardPoints}.`, 'error');
      setRedeemInput(selectedCustomer.totalRewardPoints.toString());
      setPointsToRedeem(0);
      return;
    }
    setPointsToRedeem(points);
    showNotification(`${points} points applied successfully.`, 'success');
  };

  const filteredCustomers = customers.filter(customer =>
    customer.mobile.includes(searchTerm)
  );

  return (
    <div className="relative mb-3">
      <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
      <div className="flex items-center space-x-2">
        <Input
          id="customer-search-pos"
          type="tel"
          placeholder="Search by 10-digit mobile..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setShowCustomerList(true)}
          className="flex-1"
        />
      </div>

      {selectedCustomer && (
        <div className="mt-2 p-2 bg-purple-50 rounded-md text-sm text-purple-800">
          <p><strong>{selectedCustomer.name}</strong> ({selectedCustomer.mobile})</p>
          <p>Available Points: <strong>{selectedCustomer.totalRewardPoints}</strong></p>
        </div>
      )}

      {/* --- FIX: Re-added the reward points redemption UI --- */}
      {selectedCustomer && selectedCustomer.totalRewardPoints > 0 && (
        <div className="mt-2 flex items-end space-x-2">
          <Input id="redeem-points" label="Redeem Points" type="number" value={redeemInput} onChange={(e) => setRedeemInput(e.target.value)} />
          <Button variant="secondary" size="sm" onClick={handleRedeemPoints}>Apply</Button>
        </div>
      )}

      {showCustomerList && searchTerm.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border rounded-md shadow-lg z-10 max-h-40 overflow-y-auto mt-1">
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map((customer) => (
              <div key={customer.id} className="p-2 hover:bg-gray-100 cursor-pointer" onMouseDown={() => handleSelectCustomer(customer)}>
                <p>{customer.name} - {customer.mobile}</p>
              </div>
            ))
          ) : (
            <div className="p-2 text-center text-gray-500 text-sm">
              No customer found.
              <Button variant="link" size="sm" icon={<Plus />} onClick={() => setShowAddCustomerModal(true)}>Add New Customer</Button>
            </div>
          )}
        </div>
      )}

      {showAddCustomerModal && (
        <CustomerFormModal
          isOpen={showAddCustomerModal}
          onClose={() => setShowAddCustomerModal(false)}
          initialData={null}
          // --- FIX: Pass the searched number to pre-fill the form ---
          initialMobile={/^\d{10}$/.test(searchTerm) ? searchTerm : ''}
          onSubmit={handleAddCustomerSubmit}
        />
      )}
    </div>
  );
};

export default CustomerSelector;
