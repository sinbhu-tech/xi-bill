import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../ui/Card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';

interface BarcodeSettingsProps {
  client: {
    id: string;
    barcode_symbology_id: string | null;
    print_template_id: string | null;
  };
}

interface BarcodeOption {
  id: string;
  name: string;
}

const BarcodeSettings: React.FC<BarcodeSettingsProps> = ({ client }) => {
  const [symbologies, setSymbologies] = useState<BarcodeOption[]>([]);
  const [templates, setTemplates] = useState<BarcodeOption[]>([]);
  const [selectedSymbology, setSelectedSymbology] = useState(client.barcode_symbology_id || '');
  const [selectedTemplate, setSelectedTemplate] = useState(client.print_template_id || '');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { showNotification } = useNotification();

  useEffect(() => {
    const fetchOptions = async () => {
      setIsLoading(true);
      const { data: symbologyData } = await supabase.from('barcode_symbologies').select('id, name');
      const { data: templateData } = await supabase.from('print_templates').select('id, name');
      setSymbologies(symbologyData || []);
      setTemplates(templateData || []);
      setIsLoading(false);
    };
    fetchOptions();
  }, []);
  
  const handleSaveChanges = async () => {
    setIsSaving(true);
    const { error } = await supabase
      .from('clients')
      .update({
        barcode_symbology_id: selectedSymbology || null,
        print_template_id: selectedTemplate || null,
      })
      .eq('id', client.id);

    if (error) {
      showNotification('Failed to save settings: ' + error.message, 'error');
    } else {
      showNotification('Barcode settings saved successfully!', 'success');
    }
    setIsSaving(false);
  };
  
  if (isLoading) {
    return <Card><CardHeader><CardTitle>Barcode Settings</CardTitle></CardHeader><CardContent><LoadingSpinner /></CardContent></Card>;
  }

  return (
    <Card>
      <CardHeader><CardTitle>Barcode Settings</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Default Barcode Type</label>
          <Select onValueChange={setSelectedSymbology} value={selectedSymbology}>
            <SelectTrigger><SelectValue placeholder="Select barcode type..." /></SelectTrigger>
            <SelectContent>
              {symbologies.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Default Print Template</label>
          <Select onValueChange={setSelectedTemplate} value={selectedTemplate}>
            <SelectTrigger><SelectValue placeholder="Select print template..." /></SelectTrigger>
            <SelectContent>
              {templates.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button onClick={handleSaveChanges} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default BarcodeSettings;