import React, { useState } from 'react';
import { Search, PlusCircle } from 'lucide-react';
import { ProductVariant } from '../../types/common';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface ProductVariantWithProduct extends ProductVariant {
  products: { name: string, price: number };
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
    (variant.sku && variant.sku.includes(searchTerm))
  );

  return (
    <div className="flex flex-col h-full">
      <div className="mb-3"> {/* Reduced mb */}
        <Input
          id="product-variant-search"
          type="text"
          placeholder="Search products..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          icon={<Search className="h-4 w-4 text-gray-400" />}
          className="pl-10 text-sm" 
        />
      </div>

      <div className="flex-1 overflow-y-auto pr-1"> {/* Reduced pr-2 to pr-1 */}
        {filteredVariants.length === 0 ? (
          <div className="text-center py-4 text-gray-500"> {/* Reduced py */}
            No products found.
          </div>
        ) : (
          <div className="space-y-1"> {/* Reduced space-y from 2 to 1 */}
            {filteredVariants.map((variant) => (
              <div
                key={variant.id}
                className="bg-white rounded-lg shadow-sm p-2 hover:bg-gray-100 transition-colors duration-150 flex items-center justify-between border border-gray-200" /* Reduced p, rounded */
              >
                <div className="flex-1 mr-2"> {/* Reduced mr */}
                  <p className="font-semibold text-gray-800 text-sm leading-tight">{variant.products.name}</p> {/* Reduced to text-sm */}
                  <p className="text-xs text-gray-600">
                    {variant.size} / {variant.color} {variant.sku && `(${variant.sku})`}
                  </p>
                  <p className={`text-xs font-medium ${variant.stock <= variant.low_stock_threshold ? 'text-red-600' : 'text-green-600'}`}> {/* Reduced to text-xs */}
                    Stock: {variant.stock} {variant.stock <= variant.low_stock_threshold && '(Low)'}
                  </p>
                </div>
                <div className="flex items-center space-x-1"> {/* Reduced space-x */}
                  <span className="font-bold text-purple-700 text-base">₹{variant.products.price.toLocaleString('en-IN')}</span> {/* Reduced to text-base */}
                  <Button
                    variant="primary" /* Changed to primary for more contrast */
                    size="sm"
                    icon={<PlusCircle className="h-4 w-4" />}
                    onClick={() => addProductVariantToCart(variant)}
                    disabled={variant.stock <= 0}
                    title={variant.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                    className="p-1.5" /* Reduced padding for button */
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductSelector;