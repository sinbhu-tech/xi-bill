import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useNotification } from '../../context/NotificationContext';

export interface CustomerType {
  id: string;
  name: string;
  is_default: boolean;
}
export interface CustomerTag {
  id: string;
  name: string;
  color: string;
  is_default: boolean;
}
export interface LoyaltySettings {
  reward_points_earned: number;
  points_earning_threshold: number;
  reward_expiry_months: number;
}

export function useClientSettings() {
  const { user } = useUser();
  const clientId = user?.client_id;
  const { showNotification } = useNotification();

  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [customerTags, setCustomerTags] = useState<CustomerTag[]>([]);
  const [loyaltySettings, setLoyaltySettings] = useState<LoyaltySettings | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const [typesRes, tagsRes, loyaltyRes] = await Promise.all([
        supabase.from('customer_types').select('*').eq('client_id', clientId).order('created_at'),
        supabase.from('customer_tags').select('*').eq('client_id', clientId).order('created_at'),
        supabase.from('clients').select('reward_points_earned, points_earning_threshold, reward_expiry_months').eq('id', clientId).single(),
      ]);
      if (typesRes.error) throw typesRes.error;
      if (tagsRes.error) throw tagsRes.error;
      if (loyaltyRes.error) throw loyaltyRes.error;

      setCustomerTypes(typesRes.data);
      setCustomerTags(tagsRes.data);
      setLoyaltySettings(loyaltyRes.data);
    } catch (error: any) {
      showNotification('Failed to load settings: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [clientId, showNotification]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);
  
  const updateLoyaltySettings = async (settings: Partial<LoyaltySettings>) => {
      if (!clientId) return;
      const { error } = await supabase.from('clients').update(settings).eq('id', clientId);
      if (error) {
          showNotification('Failed to update loyalty settings.', 'error');
      } else {
          showNotification('Loyalty settings updated!', 'success');
          fetchSettings();
      }
  };
  
  // Generic function to add a new setting (type or tag)
  const addSetting = async (table: 'customer_types' | 'customer_tags', value: { name: string, [key: string]: any }) => {
    if (!clientId) return;
    const { error } = await supabase.from(table).insert({ ...value, client_id: clientId });
    if (error) {
      showNotification(`Failed to add new item: ${error.message}`, 'error');
    } else {
      showNotification('New item added!', 'success');
      fetchSettings();
    }
  };

  // Generic function to update a setting
  const updateSetting = async (table: 'customer_types' | 'customer_tags', id: string, value: { name?: string, color?: string }) => {
    const { error } = await supabase.from(table).update(value).eq('id', id);
    if (error) {
      showNotification(`Failed to update item: ${error.message}`, 'error');
    } else {
      showNotification('Item updated!', 'success');
      fetchSettings();
    }
  };

  // Generic function to delete a setting
  const deleteSetting = async (table: 'customer_types' | 'customer_tags', id: string) => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) {
      showNotification(`Failed to delete item: ${error.message}`, 'error');
    } else {
      showNotification('Item deleted!', 'success');
      fetchSettings();
    }
  };

  return { loading, customerTypes, customerTags, loyaltySettings, updateLoyaltySettings, addSetting, updateSetting, deleteSetting, refetch: fetchSettings };
}