import React from 'react';
import Modal from '../ui/Modal'; // Reusable Modal component
import CustomerForm from './CustomerForm'; // CustomerForm component
import { Customer, CustomerFormData, CustomerUpdateData } from './types'; // Import module-specific types

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Customer | null;
  onSubmit: (formData: CustomerFormData | CustomerUpdateData) => void;
}

const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSubmit,
}) => {
  const title = initialData ? 'Edit Customer' : 'Add New Customer';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <CustomerForm
        initialData={initialData}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default CustomerFormModal;