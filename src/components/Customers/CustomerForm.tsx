import React, { useState, useEffect } from 'react';
import { Customer, CustomerFormData, CustomerUpdateData } from './types'; // Import module-specific types
import Input from '../ui/Input'; // Reusable Input component
import Textarea from '../ui/Textarea'; // Reusable Textarea component
import Button from '../ui/Button'; // Reusable Button component

interface CustomerFormProps {
  initialData?: Customer | null; // Optional, for editing
  onSubmit: (formData: CustomerFormData | CustomerUpdateData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const CustomerForm: React.FC<CustomerFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const [name, setName] = useState(initialData?.name || '');
  const [mobile, setMobile] = useState(initialData?.mobile || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [address, setAddress] = useState(initialData?.address || '');

  const [errors, setErrors] = useState({
    name: '',
    mobile: '',
    email: '',
    address: '',
  });

  // Populate form fields when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setMobile(initialData.mobile);
      setEmail(initialData.email || '');
      setAddress(initialData.address);
    } else {
      // Reset form if initialData is null (for add mode)
      setName('');
      setMobile('');
      setEmail('');
      setAddress('');
    }
  }, [initialData]);

  const validate = () => {
    let isValid = true;
    const newErrors = { name: '', mobile: '', email: '', address: '' };

    if (!name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    }
    if (!mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
      isValid = false;
    } else if (!/^\d{10}$/.test(mobile.trim())) { // Basic 10-digit mobile validation
      newErrors.mobile = 'Mobile number must be 10 digits';
      isValid = false;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Invalid email format';
      isValid = false;
    }
    if (!address.trim()) {
      newErrors.address = 'Address is required';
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
        mobile: mobile.trim(),
        email: email.trim() || null, // Ensure empty string becomes null for DB
        address: address.trim(),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="customer-name"
        label="Name *"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        required
      />
      <Input
        id="customer-mobile"
        label="Mobile *"
        type="tel"
        value={mobile}
        onChange={(e) => setMobile(e.target.value)}
        error={errors.mobile}
        required
      />
      <Input
        id="customer-email"
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <Textarea
        id="customer-address"
        label="Address *"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        error={errors.address}
        rows={3}
        required
      />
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
          {isSubmitting ? 'Saving...' : (initialData ? 'Update Customer' : 'Add Customer')}
        </Button>
      </div>
    </form>
  );
};

export default CustomerForm;