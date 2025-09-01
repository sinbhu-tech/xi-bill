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

// --- NEW: Helper arrays for date dropdowns ---
const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const months = [
  { value: '01', label: 'January' }, { value: '02', label: 'February' },
  { value: '03', label: 'March' }, { value: '04', label: 'April' },
  { value: '05', label: 'May' }, { value: '06', label: 'June' },
  { value: '07', label: 'July' }, { value: '08', label: 'August' },
  { value: '09', label: 'September' }, { value: '10', label: 'October' },
  { value: '11', label: 'November' }, { value: '12', label: 'December' },
];

const CustomerForm: React.FC<CustomerFormProps> = ({
  initialData, initialMobile, onSubmit, onCancel,
}) => {
  const { showNotification } = useNotification();
  const { customerTypes, customerTags, loading: settingsLoading } = useClientSettings();

  // MODIFIED: State now handles day and month separately
  const [formData, setFormData] = useState({
    name: '', mobile: '', email: '', address: '', notes: '',
    customer_type_id: '', customer_tag_id: '',
    birthday_day: '', birthday_month: '',
    anniversary_day: '', anniversary_month: '',
  });
  
  const [mobileError, setMobileError] = useState('');

  useEffect(() => {
    if (!initialData && customerTypes.length > 0 && customerTags.length > 0) {
      const defaultType = customerTypes.find(t => t.is_default) || customerTypes[0];
      const defaultTag = customerTags.find(t => t.is_default) || customerTags[0];
      setFormData(prev => ({ ...prev, customer_type_id: defaultType.id, customer_tag_id: defaultTag.id }));
    }
  }, [settingsLoading, initialData, customerTypes, customerTags]);

  useEffect(() => {
    if (initialData) {
      // MODIFIED: Parse the DD-MM string to populate dropdowns
      const [birthday_day = '', birthday_month = ''] = initialData.birthday?.split('-') || [];
      const [anniversary_day = '', anniversary_month = ''] = initialData.anniversary?.split('-') || [];

      setFormData({
        name: initialData.name || '', mobile: initialData.mobile || '',
        email: initialData.email || '', address: initialData.address || '',
        notes: initialData.notes || '',
        customer_type_id: initialData.customer_type_id || '',
        customer_tag_id: initialData.customer_tag_id || '',
        birthday_day, birthday_month,
        anniversary_day, anniversary_month,
      });
    } else if (initialMobile) {
      setFormData(prev => ({ ...prev, mobile: initialMobile }));
    }
  }, [initialData, initialMobile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    
    if (id === 'mobile') {
      const numericValue = value.replace(/\D/g, '');
      if (numericValue.length > 0 && numericValue.length !== 10) {
        setMobileError('Mobile number must be 10 digits.');
      } else {
        setMobileError('');
      }
      setFormData(prev => ({ ...prev, mobile: numericValue }));
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showNotification('Customer name is required.', 'error');
      return;
    }
    if (formData.mobile.length !== 10) {
      showNotification('Please enter a valid 10-digit mobile number.', 'error');
      setMobileError('Mobile number must be 10 digits.');
      return;
    }

    // MODIFIED: Reconstruct the DD-MM string for submission
    const submissionData = {
      name: formData.name, mobile: formData.mobile, email: formData.email,
      address: formData.address, notes: formData.notes,
      customer_type_id: formData.customer_type_id, customer_tag_id: formData.customer_tag_id,
      birthday: formData.birthday_day && formData.birthday_month ? `${formData.birthday_day}-${formData.birthday_month}` : null,
      anniversary: formData.anniversary_day && formData.anniversary_month ? `${formData.anniversary_day}-${formData.anniversary_month}` : null,
    };
    onSubmit(submissionData);
  };

  if (settingsLoading) return <p>Loading settings...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input id="name" label="Customer Name" value={formData.name} onChange={handleChange} required />
      <Input id="mobile" label="Mobile Number" type="tel" value={formData.mobile} onChange={handleChange} required maxLength={10} error={mobileError} />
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

      {/* --- NEW: Replaced text inputs with dropdowns --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Birthday (Optional)</label>
          <div className="flex gap-2 mt-1">
            <select id="birthday_day" value={formData.birthday_day} onChange={handleChange} className="block w-full p-2 border border-gray-300 rounded-md shadow-sm">
              <option value="">Day</option>
              {days.map(day => <option key={day} value={day}>{day}</option>)}
            </select>
            <select id="birthday_month" value={formData.birthday_month} onChange={handleChange} className="block w-full p-2 border border-gray-300 rounded-md shadow-sm">
              <option value="">Month</option>
              {months.map(month => <option key={month.value} value={month.value}>{month.label}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Anniversary (Optional)</label>
          <div className="flex gap-2 mt-1">
            <select id="anniversary_day" value={formData.anniversary_day} onChange={handleChange} className="block w-full p-2 border border-gray-300 rounded-md shadow-sm">
              <option value="">Day</option>
              {days.map(day => <option key={day} value={day}>{day}</option>)}
            </select>
            <select id="anniversary_month" value={formData.anniversary_month} onChange={handleChange} className="block w-full p-2 border border-gray-300 rounded-md shadow-sm">
              <option value="">Month</option>
              {months.map(month => <option key={month.value} value={month.value}>{month.label}</option>)}
            </select>
          </div>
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