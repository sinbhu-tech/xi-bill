import React, { useState, useMemo } from 'react';
import { Search, Tag } from 'lucide-react';
import { ProductVariant, Offer } from '../../types/common';
import Input from '../ui/Input';

interface ProductVariantWithFullProduct extends ProductVariant {
  products: { id: string, name: string, price: number };
  applicableOffers?: Offer[];
}

interface ProductSelectorProps {
  productVariants: ProductVariantWithFullProduct[];
  addProductVariantToCart: (variant: ProductVariantWithFullProduct) => void;
}

const ProductSelector: React.FC<ProductSelectorProps> = ({ productVariants, addProductVariantToCart }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredVariants = useMemo(() => productVariants.filter(variant =>
    variant.products.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    variant.size.toLowerCase().includes(searchTerm.toLowerCase()) ||
    variant.color.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (variant.barcode && variant.barcode.includes(searchTerm)) ||
    (variant.sku && variant.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  ), [productVariants, searchTerm]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-3">
        <Input
          id="product-variant-search"
          type="text"
          placeholder="Search by name, SKU, or barcode..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          icon={<Search className="h-4 w-4 text-gray-400" />}
          className="pl-10 text-sm" 
        />
      </div>
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredVariants.length === 0 ? (
          <div className="text-center py-4 text-gray-500">No products found.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {filteredVariants.map((variant) => {
              const hasOffer = variant.applicableOffers && variant.applicableOffers.length > 0;
              // Create the tooltip text listing the offers
              const offerTooltipText = hasOffer
                ? variant.applicableOffers?.map(o => o.name).join(', ')
                : 'No offers available';
              
              return (
                <div
                  key={variant.id}
                  onClick={() => variant.stock > 0 && addProductVariantToCart(variant)}
                  className={`p-3 rounded-xl border-2 transition-all relative overflow-hidden group ${
                    variant.stock > 0
                      ? 'cursor-pointer hover:border-purple-500 hover:shadow-lg hover:-translate-y-1'
                      : 'opacity-50 cursor-not-allowed bg-gray-100'
                  } ${hasOffer ? 'border-green-400' : 'border-gray-200'}`}
                >
                  {hasOffer && (
                    <div 
                      className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-bl-lg flex items-center gap-1 z-10"
                      title={offerTooltipText} // Simple browser tooltip
                    >
                      <Tag size={12}/> OFFER
                    </div>
                  )}
                  <p className="font-bold text-gray-800 text-sm leading-tight truncate">{variant.products.name}</p>
                  <p className="text-xs text-gray-500">{variant.size} / {variant.color}</p>
                  <div className="flex justify-between items-end mt-2">
                    <p className={`text-xs font-medium ${variant.stock <= variant.low_stock_threshold ? 'text-red-600' : 'text-green-600'}`}>
                      Stock: {variant.stock}
                    </p>
                    <p className="font-extrabold text-purple-700 text-base">₹{variant.products.price.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductSelector;