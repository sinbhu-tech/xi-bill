import React, { useState } from 'react';
import { Plus, Gift as GiftIcon } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import Input from '../ui/Input';
import { useOffers, OfferFormData, OfferUpdateData } from '../../hooks/offers/useOffers';
import OfferList from './OfferList';
import OfferFormModal from './OfferFormModal';
import { Offer } from '../../types/common';

const Offers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);

  // The hook is now self-sufficient and gets the client_id automatically.
  const {
    offers,
    loading,
    error,
    addOffer,
    updateOffer,
    deleteOffer,
    refetch,
  } = useOffers({ searchTerm });

  const handleAddSubmit = async (formData: OfferFormData) => {
    try {
      await addOffer(formData);
      setShowFormModal(false);
    } catch (err) {
      // Notification is handled by the hook
    }
  };

  const handleEditSubmit = async (formData: OfferUpdateData) => {
    if (!editingOffer) return;
    try {
      await updateOffer(editingOffer.id, formData);
      setShowFormModal(false);
      setEditingOffer(null);
    } catch (err) {
      // Notification is handled by the hook
    }
  };

  const handleDeleteOffer = async (offerId: string, offerName: string) => {
    if (window.confirm(`Are you sure you want to delete offer "${offerName}"? This action cannot be undone.`)) {
      try {
        await deleteOffer(offerId);
      } catch (err) {
        // Notification is handled by the hook
      }
    }
  };

  const openAddForm = () => {
    setEditingOffer(null);
    setShowFormModal(true);
  };

  const openEditForm = (offer: Offer) => {
    setEditingOffer(offer);
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    setEditingOffer(null);
  };

  if (loading) {
    return <div className="p-6 flex justify-center"><LoadingSpinner /></div>;
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        <p>Error loading offers: {error}</p>
        <Button onClick={refetch} className="mt-4">Try Again</Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Offers & Discounts</h1>
        <Button onClick={openAddForm} icon={<Plus className="h-4 w-4" />}>
          Add Offer
        </Button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-lg">
        <div className="relative">
          <GiftIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            id="offer-search"
            type="text"
            placeholder="Search offers by name, description, or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <OfferList
        offers={offers}
        onEditOffer={openEditForm}
        onDeleteOffer={handleDeleteOffer}
      />

      {showFormModal && (
        <OfferFormModal
          isOpen={showFormModal}
          onClose={closeFormModal}
          initialData={editingOffer}
          onSubmit={editingOffer ? handleEditSubmit : handleAddSubmit}
        />
      )}
    </div>
  );
};

export default Offers;