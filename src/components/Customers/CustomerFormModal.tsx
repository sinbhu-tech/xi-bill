import React from 'react';
import Modal from '../ui/Modal';
import CustomerForm from './CustomerForm';
import { Customer, CustomerFormData, CustomerUpdateData } from './types';

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Customer | null;
  initialMobile?: string; // Added prop for POS flow
  onSubmit: (formData: CustomerFormData | CustomerUpdateData) => void;
}

const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  initialMobile,
  onSubmit,
}) => {
  const title = initialData ? 'Edit Customer' : 'Add New Customer';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <CustomerForm
        initialData={initialData}
        initialMobile={initialMobile}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default CustomerFormModal;