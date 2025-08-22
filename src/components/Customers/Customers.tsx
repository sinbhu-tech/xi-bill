// src/components/Customers/Customers.tsx
import React, { useState, useMemo } from 'react';
import { Plus, Download } from 'lucide-react';
import { CustomerFormData, CustomerUpdateData } from './types';
import { useCustomers, CustomerWithStats } from '../../hooks/Customers/useCustomers';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import CustomerStats from './CustomerStats';
import CustomerSearchBar from './CustomerSearchBar';
import CustomerList from './CustomerList';
import CustomerFormModal from './CustomerFormModal';
import BlockCustomerModal from './BlockCustomerModal';
import { exportToCsv } from '../../utils/exportToCsv';

const Customers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerWithStats | null>(null);
  const [customerToBlock, setCustomerToBlock] = useState<CustomerWithStats | null>(null);
  
  const { 
    customers, 
    stats,
    loading, 
    error, 
    addCustomer, 
    updateCustomer, 
    blockCustomer,
    unblockCustomer
  } = useCustomers();

  const filteredCustomers = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return customers;
    return customers.filter(c =>
      c.name.toLowerCase().includes(term) ||
      c.mobile.includes(term) ||
      c.email?.toLowerCase().includes(term)
    );
  }, [customers, searchTerm]);

  const handleExport = () => {
    if (customers.length === 0) return;
    const dataToExport = customers.map(c => ({
      Name: c.name,
      Mobile: c.mobile,
      Email: c.email,
      Type: c.customer_type,
      Tag: c.tag,
      TotalSpend: c.total_spend,
      Visits: c.visit_count,
      RewardPoints: c.total_reward_points,
      IsBlocked: c.is_blocked,
      JoinedDate: new Date(c.created_at).toLocaleDateString(),
    }));
    exportToCsv({ filename: 'customers_export.csv', data: dataToExport });
  };

  const openFormToAdd = () => {
    setEditingCustomer(null);
    setIsFormModalOpen(true);
  };

  const openFormToEdit = (customer: CustomerWithStats) => {
    setEditingCustomer(customer);
    setIsFormModalOpen(true);
  };

  const openBlockModal = (customer: CustomerWithStats) => {
    setCustomerToBlock(customer);
    setIsBlockModalOpen(true);
  };

  const handleFormSubmit = async (formData: CustomerFormData | CustomerUpdateData) => {
    if (editingCustomer) {
      await updateCustomer(editingCustomer.id, formData);
    } else {
      await addCustomer(formData as CustomerFormData);
    }
    setIsFormModalOpen(false);
    setEditingCustomer(null);
  };

  const handleBlockSubmit = async (reason: string) => {
    if (!customerToBlock) return;
    await blockCustomer(customerToBlock.id, reason);
    setIsBlockModalOpen(false);
    setCustomerToBlock(null);
  };

  const handleUnblock = async (customer: CustomerWithStats) => {
    if (window.confirm(`Are you sure you want to unblock ${customer.name}?`)) {
      await unblockCustomer(customer.id);
    }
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
        <div className="flex items-center gap-2">
          <Button onClick={handleExport} variant="outline" icon={<Download className="h-4 w-4" />}>Export</Button>
          <Button onClick={openFormToAdd} icon={<Plus className="h-4 w-4" />}>Add Customer</Button>
        </div>
      </div>

      <CustomerStats stats={stats} />
      
      <CustomerSearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />

      <CustomerList
        customers={filteredCustomers}
        onEditCustomer={openFormToEdit}
        onBlockCustomer={openBlockModal}
        onUnblockCustomer={handleUnblock}
      />

      {isFormModalOpen && (
        <CustomerFormModal
          isOpen={isFormModalOpen}
          onClose={() => { setIsFormModalOpen(false); setEditingCustomer(null); }}
          initialData={editingCustomer}
          onSubmit={handleFormSubmit}
        />
      )}

      {isBlockModalOpen && (
        <BlockCustomerModal
          isOpen={isBlockModalOpen}
          onClose={() => setIsBlockModalOpen(false)}
          customerName={customerToBlock?.name || ''}
          onSubmit={handleBlockSubmit}
        />
      )}
    </div>
  );
};

export default Customers;
