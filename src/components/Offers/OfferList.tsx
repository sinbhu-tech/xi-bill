// src/components/Offers/OfferList.tsx
import React from 'react';
import { Gift as GiftIcon, Edit, Trash2 } from 'lucide-react';
import { OfferWithProducts } from '../../hooks/offers/useOffers';
import Button from '../ui/Button';

interface OfferListProps {
  offers: OfferWithProducts[];
  onEditOffer: (offer: OfferWithProducts) => void;
  onDeleteOffer: (offerId: string, offerName: string) => void;
}

const OfferList: React.FC<OfferListProps> = ({ offers, onEditOffer, onDeleteOffer }) => {
  if (offers.length === 0) {
    return <div className="text-center py-12 bg-white rounded-lg shadow-md"><p>No offers found.</p></div>;
  }

  const getOfferValue = (offer: OfferWithProducts) => {
    switch (offer.offer_type) {
      case 'PERCENTAGE': return `${offer.value}%`;
      case 'FLAT_AMOUNT': return `₹${offer.value}`;
      case 'BOGO_X_Y': return `Buy ${offer.buy_quantity}, Get ${offer.get_quantity} Free`;
      case 'FLAT_OFF_X': return `Buy ${offer.buy_quantity}, Get ₹${offer.value} Off`;
      default: return 'N/A';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="table-header-gradient text-white">
          <tr>
            <th className="px-6 py-3 text-left text-s font-large text-white bold uppercase">Offer</th>
            <th className="px-6 py-3 text-left text-s font-large text-white bold uppercase">Details</th>
            <th className="px-6 py-3 text-left text-s font-large text-white bold uppercase">Applied To</th>
            <th className="px-6 py-3 text-left text-s font-large text-white bold uppercase">Status</th>
            <th className="px-6 py-3 text-right text-s font-large text-white bold uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {offers.map((offer) => (
            <tr key={offer.id}>
              <td className="px-6 py-4"><div className="font-medium">{offer.name}</div></td>
              <td className="px-6 py-4 text-sm">{getOfferValue(offer)}</td>
              <td className="px-6 py-4 text-sm">
                <div className="flex flex-wrap gap-1">
                  {offer.products.length > 0 ? offer.products.map(p => (
                    <span key={p.id} className="bg-gray-200 rounded-full px-2 py-1 text-xs">{p.name}</span>
                  )) : <span className="text-gray-500">All Products</span>}
                </div>
              </td>
              <td className="px-6 py-4"><span className={`px-2 py-1 text-xs rounded-full ${offer.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{offer.is_active ? 'Active' : 'Inactive'}</span></td>
              <td className="px-6 py-4 text-right">
                <Button variant="ghost" size="icon" onClick={() => onEditOffer(offer)}><Edit className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => onDeleteOffer(offer.id, offer.name)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OfferList;
