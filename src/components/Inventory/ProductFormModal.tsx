import React from 'react';
import Modal from '../ui/Modal';
import ProductForm from './ProductForm';
import { Product } from '../../types/common'; // Only Product type needed
import { ProductFormData, ProductUpdateData } from '../../hooks/inventory/useInventory';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Product | null; // Initial data for base product
  onSubmit: (formData: ProductFormData | ProductUpdateData) => void; // No variants passed here
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSubmit,
}) => {
  const title = initialData ? 'Edit Product Details' : 'Add New Product'; // Updated title

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <ProductForm
        initialData={initialData}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default ProductFormModal;