// src/components/Inventory/ProductForm.tsx

import React, { useState, useEffect } from 'react';
import { Product } from '../../types/common';
import { ProductFormData, ProductUpdateData } from '../../hooks/inventory/useInventory';
import { useCategories } from '../../hooks/categories/useCategories';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';

interface ProductFormProps {
  initialData?: Product | null;
  onSubmit: (formData: ProductFormData | ProductUpdateData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const { categories, loading: categoriesLoading } = useCategories();

  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [categoryId, setCategoryId] = useState(initialData?.category_id || '');
  const [price, setPrice] = useState(initialData?.price.toString() || '');
  const [costPrice, setCostPrice] = useState(initialData?.cost_price?.toString() || '');
  const [wholesalePrice, setWholesalePrice] = useState(initialData?.wholesale_price?.toString() || '');
  // --- FIX: Add state for rack location ---
  const [rackLocation, setRackLocation] = useState(initialData?.rack || '');
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  const [errors, setErrors] = useState({ name: '', price: '' });

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
      setCategoryId(initialData.category_id || '');
      setPrice(initialData.price.toString());
      setCostPrice(initialData.cost_price?.toString() || '');
      setWholesalePrice(initialData.wholesale_price?.toString() || '');
      setRackLocation(initialData.rack || ''); // Populate on edit
      setIsActive(initialData.is_active);
    } else {
      // Reset all fields for a new product
      setName('');
      setDescription('');
      setCategoryId('');
      setPrice('');
      setCostPrice('');
      setWholesalePrice('');
      setRackLocation('');
      setIsActive(true);
    }
  }, [initialData]);

  const validate = () => {
    let isValid = true;
    const newErrors = { name: '', price: '' };

    if (!name.trim()) {
      newErrors.name = 'Product name is required';
      isValid = false;
    }
    if (parseFloat(price) <= 0 || isNaN(parseFloat(price))) {
      newErrors.price = 'Price must be a positive number';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        category_id: categoryId || null,
        price: parseFloat(price),
        cost_price: parseFloat(costPrice) || null,
        wholesale_price: parseFloat(wholesalePrice) || null,
        // --- FIX: Include rack location in the submitted data ---
        rack: rackLocation.trim() || null,
        is_active: isActive,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="product-name"
        label="Product Name *"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        required
      />
      <Textarea
        id="product-description"
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
      />
      <div>
        <label htmlFor="product-category" className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          id="product-category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full p-2 border rounded-md"
          disabled={categoriesLoading}
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          id="product-price"
          label="Selling Price (₹) *"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          error={errors.price}
          step="0.01"
          required
        />
        <Input
          id="product-cost-price"
          label="Cost Price (₹)"
          type="number"
          value={costPrice}
          onChange={(e) => setCostPrice(e.target.value)}
          step="0.01"
        />
        <Input
          id="product-wholesale-price"
          label="Wholesale Price (₹)"
          type="number"
          value={wholesalePrice}
          onChange={(e) => setWholesalePrice(e.target.value)}
          step="0.01"
        />
      </div>

      {/* --- FIX: Added the new Rack Location input field --- */}
      <Input
        id="product-rack-location"
        label="Rack Location"
        type="text"
        value={rackLocation}
        onChange={(e) => setRackLocation(e.target.value)}
      />

      <div className="flex items-center space-x-2">
        <input
          id="product-is-active"
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded"
        />
        <label htmlFor="product-is-active" className="text-sm font-medium text-gray-700">
          Is Active
        </label>
      </div>

      <div className="flex justify-end space-x-2 pt-4 mt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : (initialData ? 'Update Product' : 'Add Product')}
        </Button>
      </div>
    </form>
  );
};

export default ProductForm;
