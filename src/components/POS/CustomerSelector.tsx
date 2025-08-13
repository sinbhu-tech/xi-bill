import React, { useState, useEffect, useRef } from 'react';
import { Search, User, Plus, Gift } from 'lucide-react';
import { CustomerFormData } from '../../components/Customers/types';
import { useCustomers } from '../../hooks/Customers/useCustomers'; // Corrected path assumption
import { useNotification } from '../../context/NotificationContext';
import Input from '../ui/Input';
import Button from '../ui/Button';
import CustomerFormModal from '../../components/Customers/CustomerFormModal';

// This is the full type from the useCustomers hook
export interface CustomerWithRewardPoints extends Customer {
  totalRewardPoints: number;
  expiringPointsInNextMonth: { points: number; expiryDate: string }[];
}

interface CustomerSelectorProps {
  customers: CustomerWithRewardPoints[];
  selectedCustomer: CustomerWithRewardPoints | null;
  setSelectedCustomer: (customer: CustomerWithRewardPoints | null) => void;
  setPointsToRedeem: (points: number) => void;
  clientId: string | null; // Allow null
}

const CustomerSelector: React.FC<CustomerSelectorProps> = ({
  customers,
  selectedCustomer,
  setSelectedCustomer,
  setPointsToRedeem,
  clientId,
}) => {
  const { showNotification } = useNotification();
  // --- FIX APPLIED HERE ---
  // The hook is now called with the clientId string directly, not an object.
  const { addCustomer, refetch: refetchCustomersList } = useCustomers(clientId);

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
        setRedeemInput(selectedCustomer.totalRewardPoints > 0 ? selectedCustomer.totalRewardPoints.toString() : '');
        setPointsToRedeem(selectedCustomer.totalRewardPoints);
    }
  }, [selectedCustomer, setPointsToRedeem]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleSelectCustomer = (customer: CustomerWithRewardPoints) => {
    setSelectedCustomer(customer);
    setSearchTerm(customer.name);
    setShowCustomerList(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  const handleClearSelection = () => {
    setSelectedCustomer(null);
    setSearchTerm('');
  };

  const handleAddCustomerSubmit = async (formData: CustomerFormData) => {
    try {
      const newCustomer = await addCustomer(formData);
      showNotification('New customer added successfully!', 'success');
      setShowAddCustomerModal(false);
      if (newCustomer) {
        const newCustomerWithPoints: CustomerWithRewardPoints = {
            ...newCustomer,
            totalRewardPoints: 0,
            expiringPointsInNextMonth: [],
        };
        setSelectedCustomer(newCustomerWithPoints);
        setSearchTerm(newCustomer.name);
        refetchCustomersList();
      }
    } catch (err: any) {
      showNotification(`Error adding new customer: ${err.message || 'Unknown error'}`, 'error');
    }
  };

  const handleRedeemPoints = () => {
    if (!selectedCustomer) {
      showNotification('Please select a customer first.', 'info');
      return;
    }
    const points = parseInt(redeemInput);
    if (isNaN(points) || points < 0) {
      showNotification('Please enter a valid number of points.', 'error');
      setRedeemInput('0');
      setPointsToRedeem(0);
      return;
    }
    if (points > selectedCustomer.totalRewardPoints) {
      showNotification(`You can only redeem up to ${selectedCustomer.totalRewardPoints} points.`, 'error');
      setRedeemInput(selectedCustomer.totalRewardPoints.toString());
      setPointsToRedeem(selectedCustomer.totalRewardPoints);
      return;
    }
    setPointsToRedeem(points);
    showNotification(`Successfully applied ${points} points.`, 'success');
  };

  const handleFocus = () => {
    setShowCustomerList(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  const handleBlur = () => {
    timeoutRef.current = setTimeout(() => {
      setShowCustomerList(false);
    }, 200);
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.mobile.includes(searchTerm)
  );


  return (
    <div className="relative mb-3">
      <label className="block text-sm font-medium text-gray-700 mb-1">Select Customer *</label>
      <div className="flex items-center space-x-2">
        <Input
          id="customer-search-pos"
          type="text"
          placeholder="Search customer by name or mobile..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowCustomerList(true);
            if(selectedCustomer) setSelectedCustomer(null);
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className="flex-1 pl-10 text-sm"
        />
        {selectedCustomer && (
          <Button variant="outline" size="sm" onClick={handleClearSelection} className="p-1.5">
            Clear
          </Button>
        )}
      </div>

      {selectedCustomer && (
        <div className="mt-2 p-2 bg-purple-50 rounded-md flex items-center justify-between text-sm text-purple-800">
          <div className="flex items-center space-x-2">
            <User className="h-4 w-4" />
            <span>{selectedCustomer.name} ({selectedCustomer.mobile})</span>
          </div>
          <div className="flex items-center space-x-1">
            <Gift className="h-4 w-4 text-indigo-600" />
            <span className="font-bold">{selectedCustomer.totalRewardPoints} pts</span>
          </div>
        </div>
      )}

      {selectedCustomer && selectedCustomer.totalRewardPoints > 0 && (
        <div className="mt-2 flex items-end space-x-2">
          <div className="flex-1">
            <Input
              id="redeem-points"
              label="Redeem Points"
              type="number"
              value={redeemInput}
              onChange={(e) => setRedeemInput(e.target.value)}
              min="0"
              max={selectedCustomer.totalRewardPoints}
              className="w-full text-sm"
              placeholder={`Max: ${selectedCustomer.totalRewardPoints}`}
            />
          </div>
          <Button variant="secondary" size="sm" onClick={handleRedeemPoints} disabled={parseInt(redeemInput) === 0 || isNaN(parseInt(redeemInput))} className="p-1.5">
            Apply
          </Button>
        </div>
      )}

      {showCustomerList && searchTerm.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-40 overflow-y-auto mt-1">
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map((customer) => (
              <div
                key={customer.id}
                className="p-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between space-x-2 text-sm"
                onMouseDown={() => handleSelectCustomer(customer)}
              >
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-800">{customer.name}</p>
                    <p className="text-xs text-gray-600">{customer.mobile}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <Gift className="h-4 w-4 text-indigo-600" />
                  <span className="font-bold">{customer.totalRewardPoints} pts</span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-2 text-center text-gray-500 text-sm">
              No matching customers found.
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="h-4 w-4" />}
                onClick={() => { setShowAddCustomerModal(true); setShowCustomerList(false); }}
                className="mt-2 w-full p-1.5"
              >
                Add New Customer
              </Button>
            </div>
          )}
        </div>
      )}

      {showAddCustomerModal && (
        <CustomerFormModal
          isOpen={showAddCustomerModal}
          onClose={() => setShowAddCustomerModal(false)}
          initialData={null}
          onSubmit={handleAddCustomerSubmit}
        />
      )}
    </div>
  );
};

export default CustomerSelector;