import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';

interface CreateClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateClientModal: React.FC<CreateClientModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [businessName, setBusinessName] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [email, setEmail] = useState('');
  const [subscriptionPlan, setSubscriptionPlan] = useState('Basic');
  const [loading, setLoading] = useState(false);

  const { showNotification } = useNotification();

  const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setSubdomain(sanitized);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // FIX: Call the new RPC function instead of a direct insert
      const { error } = await supabase
        .rpc('create_client_with_defaults', {
          p_business_name: businessName,
          p_subdomain: subdomain,
          p_email: email,
          p_subscription_plan: subscriptionPlan,
        });

      if (error) {
        if (error.message.includes('duplicate key value violates unique constraint')) {
          throw new Error('This subdomain or business name is already taken.');
        }
        throw error;
      }

      showNotification('Client created successfully with default roles!', 'success');
      onSuccess();
      onClose();

    } catch (err: any) {
      showNotification(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Client">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="business_name"
          label="Business Name"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          required
        />
        <Input
          id="email"
          label="Contact Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          id="subdomain"
          label="Subdomain"
          value={subdomain}
          onChange={handleSubdomainChange}
          required
          helpText="This will be used for the client's URL. Use only lowercase letters, numbers, and hyphens."
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subscription Plan</label>
          <Select onValueChange={setSubscriptionPlan} value={subscriptionPlan}>
            <SelectTrigger>
              <SelectValue placeholder="Select a plan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Basic">Basic</SelectItem>
              <SelectItem value="Pro">Pro</SelectItem>
              <SelectItem value="Enterprise">Enterprise</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Client'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateClientModal;