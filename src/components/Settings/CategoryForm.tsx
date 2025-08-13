// src/components/Settings/CategoryForm.tsx

import React, { useState, useEffect } from 'react';
import { Category } from '../../hooks/categories/useCategories';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';

interface CategoryFormProps {
  onSubmit: (formData: { name: string, description: string | null }) => void;
  onCancel: () => void;
  initialData?: Category | null;
  isSubmitting?: boolean;
}

const CategoryForm: React.FC<CategoryFormProps> = ({ onSubmit, onCancel, initialData, isSubmitting }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
    } else {
      setName('');
      setDescription('');
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, description: description.trim() || null });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="category-name"
        label="Category Name *"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <Textarea
        id="category-description"
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
      />
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : (initialData ? 'Save Changes' : 'Create Category')}
        </Button>
      </div>
    </form>
  );
};

export default CategoryForm;
