// src/components/POS/ProductSelector.tsx
import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { ProductVariant } from '../../types/common';
import Input from '../ui/Input';

interface ProductVariantWithProduct extends ProductVariant {
  products: { id: string, name: string, price: number };
}

interface ProductSelectorProps {
  productVariants: ProductVariantWithProduct[];
  addProductVariantToCart: (variant: ProductVariantWithProduct) => void;
}

const ProductSelector: React.FC<ProductSelectorProps> = ({ productVariants, addProductVariantToCart }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredVariants = productVariants.filter(variant =>
    variant.products.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    variant.size.toLowerCase().includes(searchTerm.toLowerCase()) ||
    variant.color.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (variant.barcode && variant.barcode.includes(searchTerm)) ||
    (variant.sku && variant.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {filteredVariants.map((variant) => (
              <div
                key={variant.id}
                onClick={() => variant.stock > 0 && addProductVariantToCart(variant)}
                className={`p-2 rounded-lg border cursor-pointer transition-all ${variant.stock > 0 ? 'hover:border-purple-500 hover:shadow-md' : 'opacity-50 cursor-not-allowed bg-gray-100'}`}
              >
                <p className="font-semibold text-gray-800 text-sm leading-tight">{variant.products.name}</p>
                <p className="text-xs text-gray-600">{variant.size} / {variant.color}</p>
                <p className={`text-xs font-medium ${variant.stock <= variant.low_stock_threshold ? 'text-red-600' : 'text-green-600'}`}>
                  Stock: {variant.stock}
                </p>
                <p className="font-bold text-purple-700 text-base mt-1">₹{variant.products.price.toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductSelector;
