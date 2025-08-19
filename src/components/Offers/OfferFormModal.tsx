// src/components/Offers/OfferFormModal.tsx
import React from 'react';
import Modal from '../ui/Modal';
import OfferForm from './OfferForm';
import { OfferWithProducts, OfferFormData, OfferUpdateData } from '../../hooks/offers/useOffers';
import { Product } from '../../types/common';

interface OfferFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: OfferWithProducts | null;
  products: Pick<Product, 'id' | 'name'>[];
  onSubmit: (formData: OfferFormData | OfferUpdateData) => void;
}

const OfferFormModal: React.FC<OfferFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  products,
  onSubmit,
}) => {
  const title = initialData ? 'Edit Offer' : 'Add New Offer';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="5xl">
      <OfferForm
        initialData={initialData}
        products={products}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default OfferFormModal;
