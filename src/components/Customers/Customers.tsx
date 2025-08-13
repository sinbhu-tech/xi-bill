import React, { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { CustomerFormData, CustomerUpdateData } from './types';
import { useCustomers, CustomerWithRewardPoints } from '../../hooks/Customers/useCustomers';
import { useNotification } from '../../context/NotificationContext';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import CustomerStats from './CustomerStats';
import CustomerSearchBar from './CustomerSearchBar';
import CustomerList from './CustomerList';
import CustomerFormModal from './CustomerFormModal';

const Customers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerWithRewardPoints | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  
  const { showNotification } = useNotification();

  const { 
    customers, 
    loading, 
    error, 
    addCustomer, 
    updateCustomer, 
    deactivateCustomer, 
    reactivateCustomer 
  } = useCustomers({ filterStatus });

  const filteredCustomers = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return customers;
    return customers.filter(c =>
      c.name.toLowerCase().includes(term) ||
      c.mobile.includes(term) ||
      c.email?.toLowerCase().includes(term)
    );
  }, [customers, searchTerm]);

  const handleAddSubmit = async (formData: CustomerFormData) => {
    try {
      await addCustomer(formData);
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(`Failed to add customer:`, err);
    }
  };

  const handleEditSubmit = async (formData: CustomerUpdateData) => {
    if (!editingCustomer) return;
    try {
      await updateCustomer(editingCustomer.id, formData);
      setIsModalOpen(false);
      setEditingCustomer(null);
    } catch (err: any) {
      // Notification handled in hook
    }
  };

  const handleDeactivate = async (customerId: string, customerName: string) => {
    if (window.confirm(`Are you sure you want to deactivate ${customerName}? They will be hidden from the POS.`)) {
      try {
        await deactivateCustomer(customerId);
      } catch (err: any) {
        console.error(`Failed to deactivate customer:`, err);
      }
    }
  };

  const handleReactivate = async (customerId: string, customerName: string) => {
    if (window.confirm(`Are you sure you want to reactivate ${customerName}?`)) {
      try {
        await reactivateCustomer(customerId);
      } catch (err: any) {
        console.error(`Failed to reactivate customer:`, err);
      }
    }
  };

  const openAddForm = () => {
    setEditingCustomer(null);
    setIsModalOpen(true);
  };

  const openEditForm = (customer: CustomerWithRewardPoints) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };
  
  if (loading) {
    return <div className="p-6 flex justify-center"><LoadingSpinner /></div>;
  }
  
  if (error) {
    return <div className="p-4 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Customer Management</h1>
        <Button onClick={openAddForm} icon={<Plus className="h-4 w-4" />}>
          Add Customer
        </Button>
      </div>

      <CustomerStats customers={customers} />
      
      <div className="flex flex-col md:flex-row gap-4">
        <CustomerSearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
        <div className="flex items-center space-x-2 bg-white p-2 rounded-lg shadow-md">
           <span className="text-sm font-medium text-gray-600">Show:</span>
           <Button variant={filterStatus === 'all' ? 'primary' : 'outline'} onClick={() => setFilterStatus('all')} size="sm">All</Button>
           <Button variant={filterStatus === 'active' ? 'primary' : 'outline'} onClick={() => setFilterStatus('active')} size="sm">Active</Button>
           <Button variant={filterStatus === 'inactive' ? 'primary' : 'outline'} onClick={() => setFilterStatus('inactive')} size="sm">Inactive</Button>
        </div>
      </div>

      <CustomerList
        customers={filteredCustomers}
        onEditCustomer={openEditForm}
        onDeactivateCustomer={handleDeactivate}
        onReactivateCustomer={handleReactivate}
      />

      {isModalOpen && (
        <CustomerFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initialData={editingCustomer}
          onSubmit={editingCustomer ? handleEditSubmit : handleAddSubmit}
        />
      )}
    </div>
  );
};

export default Customers;