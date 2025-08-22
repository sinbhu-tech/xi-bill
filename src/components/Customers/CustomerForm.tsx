import React, { useState, useEffect } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { Customer, CustomerFormData, CustomerUpdateData } from './types';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';

interface CustomerFormProps {
  initialData?: Customer | null;
  initialMobile?: string; // For pre-filling from POS
  onSubmit: (formData: CustomerFormData | CustomerUpdateData) => void;
  onCancel: () => void;
}

const CustomerForm: React.FC<CustomerFormProps> = ({
  initialData,
  initialMobile,
  onSubmit,
  onCancel,
}) => {
  const { showNotification } = useNotification();
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    address: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        mobile: initialData.mobile || '',
        email: initialData.email || '',
        address: initialData.address || '',
      });
    } else if (initialMobile) {
      setFormData(prev => ({ ...prev, mobile: initialMobile }));
    }
  }, [initialData, initialMobile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showNotification('Customer name is required.', 'error');
      return;
    }
    if (!/^\d{10}$/.test(formData.mobile)) {
      showNotification('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="name"
        label="Customer Name"
        value={formData.name}
        onChange={handleChange}
        required
      />
      <Input
        id="mobile"
        label="Mobile Number"
        type="tel"
        value={formData.mobile}
        onChange={handleChange}
        required
        pattern="\d{10}"
        title="Enter a 10-digit mobile number"
      />
      <Input
        id="email"
        label="Email Address (Optional)"
        type="email"
        value={formData.email}
        onChange={handleChange}
      />
      <Textarea
        id="address"
        label="Address (Optional)"
        value={formData.address}
        onChange={handleChange}
        rows={3}
      />
      <div className="flex justify-end space-x-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {initialData ? 'Save Changes' : 'Create Customer'}
        </Button>
      </div>
    </form>
  );
};

export default CustomerForm;