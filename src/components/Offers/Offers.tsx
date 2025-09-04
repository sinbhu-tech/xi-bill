import React, { useState } from 'react';
import { Plus, Gift as GiftIcon, RefreshCw } from 'lucide-react'; // Import RefreshCw
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import Input from '../ui/Input';
import { useOffers, OfferFormData, OfferUpdateData, OfferWithProducts } from '../../hooks/offers/useOffers';
import OfferList from './OfferList';
import OfferFormModal from './OfferFormModal';

const Offers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState<OfferWithProducts | null>(null);

  const {
    offers,
    products,
    loading,
    error,
    addOffer,
    updateOffer,
    deleteOffer,
    refetch, // Get the refetch function from the hook
  } = useOffers({ searchTerm });

  const handleSubmit = async (formData: OfferFormData | OfferUpdateData) => {
    try {
      if (editingOffer) {
        await updateOffer(editingOffer.id, formData);
      } else {
        await addOffer(formData as OfferFormData);
      }
      setShowFormModal(false);
      setEditingOffer(null);
    } catch (err) {
      // Notifications are handled by the hook
    }
  };

  const handleDeleteOffer = async (offerId: string, offerName: string) => {
    if (window.confirm(`Are you sure you want to delete offer "${offerName}"?`)) {
      await deleteOffer(offerId);
    }
  };

  const openAddForm = () => {
    setEditingOffer(null);
    setShowFormModal(true);
  };

  const openEditForm = (offer: OfferWithProducts) => {
    setEditingOffer(offer);
    setShowFormModal(true);
  };

  if (loading) {
    return <div className="p-6 flex justify-center"><LoadingSpinner /></div>;
  }
  if (error) {
    return <div className="p-6 text-center text-red-600"><p>Error: {error}</p></div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Offers & Discounts</h1>
        {/* --- FIX: Add a refresh button --- */}
        <div className="flex items-center space-x-2">
          {/* <Button onClick={() => refetch()} variant="outline" size="icon" title="Refresh Data">
            <RefreshCw className="h-4 w-4" />
          </Button> */}
          <Button onClick={() => refetch()} icon={<RefreshCw size={16} />}>
            Refresh
          </Button>
          <Button onClick={openAddForm} icon={<Plus className="h-4 w-4" />}>Add Offer</Button>
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="relative">
          <GiftIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input id="offer-search" type="text" placeholder="Search offers..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10"/>
        </div>
      </div>
      <OfferList offers={offers} onEditOffer={openEditForm} onDeleteOffer={handleDeleteOffer} />
      {showFormModal && (
        <OfferFormModal
          isOpen={showFormModal}
          onClose={() => setShowFormModal(false)}
          initialData={editingOffer}
          products={products}
          onSubmit={handleSubmit}
          size="5xl" // Set the modal size
        />
      )}
    </div>
  );
};

export default Offers;
