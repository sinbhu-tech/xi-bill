import React from 'react';
import Modal from '../ui/Modal';
import VariantForm from './VariantForm';
import { ProductVariant } from '../../types/common';

type VariantFormData = Partial<Omit<ProductVariant, 'id' | 'client_id' | 'product_id' | 'created_at' | 'updated_at'>>;

interface VariantFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: ProductVariant | null;
  onSubmit: (formData: VariantFormData) => void;
}

const VariantFormModal: React.FC<VariantFormModalProps> = ({ isOpen, onClose, initialData, onSubmit }) => {
  const title = initialData ? 'Edit Variant' : 'Add New Variant';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <VariantForm
        initialData={initialData}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default VariantFormModal;