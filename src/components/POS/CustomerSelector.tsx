// src/components/POS/CustomerSelector.tsx
import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import Input from '../ui/Input';
import Button from '../ui/Button';
import CustomerFormModal from '../Customers/CustomerFormModal';
import { useCustomers } from '../../hooks/Customers/useCustomers';
import { CustomerFormData } from '../Customers/types';
import { CustomerWithRewardPoints } from '../../hooks/pos/usePOS';

interface CustomerSelectorProps {
  customers: CustomerWithRewardPoints[];
  selectedCustomer: CustomerWithRewardPoints | null;
  setSelectedCustomer: (customer: CustomerWithRewardPoints | null) => void;
  pointsToRedeem: number; // For knowing when to show "Remove" button
  setPointsToRedeem: (points: number) => void;
  clientId: string | null;
  clearSearch: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

const CustomerSelector: React.FC<CustomerSelectorProps> = ({
  customers, selectedCustomer, setSelectedCustomer, pointsToRedeem, setPointsToRedeem, clientId,
  clearSearch, searchTerm, setSearchTerm
}) => {
  const { showNotification } = useNotification();
  const { addCustomer } = useCustomers();

  const [showCustomerList, setShowCustomerList] = useState(false);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [redeemInput, setRedeemInput] = useState('');

  useEffect(() => {
    if (!selectedCustomer) {
      setPointsToRedeem(0);
      setRedeemInput('');
    }
  }, [selectedCustomer, setPointsToRedeem]);
  
  const handleSelectCustomer = (customer: CustomerWithRewardPoints) => {
    setSelectedCustomer(customer);
    setSearchTerm(customer.mobile);
    setShowCustomerList(false);
    // --- FEATURE 2: Auto-populate redeem input with max points ---
    if (customer.totalRewardPoints > 0) {
      setRedeemInput(String(customer.totalRewardPoints));
    } else {
      setRedeemInput('');
    }
  };
  
  const handleAddCustomerSubmit = async (formData: CustomerFormData) => {
    try {
      const newCustomerData = await addCustomer(formData);
      if (newCustomerData) {
        showNotification('New customer added successfully!', 'success');
        setShowAddCustomerModal(false);
        handleSelectCustomer({ ...newCustomerData, totalRewardPoints: 0, expiringPointsInNextMonth: [] });
      }
    } catch (err: any) {
      console.error(`Error adding customer from POS: ${err.message}`);
    }
  };
  
  const handleOpenAddCustomerModal = () => {
    if (/^\d{10}$/.test(searchTerm)) {
      setShowAddCustomerModal(true);
    } else {
      showNotification('Please enter a valid 10-digit mobile number to add a new customer.', 'error');
    }
  };

  const handleRedeemPoints = () => {
    if (!selectedCustomer) return;
    const pointsToApply = parseInt(redeemInput);
    if (isNaN(pointsToApply) || pointsToApply < 0 || pointsToApply > selectedCustomer.totalRewardPoints) {
      showNotification(`Please enter a valid number up to ${selectedCustomer.totalRewardPoints}.`, 'error');
      setRedeemInput(String(selectedCustomer.totalRewardPoints));
      setPointsToRedeem(0);
      return;
    }
    setPointsToRedeem(pointsToApply);
    showNotification(`${pointsToApply} points applied successfully.`, 'success');
  };

  // --- FEATURE 3: Function to remove applied points ---
  const handleRemovePoints = () => {
    setPointsToRedeem(0);
    if (selectedCustomer) {
      setRedeemInput(String(selectedCustomer.totalRewardPoints));
    }
    showNotification('Redeemed points removed.', 'info');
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
          autoComplete="off"
        />
      </div>

      {selectedCustomer && (
        <div className="mt-2 p-2 bg-purple-50 rounded-md text-sm text-purple-800">
          <p><strong>{selectedCustomer.name}</strong> ({selectedCustomer.mobile})</p>
          <p>Available Points: <strong>{selectedCustomer.totalRewardPoints}</strong></p>
        </div>
      )}

      {selectedCustomer && selectedCustomer.totalRewardPoints > 0 && (
        <div className="mt-2 flex items-end space-x-2">
          <Input id="redeem-points" label="Redeem Points" type="number" value={redeemInput} onChange={(e) => setRedeemInput(e.target.value)} />
          {/* --- FEATURE 3: Conditionally render Apply/Remove button --- */}
          {pointsToRedeem > 0 ? (
            <Button variant="danger" size="sm" onClick={handleRemovePoints}>Remove</Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={handleRedeemPoints}>Apply</Button>
          )}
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
              <Button variant="link" size="sm" icon={<Plus />} onClick={handleOpenAddCustomerModal}>Add New Customer</Button>
            </div>
          )}
        </div>
      )}

      {showAddCustomerModal && (
        <CustomerFormModal
          isOpen={showAddCustomerModal}
          onClose={() => setShowAddCustomerModal(false)}
          initialMobile={searchTerm}
          onSubmit={handleAddCustomerSubmit}
        />
      )}
    </div>
  );
};

export default CustomerSelector;