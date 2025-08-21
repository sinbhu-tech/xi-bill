import React, { useState } from 'react';
import { Info, Loader2, Tag, X } from 'lucide-react';
import { ProductWithVariants } from '../../hooks/inventory/useInventory';
import { usePermissions } from '../../hooks/auth/usePermissions';
import { supabase } from '../../lib/supabase';

interface ProductInfoPopoverProps {
  product: ProductWithVariants;
}

interface OfferInfo {
  name: string;
  offer_type: string;
  value: number;
  buy_quantity: number;
  get_quantity: number;
}

const ProductInfoPopover: React.FC<ProductInfoPopoverProps> = ({ product }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [offers, setOffers] = useState<OfferInfo[]>([]);
  const { hasPermission } = usePermissions();

  const canViewSensitivePrices = hasPermission('product:view_cost_price') || hasPermission('product:view_wholesale_price');

  const getOfferValue = (offer: OfferInfo) => {
    switch (offer.offer_type) {
      case 'PERCENTAGE': return `${offer.value}% Off`;
      case 'FLAT_AMOUNT': return `₹${offer.value} Off`;
      case 'BOGO_X_Y': return `Buy ${offer.buy_quantity}, Get ${offer.get_quantity} Free`;
      case 'FLAT_OFF_X': return `Buy ${offer.buy_quantity}, Get ₹${offer.value} Off`;
      default: return 'Discount';
    }
  };

  const handleIconClick = async () => {
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    setIsOpen(true);
    setIsLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_product_offers', { p_product_id: product.id });
      if (error) throw error;
      setOffers(data || []);
    } catch (error) {
      console.error("Error fetching product offers:", error);
      setOffers([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative inline-flex">
      <button onClick={handleIconClick} className="ml-2 text-gray-400 hover:text-gray-600">
        <Info size={16} />
      </button>
      {isOpen && (
        <div className="absolute z-10 w-64 p-3 bg-white border border-gray-200 rounded-lg shadow-lg -top-2 left-full ml-2">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-bold text-sm">{product.name}</h4>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
          </div>
          <div className="space-y-2 text-xs">
            {canViewSensitivePrices && (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-500">Cost Price:</span>
                  <span className="font-medium">₹{product.cost_price?.toLocaleString('en-IN') ?? 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Wholesale Price:</span>
                  <span className="font-medium">₹{product.wholesale_price?.toLocaleString('en-IN') ?? 'N/A'}</span>
                </div>
                <hr />
              </>
            )}
            <div>
              <h5 className="font-semibold mb-1 flex items-center"><Tag size={12} className="mr-1" /> Active Discounts</h5>
              {isLoading ? (
                <div className="flex items-center text-gray-500"><Loader2 size={14} className="animate-spin mr-2" />Loading...</div>
              ) : offers.length > 0 ? (
                <ul className="list-disc list-inside space-y-1">
                  {offers.map((offer, index) => (
                    <li key={index}>
                      <strong>{offer.name}:</strong> {getOfferValue(offer)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No active discounts.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductInfoPopover;
