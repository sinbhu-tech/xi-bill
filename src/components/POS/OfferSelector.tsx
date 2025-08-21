import React, { useMemo } from 'react';
import { Offer } from '../../types/common';
import { CartItem } from '../../hooks/pos/usePOS';

interface OfferSelectorProps {
  offers: Offer[];
  appliedOffer: Offer | null;
  setAppliedOffer: (offer: Offer | null) => void;
  cart: CartItem[];
  subtotal: number;
}

const OfferSelector: React.FC<OfferSelectorProps> = ({ offers, appliedOffer, setAppliedOffer, cart, subtotal }) => {
  
  // --- FIX: Filter for GENERAL offers only ---
  const availableGeneralOffers = useMemo(() => {
    return offers.filter(offer => {
      const isActive = offer.is_active && new Date(offer.start_date) <= new Date() && new Date(offer.end_date) >= new Date();
      // Only show active, general offers
      return isActive && offer.application_scope === 'GENERAL';
    });
  }, [offers]);

  return (
    <div className="mb-4">
      <label htmlFor="offer-select" className="block text-sm font-medium text-gray-700 mb-1">Apply General Offer</label>
      <select
        id="offer-select"
        value={appliedOffer?.id || ''}
        onChange={(e) => {
          const offer = availableGeneralOffers.find(o => o.id === e.target.value) || null;
          setAppliedOffer(offer);
        }}
        className="w-full p-2 border rounded-md text-sm"
        disabled={cart.length === 0}
      >
        <option value="">No General Offer</option>
        {availableGeneralOffers.map(offer => (
          <option key={offer.id} value={offer.id}>{offer.name}</option>
        ))}
      </select>
    </div>
  );
};

export default OfferSelector;
