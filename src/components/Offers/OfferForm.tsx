import React, { useState, useEffect } from 'react';
import { Offer } from '../../types/common';
import { OfferFormData, OfferUpdateData } from '../../hooks/offers/useOffers';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';

interface OfferFormProps {
  initialData?: Offer | null;
  onSubmit: (formData: OfferFormData | OfferUpdateData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const OfferForm: React.FC<OfferFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [type, setType] = useState<Offer['type']>(initialData?.type || 'percentage');
  const [value, setValue] = useState(initialData?.value.toString() || '');
  const [minAmount, setMinAmount] = useState(initialData?.min_amount?.toString() || '0');
  const [minQuantity, setMinQuantity] = useState(initialData?.min_quantity?.toString() || '0');
  const [startDate, setStartDate] = useState(initialData?.start_date ? new Date(initialData.start_date).toISOString().split('T')[0] : '');
  const [endDate, setEndDate] = useState(initialData?.end_date ? new Date(initialData.end_date).toISOString().split('T')[0] : '');
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  const [errors, setErrors] = useState({
    name: '',
    value: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
      setType(initialData.type);
      setValue(initialData.value.toString());
      setMinAmount(initialData.min_amount?.toString() || '0');
      setMinQuantity(initialData.min_quantity?.toString() || '0');
      setStartDate(new Date(initialData.start_date).toISOString().split('T')[0]);
      setEndDate(new Date(initialData.end_date).toISOString().split('T')[0]);
      setIsActive(initialData.is_active);
    } else {
      setName('');
      setDescription('');
      setType('percentage');
      setValue('');
      setMinAmount('0');
      setMinQuantity('0');
      setStartDate('');
      setEndDate('');
      setIsActive(true);
    }
  }, [initialData]);

  const validate = () => {
    let isValid = true;
    const newErrors = { name: '', value: '', startDate: '', endDate: '' };

    if (!name.trim()) {
      newErrors.name = 'Offer name is required';
      isValid = false;
    }
    if (parseFloat(value) <= 0 || isNaN(parseFloat(value))) {
      newErrors.value = 'Value must be a positive number';
      isValid = false;
    }
    if (!startDate) {
      newErrors.startDate = 'Start date is required';
      isValid = false;
    }
    if (!endDate) {
      newErrors.endDate = 'End date is required';
      isValid = false;
    } else if (new Date(endDate) < new Date(startDate)) {
      newErrors.endDate = 'End date cannot be before start date';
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
          type: type,
          value: parseFloat(value),
          min_amount: parseFloat(minAmount),
          min_quantity: parseInt(minQuantity),
          start_date: new Date(startDate).toISOString(), // Ensure ISO string for DB
          end_date: new Date(endDate).toISOString(), // Ensure ISO string for DB
          is_active: isActive,
        }
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="offer-name"
        label="Offer Name *"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        required
      />
      <Textarea
        id="offer-description"
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
      />
      <div>
        <label htmlFor="offer-type" className="block text-sm font-medium text-gray-700 mb-1">
          Offer Type *
        </label>
        <select
          id="offer-type"
          value={type}
          onChange={(e) => setType(e.target.value as Offer['type'])}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          required
        >
          <option value="percentage">Percentage Off</option>
          <option value="flat_amount">Flat Amount Off</option>
          <option value="buy_x_get_y">Buy X Get Y (Placeholder)</option>
        </select>
      </div>
      <Input
        id="offer-value"
        label={`Value (${type === 'percentage' ? '%' : '₹'}) *`}
        type="number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        error={errors.value}
        step="0.01"
        required
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          id="offer-min-amount"
          label="Minimum Amount (₹)"
          type="number"
          value={minAmount}
          onChange={(e) => setMinAmount(e.target.value)}
          min="0"
          step="0.01"
        />
        <Input
          id="offer-min-quantity"
          label="Minimum Quantity"
          type="number"
          value={minQuantity}
          onChange={(e) => setMinQuantity(e.target.value)}
          min="0"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input
          id="offer-start-date"
          label="Start Date *"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          error={errors.startDate}
          required
        />
        <Input
          id="offer-end-date"
          label="End Date *"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          error={errors.endDate}
          required
        />
      </div>
      <div className="flex items-center space-x-2">
        <input
          id="offer-is-active"
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
        />
        <label htmlFor="offer-is-active" className="text-sm font-medium text-gray-700">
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
          {isSubmitting ? 'Saving...' : (initialData ? 'Update Offer' : 'Add Offer')}
        </Button>
      </div>
    </form>
  );
};

export default OfferForm;