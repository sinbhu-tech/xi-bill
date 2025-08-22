import React, { useState, useEffect } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { Customer, CustomerFormData, CustomerUpdateData } from './types';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';
import { useClientSettings } from '../../hooks/settings/useClientSettings';

interface CustomerFormProps {
  initialData?: Customer | null;
  initialMobile?: string;
  onSubmit: (formData: CustomerFormData | CustomerUpdateData) => void;
  onCancel: () => void;
}

const CustomerForm: React.FC<CustomerFormProps> = ({
  initialData, initialMobile, onSubmit, onCancel,
}) => {
  const { showNotification } = useNotification();
  const { customerTypes, customerTags, loading: settingsLoading } = useClientSettings();

  const [formData, setFormData] = useState({
    name: '', mobile: '', email: '', address: '', notes: '',
    customer_type_id: '', customer_tag_id: '',
    birthday: '',
    anniversary: '',
  });

  useEffect(() => {
    if (!initialData && customerTypes.length > 0 && customerTags.length > 0) {
      const defaultType = customerTypes.find(t => t.is_default) || customerTypes[0];
      const defaultTag = customerTags.find(t => t.is_default) || customerTags[0];
      setFormData(prev => ({ ...prev, customer_type_id: defaultType.id, customer_tag_id: defaultTag.id }));
    }
  }, [settingsLoading, initialData, customerTypes, customerTags]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '', mobile: initialData.mobile || '',
        email: initialData.email || '', address: initialData.address || '',
        notes: initialData.notes || '',
        customer_type_id: initialData.customer_type_id || '',
        customer_tag_id: initialData.customer_tag_id || '',
        birthday: initialData.birthday || '',
        anniversary: initialData.anniversary || '',
      });
    } else if (initialMobile) {
      setFormData(prev => ({ ...prev, mobile: initialMobile }));
    }
  }, [initialData, initialMobile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showNotification('Customer name is required.', 'error');
      return;
    }
    const submissionData = {
      ...formData,
      birthday: formData.birthday || null,
      anniversary: formData.anniversary || null,
    };
    onSubmit(submissionData);
  };

  if (settingsLoading) return <p>Loading settings...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input id="name" label="Customer Name" value={formData.name} onChange={handleChange} required />
      <Input id="mobile" label="Mobile Number" type="tel" value={formData.mobile} onChange={handleChange} required />
      <Input id="email" label="Email Address (Optional)" type="email" value={formData.email} onChange={handleChange} />
      <Textarea id="address" label="Address (Optional)" value={formData.address} onChange={handleChange} rows={2} />
      <Textarea id="notes" label="Notes (Optional)" value={formData.notes} onChange={handleChange} rows={2} />
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="customer_type_id" className="block text-sm font-medium text-gray-700">Customer Type</label>
          <select id="customer_type_id" value={formData.customer_type_id} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm">
            {customerTypes.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="customer_tag_id" className="block text-sm font-medium text-gray-700">Customer Tag</label>
          <select id="customer_tag_id" value={formData.customer_tag_id} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm">
            {customerTags.map(tag => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="birthday" className="block text-sm font-medium text-gray-700">Birthday (Day-Month)</label>
          <Input 
            id="birthday" 
            placeholder="e.g., 25-08" 
            value={formData.birthday} 
            onChange={handleChange} 
            pattern="\\d{2}-\\d{2}"
            title="Please enter in DD-MM format"
          />
        </div>
        <div>
          <label htmlFor="anniversary" className="block text-sm font-medium text-gray-700">Anniversary (Day-Month)</label>
          <Input 
            id="anniversary" 
            placeholder="e.g., 15-03" 
            value={formData.anniversary} 
            onChange={handleChange} 
            pattern="\\d{2}-\\d{2}"
            title="Please enter in DD-MM format"
          />
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initialData ? 'Save Changes' : 'Create Customer'}</Button>
      </div>
    </form>
  );
};

export default CustomerForm;
