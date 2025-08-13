import React from 'react';
import { Gift as GiftIcon, Edit, Trash2, Calendar } from 'lucide-react';
import { Offer } from '../../types/common';
import Button from '../ui/Button';

interface OfferListProps {
  offers: Offer[];
  onEditOffer: (offer: Offer) => void;
  onDeleteOffer: (offerId: string, offerName: string) => void;
}

const OfferList: React.FC<OfferListProps> = ({ offers, onEditOffer, onDeleteOffer }) => {
  if (offers.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl shadow-lg">
        <GiftIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No offers found</h3>
        <p className="text-gray-600 mb-4">
          Get started by adding your first offer.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Offer Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min Amount/Qty</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Validity</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {offers.map((offer) => (
            <tr key={offer.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{offer.name}</div>
                <div className="text-sm text-gray-500">{offer.description?.slice(0, 50)}{offer.description && offer.description.length > 50 ? '...' : ''}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {offer.type === 'percentage' ? 'Percentage Off' : offer.type === 'flat_amount' ? 'Flat Amount Off' : offer.type}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {offer.type === 'percentage' ? `${offer.value}%` : `₹${offer.value.toLocaleString('en-IN')}`}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {offer.min_amount > 0 ? `₹${offer.min_amount.toLocaleString('en-IN')}` : ''}
                {offer.min_quantity > 0 ? `${offer.min_quantity} Qty` : ''}
                {offer.min_amount === 0 && offer.min_quantity === 0 ? 'None' : ''}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                  <span>{new Date(offer.start_date).toLocaleDateString()} - {new Date(offer.end_date).toLocaleDateString()}</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  offer.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {offer.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Edit className="h-4 w-4" />}
                    onClick={() => onEditOffer(offer)}
                    title="Edit Offer"
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={<Trash2 className="h-4 w-4" />}
                    onClick={() => onDeleteOffer(offer.id, offer.name)}
                    title="Delete Offer"
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OfferList;