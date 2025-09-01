import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';

// Define types for our new data
interface BarcodeSymbology {
  id: string;
  name: string;
}
interface PrintTemplate {
  id: string;
  name: string;
}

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

  // State for barcode settings
  const [symbologies, setSymbologies] = useState<BarcodeSymbology[]>([]);
  const [templates, setTemplates] = useState<PrintTemplate[]>([]);
  const [selectedSymbology, setSelectedSymbology] = useState<string | undefined>();
  const [selectedTemplate, setSelectedTemplate] = useState<string | undefined>();
  
  const { showNotification } = useNotification();

  // Fetch barcode options when the modal opens
  useEffect(() => {
    if (isOpen) {
      const fetchOptions = async () => {
        const { data: symbologyData } = await supabase.from('barcode_symbologies').select('id, name');
        const { data: templateData } = await supabase.from('print_templates').select('id, name');
        setSymbologies(symbologyData || []);
        setTemplates(templateData || []);
      };
      fetchOptions();
    }
  }, [isOpen]);

  const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setSubdomain(sanitized);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .rpc('create_client_with_defaults', {
          p_business_name: businessName,
          p_subdomain: subdomain,
          p_email: email,
          p_subscription_plan: subscriptionPlan,
          p_barcode_symbology_id: selectedSymbology, // Pass new ID
          p_print_template_id: selectedTemplate,     // Pass new ID
        });

      if (error) {
        if (error.message.includes('duplicate key value violates unique constraint')) {
          throw new Error('This subdomain or business name is already taken.');
        }
        throw error;
      }

      showNotification('Client created successfully with default settings!', 'success');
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
        <Input id="business_name" label="Business Name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required />
        <Input id="email" label="Contact Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input id="subdomain" label="Subdomain" value={subdomain} onChange={handleSubdomainChange} required helpText="Use only lowercase letters, numbers, and hyphens." />
        <Select onValueChange={setSubscriptionPlan} value={subscriptionPlan}>
          <SelectTrigger><SelectValue placeholder="Select a plan" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Basic">Basic</SelectItem>
            <SelectItem value="Pro">Pro</SelectItem>
            <SelectItem value="Enterprise">Enterprise</SelectItem>
          </SelectContent>
        </Select>

        <hr />

        <h3 className="text-lg font-medium text-gray-800 pt-2">Barcode Settings</h3>
        <Select onValueChange={setSelectedSymbology} value={selectedSymbology}>
          <SelectTrigger><SelectValue placeholder="Select barcode type..." /></SelectTrigger>
          <SelectContent>
            {symbologies.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select onValueChange={setSelectedTemplate} value={selectedTemplate}>
          <SelectTrigger><SelectValue placeholder="Select print template..." /></SelectTrigger>
          <SelectContent>
            {templates.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
          </SelectContent>
        </Select>
        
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