import React, { useState, useEffect, useCallback } from 'react';
import { ProductVariant } from '../../types/common';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { generateBarcode } from '../../utils/barcodeGenerator';

type VariantFormData = Partial<Omit<ProductVariant, 'id' | 'client_id' | 'product_id' | 'created_at' | 'updated_at'>>;

interface VariantFormProps {
  initialData?: ProductVariant | null;
  onSubmit: (formData: VariantFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  productName: string;
}

const VariantForm: React.FC<VariantFormProps> = ({ initialData, onSubmit, onCancel, isSubmitting, productName }) => {
  // MODIFIED: Removed 'Free' as the default value for size
  const [size, setSize] = useState(initialData?.size.toString() || '');
  const [color, setColor] = useState(initialData?.color || '');
  const [sku, setSku] = useState(initialData?.sku || '');
  const [barcode, setBarcode] = useState(initialData?.barcode || '');
  const [stock, setStock] = useState(initialData?.stock.toString() || '10');
  const [lowStockThreshold, setLowStockThreshold] = useState(initialData?.low_stock_threshold.toString() || '10');
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  const handleGenerateSku = useCallback(() => {
    const namePart = productName.substring(0, 5).toUpperCase().replace(/\s/g, '');
    const sizePart = size.substring(0, 2).toUpperCase();
    const colorPart = color.substring(0, 3).toUpperCase();
    const randomPart = Math.floor(100 + Math.random() * 900);
    setSku(`${namePart}-${sizePart}-${colorPart}-${randomPart}`);
  }, [productName, size, color]);

  const handleGenerateBarcode = useCallback(() => {
    setBarcode(generateBarcode());
  }, []);

  useEffect(() => {
    if (!initialData) {
      handleGenerateSku();
      handleGenerateBarcode();
    }
  }, [initialData, handleGenerateSku, handleGenerateBarcode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      size: size || 'Free', // Keep 'Free' as a fallback if the user leaves it empty
      color,
      sku: sku || null,
      barcode: barcode || null,
      stock: parseInt(stock, 10),
      low_stock_threshold: parseInt(lowStockThreshold, 10),
      is_active: isActive,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input id="variant-size" label="Size" value={size} onChange={(e) => setSize(e.target.value)} />
        <Input id="variant-color" label="Color *" value={color} onChange={(e) => setColor(e.target.value)} required />
      </div>
      
      <div className="flex items-end space-x-2">
        <Input id="variant-sku" label="SKU" value={sku} onChange={(e) => setSku(e.target.value)} className="flex-grow" />
        <Button type="button" variant="secondary" onClick={handleGenerateSku}>Generate</Button>
      </div>

      <div className="flex items-end space-x-2">
        <Input id="variant-barcode" label="Barcode" value={barcode} onChange={(e) => setBarcode(e.target.value)} className="flex-grow"/>
        <Button type="button" variant="secondary" onClick={handleGenerateBarcode}>Generate</Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input id="variant-stock" label="Stock *" type="number" value={stock} onChange={(e) => setStock(e.target.value)} required />
        <Input id="variant-low-stock" label="Low Stock Threshold *" type="number" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} required />
      </div>
       <div className="flex items-center space-x-2">
        <input id="variant-is-active" type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded" />
        <label htmlFor="variant-is-active" className="text-sm font-medium text-gray-700">Is Active</label>
      </div>
      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Variant'}</Button>
      </div>
    </form>
  );
};

export default VariantForm;