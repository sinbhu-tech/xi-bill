import React from 'react';
import Modal from '../ui/Modal';
import OfferForm from './OfferForm';
import { Offer } from '../../types/common';
import { OfferFormData, OfferUpdateData } from '../../hooks/offers/useOffers';

interface OfferFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Offer | null;
  onSubmit: (formData: OfferFormData | OfferUpdateData) => void;
}

const OfferFormModal: React.FC<OfferFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSubmit,
}) => {
  const title = initialData ? 'Edit Offer' : 'Add New Offer';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <OfferForm
        initialData={initialData}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default OfferFormModal;