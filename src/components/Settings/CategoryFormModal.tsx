// src/components/Settings/CategoryFormModal.tsx

import React from 'react';
import Modal from '../ui/Modal';
import CategoryForm from './CategoryForm';
import { Category } from '../../hooks/categories/useCategories';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => void;
  initialData?: Category | null;
}

const CategoryFormModal: React.FC<CategoryFormModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const title = initialData ? 'Edit Category' : 'Add New Category';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <CategoryForm 
        onSubmit={onSubmit} 
        onCancel={onClose} 
        initialData={initialData} 
      />
    </Modal>
  );
};

export default CategoryFormModal;

