import React, { useState, useEffect, useMemo } from 'react';
import { OfferWithProducts, OfferFormData, OfferUpdateData, ProductForOfferForm } from '../../hooks/offers/useOffers';
import { Offer } from '../../types/common';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { X, Search, PlusCircle, MinusCircle } from 'lucide-react';

interface OfferFormProps {
  initialData?: OfferWithProducts | null;
  // --- FIX: The products prop now expects the more detailed type ---
  products: ProductForOfferForm[];
  onSubmit: (formData: OfferFormData | OfferUpdateData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const OfferForm: React.FC<OfferFormProps> = ({
  initialData,
  products,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [offerType, setOfferType] = useState<Offer['offer_type']>(initialData?.offer_type || 'PERCENTAGE');
  const [applicationScope, setApplicationScope] = useState<Offer['application_scope']>(initialData?.application_scope || 'PRODUCT_SPECIFIC');
  const [value, setValue] = useState(initialData?.value?.toString() || '');
  const [buyQuantity, setBuyQuantity] = useState(initialData?.buy_quantity?.toString() || '0');
  const [getQuantity, setGetQuantity] = useState(initialData?.get_quantity?.toString() || '0');
  const [startDate, setStartDate] = useState(initialData?.start_date ? new Date(initialData.start_date).toISOString().split('T')[0] : '');
  const [endDate, setEndDate] = useState(initialData?.end_date ? new Date(initialData.end_date).toISOString().split('T')[0] : '');
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(initialData?.products.map(p => p.id) || []);
  const [productSearchTerm, setProductSearchTerm] = useState('');

  useEffect(() => {
    setValue('');
    setBuyQuantity('0');
    setGetQuantity('0');
  }, [offerType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      offer_type: offerType,
      application_scope: applicationScope,
      value: parseFloat(value) || 0,
      buy_quantity: parseInt(buyQuantity, 10) || 0,
      get_quantity: parseInt(getQuantity, 10) || 0,
      start_date: new Date(startDate).toISOString(),
      end_date: new Date(endDate).toISOString(),
      is_active: isActive,
      product_ids: applicationScope === 'GENERAL' ? [] : selectedProductIds,
    });
  };

  const addProduct = (productId: string) => {
    if (!selectedProductIds.includes(productId)) {
      setSelectedProductIds([...selectedProductIds, productId]);
    }
  };

  const removeProduct = (productId: string) => {
    setSelectedProductIds(selectedProductIds.filter(id => id !== productId));
  };

  const availableProducts = useMemo(() => {
    const lowercasedTerm = productSearchTerm.toLowerCase();
    if (!lowercasedTerm) {
      return products.filter(p => !selectedProductIds.includes(p.id));
    }
    // --- FIX: Enhanced search logic to include SKU and barcode ---
    return products
      .filter(p => !selectedProductIds.includes(p.id))
      .filter(p => {
        const nameMatch = p.name.toLowerCase().includes(lowercasedTerm);
        const variantMatch = p.variants.some(v => 
          v.sku?.toLowerCase().includes(lowercasedTerm) ||
          v.barcode?.toLowerCase().includes(lowercasedTerm)
        );
        return nameMatch || variantMatch;
      });
  }, [products, selectedProductIds, productSearchTerm]);

  const selectedProducts = useMemo(() => {
    return products.filter(p => selectedProductIds.includes(p.id));
  }, [products, selectedProductIds]);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 min-w-[960px]">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
        {/* Left Column: Offer Details */}
        <div className="space-y-4">
          <Input id="offer-name" label="Offer Name *" value={name} onChange={(e) => setName(e.target.value)} required />
          <Textarea id="offer-description" label="Description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Offer Scope</label>
            <div className="flex items-center space-x-4">
              <label className="flex items-center"><input type="radio" value="PRODUCT_SPECIFIC" checked={applicationScope === 'PRODUCT_SPECIFIC'} onChange={(e) => setApplicationScope(e.target.value as Offer['application_scope'])} className="form-radio" /><span className="ml-2">Product-Specific</span></label>
              <label className="flex items-center"><input type="radio" value="GENERAL" checked={applicationScope === 'GENERAL'} onChange={(e) => setApplicationScope(e.target.value as Offer['application_scope'])} className="form-radio" /><span className="ml-2">General (All Products)</span></label>
            </div>
          </div>
          
          <div>
            <label htmlFor="offer-type" className="block text-sm font-medium text-gray-700 mb-1">Offer Type *</label>
            <select id="offer-type" value={offerType} onChange={(e) => setOfferType(e.target.value as Offer['offer_type'])} className="w-full p-2 border rounded-md" required>
              <option value="PERCENTAGE">Percentage Off (%)</option>
              <option value="FLAT_AMOUNT">Flat Amount Off (₹)</option>
              <option value="BOGO_X_Y">Buy X, Get Y Free</option>
              <option value="FLAT_OFF_X">Buy X, Get Flat Amount Off (₹)</option>
            </select>
          </div>

          {offerType === 'PERCENTAGE' && <Input id="offer-value" label="Percentage *" type="number" value={value} onChange={(e) => setValue(e.target.value)} required />}
          {offerType === 'FLAT_AMOUNT' && <Input id="offer-value" label="Flat Amount *" type="number" value={value} onChange={(e) => setValue(e.target.value)} required />}
          {offerType === 'BOGO_X_Y' && (<div className="grid grid-cols-2 gap-4"><Input id="buy-quantity" label="Buy Quantity (X) *" type="number" value={buyQuantity} onChange={(e) => setBuyQuantity(e.target.value)} required /><Input id="get-quantity" label="Get Quantity (Y) *" type="number" value={getQuantity} onChange={(e) => setGetQuantity(e.target.value)} required /></div>)}
          {offerType === 'FLAT_OFF_X' && (<div className="grid grid-cols-2 gap-4"><Input id="buy-quantity" label="Buy Quantity (X) *" type="number" value={buyQuantity} onChange={(e) => setBuyQuantity(e.target.value)} required /><Input id="offer-value" label="Amount Off (₹) *" type="number" value={value} onChange={(e) => setValue(e.target.value)} required /></div>)}

          <div className="grid grid-cols-2 gap-4">
            <Input id="offer-start-date" label="Start Date *" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input id="offer-end-date" label="End Date *" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>

          <div className="flex items-center space-x-2">
            <input id="offer-is-active" type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 rounded" />
            <label htmlFor="offer-is-active" className="text-sm font-medium">Is Active</label>
          </div>
        </div>

        {/* Right Column: Product Selection */}
        {applicationScope === 'PRODUCT_SPECIFIC' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Apply to Products</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input id="product-search" type="text" placeholder="Search by name, SKU, or barcode..." value={productSearchTerm} onChange={(e) => setProductSearchTerm(e.target.value)} className="pl-10" />
              </div>
            </div>
            <div className="border rounded-md p-2 h-40 overflow-y-auto">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Available Products</h4>
              {availableProducts.length > 0 ? availableProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between p-1 hover:bg-gray-100 rounded">
                  <span className="text-sm">{p.name}</span>
                  <button type="button" onClick={() => addProduct(p.id)} title="Add Product"><PlusCircle className="h-5 w-5 text-green-500" /></button>
                </div>
              )) : <p className="text-sm text-gray-500 text-center pt-4">No products match your search.</p>}
            </div>
            <div className="border rounded-md p-2 h-40 overflow-y-auto">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Selected Products ({selectedProducts.length})</h4>
              {selectedProducts.length > 0 ? selectedProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between p-1 hover:bg-gray-100 rounded">
                  <span className="text-sm">{p.name}</span>
                  <button type="button" onClick={() => removeProduct(p.id)} title="Remove Product"><MinusCircle className="h-5 w-5 text-red-500" /></button>
                </div>
              )) : <p className="text-sm text-gray-500 text-center pt-4">No products selected.</p>}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-2 pt-4 border-t mt-6">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Offer'}</Button>
      </div>
    </form>
  );
};

export default OfferForm;
