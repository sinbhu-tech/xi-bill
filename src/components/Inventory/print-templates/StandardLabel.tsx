import React from 'react';
import { ProductVariant, Product } from '../../../types/common';
import Barcode from '../../ui/BarCode';

interface StandardLabelProps {
  product: Product;
  variant: ProductVariant;
}

// MODIFIED: Wrapped the component with React.forwardRef
const StandardLabel = React.forwardRef<HTMLDivElement, StandardLabelProps>(({ product, variant }, ref) => {
  return (
    // The ref is now attached to this div
    <div ref={ref} className="p-2 border border-dashed border-gray-400 text-center break-words w-[200px] h-[100px] flex flex-col justify-center items-center">
      <p className="font-bold text-sm leading-tight">{product.name}</p>
      <p className="text-xs mb-1">{variant.size} / {variant.color}</p>
      <Barcode value={variant.barcode || ''} height={30} width={1.2} fontSize={12} />
      <p className="font-bold text-base mt-1">₹{product.price.toFixed(2)}</p>
    </div>
  );
});

export default StandardLabel;