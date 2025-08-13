// src/components/Inventory/ProductForm.tsx

import React, { useState, useEffect } from 'react';
import { Product } from '../../types/common';
import { ProductFormData, ProductUpdateData } from '../../hooks/inventory/useInventory';
import { useCategories } from '../../hooks/categories/useCategories'; // Import the new hook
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
  // Use the new, dedicated hook to get categories
  const { categories, loading: categoriesLoading } = useCategories();

  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [categoryId, setCategoryId] = useState(initialData?.category_id || '');
  const [price, setPrice] = useState(initialData?.price.toString() || '');
  const [costPrice, setCostPrice] = useState(initialData?.cost_price?.toString() || '');
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  const [errors, setErrors] = useState({
    name: '',
    price: '',
  });

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
      setCategoryId(initialData.category_id || '');
      setPrice(initialData.price.toString());
      setCostPrice(initialData.cost_price?.toString() || '');
      setIsActive(initialData.is_active);
    } else {
      setName('');
      setDescription('');
      setCategoryId('');
      setPrice('');
      setCostPrice('');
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
      onSubmit(
        {
          name: name.trim(),
          description: description.trim() || null,
          category_id: categoryId || null,
          price: parseFloat(price),
          cost_price: parseFloat(costPrice) || null,
          is_active: isActive,
        }
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="product-name"
        label="Product Name *"
        type="text"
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
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          disabled={categoriesLoading}
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        {categoriesLoading && <p className="text-sm text-gray-500 mt-1">Loading categories...</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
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
      </div>

      <div className="flex items-center space-x-2">
        <input
          id="product-is-active"
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
        />
        <label htmlFor="product-is-active" className="text-sm font-medium text-gray-700">
          Is Active
        </label>
      </div>

      <div className="flex space-x-3 mt-6">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Saving...' : (initialData ? 'Update Product' : 'Add Product')}
        </Button>
      </div>
    </form>
  );
};

export default ProductForm;
