import React, { useState } from 'react';
import { Gift, Tag } from 'lucide-react';
import { Offer } from '../../types/common';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface OfferSelectorProps {
  offers: Offer[];
  appliedOffer: Offer | null;
  setAppliedOffer: (offer: Offer | null) => void;
}

const OfferSelector: React.FC<OfferSelectorProps> = ({ offers, appliedOffer, setAppliedOffer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showOfferList, setShowOfferList] = useState(false);

  // Filter active offers that are currently valid
  const activeValidOffers = offers.filter(offer =>
    offer.is_active &&
    new Date(offer.start_date) <= new Date() &&
    new Date(offer.end_date) >= new Date() &&
    (offer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
     (offer.description && offer.description.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  const handleSelectOffer = (offer: Offer) => {
    setAppliedOffer(offer);
    setSearchTerm(offer.name);
    setShowOfferList(false);
  };

  const handleClearOffer = () => {
    setAppliedOffer(null);
    setSearchTerm('');
  };

  return (
    <div className="relative mb-3">
      <label className="block text-sm font-medium text-gray-700 mb-1">Apply Offer</label>
      <div className="flex items-center space-x-2">
        <Input
          id="offer-search-pos"
          type="text"
          placeholder="Search or select offer..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowOfferList(true);
            setAppliedOffer(null); // Clear applied offer when typing
          }}
          onFocus={() => setShowOfferList(true)}
          className="flex-1 pl-10 text-sm"
          icon={<Tag className="h-4 w-4 text-gray-400" />}
        />
        {appliedOffer && (
          <Button variant="outline" size="sm" onClick={handleClearOffer} className="p-1.5">
            Clear
          </Button>
        )}
      </div>

      {appliedOffer && (
        <div className="mt-2 p-2 bg-green-50 rounded-md flex items-center space-x-2 text-sm text-green-800">
          <Gift className="h-4 w-4" />
          <span>{appliedOffer.name} ({appliedOffer.type === 'percentage' ? `${appliedOffer.value}%` : `₹${appliedOffer.value}`})</span>
        </div>
      )}

      {showOfferList && searchTerm.length > 0 && activeValidOffers.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-40 overflow-y-auto mt-1">
          {activeValidOffers.map((offer) => (
            <div
              key={offer.id}
              className="p-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between space-x-2 text-sm"
              onClick={() => handleSelectOffer(offer)}
            >
              <div className="flex items-center space-x-2">
                <Tag className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="font-medium text-gray-800">{offer.name}</p>
                  <p className="text-xs text-gray-600">
                    {offer.type === 'percentage' ? `${offer.value}%` : `₹${offer.value}`} off
                    {offer.min_amount > 0 && ` (Min ₹${offer.min_amount})`}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {showOfferList && searchTerm.length > 0 && activeValidOffers.length === 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md shadow-lg z-10 p-2 mt-1 text-gray-500 text-sm">
          No matching active offers.
        </div>
      )}
    </div>
  );
};

export default OfferSelector;