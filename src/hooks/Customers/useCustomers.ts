// src/hooks/Customers/useCustomers.ts
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { Customer, CustomerFormData, CustomerUpdateData } from '../../components/Customers/types';
import { useNotification } from '../../context/NotificationContext';

export interface CustomerWithStats extends Customer {
  total_spend: number;
  visit_count: number;
  total_reward_points: number;
  last_visit_date: string | null;
  customer_type: string;
  tag: string;
  tag_color: string;
}

export interface CustomerDashboardStats {
  new_customers_month: number;
  new_resellers_month: number;
  total_customers: number;
  total_resellers: number;
  tag_counts: { name: string; color: string; count: number }[];
}

export function useCustomers() {
  const { user } = useUser();
  const clientId = user?.client_id ?? null;
  const { showNotification } = useNotification();

  const [customers, setCustomers] = useState<CustomerWithStats[]>([]);
  const [stats, setStats] = useState<CustomerDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    if (!clientId) {
      setLoading(false);
      return;
    };

    setLoading(true);
    setError(null);
    try {
      const { data, error: rpcError } = await supabase.rpc('get_customers_with_stats', {
        p_client_id: clientId,
      });

      if (rpcError) throw rpcError;

      setCustomers(data.customers || []);
      setStats(data.stats || null);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    if (!clientId) return;
    const channel = supabase
      .channel(`public:customers:${clientId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'customers', filter: `client_id=eq.${clientId}` }, fetchCustomers)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [clientId, fetchCustomers]);

  const addCustomer = async (formData: CustomerFormData) => {
    // FIX: Sanitize data before sending to Supabase
    const dataToInsert = {
      ...formData,
      customer_type_id: formData.customer_type_id || null,
      customer_tag_id: formData.customer_tag_id || null,
    };
    const { data, error } = await supabase.from('customers').insert(dataToInsert).select().single();
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    return data;
  };

  const updateCustomer = async (id: string, formData: CustomerUpdateData) => {
    // FIX: Sanitize data before sending to Supabase
    const dataToUpdate = {
      ...formData,
      customer_type_id: formData.customer_type_id || null,
      customer_tag_id: formData.customer_tag_id || null,
    };
    const { data, error } = await supabase.from('customers').update(dataToUpdate).eq('id', id).select().single();
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    return data;
  };

  const blockCustomer = async (id: string, reason: string) => {
    const { error } = await supabase.from('customers').update({ is_blocked: true, block_reason: reason }).eq('id', id);
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    showNotification('Customer has been blocked.', 'success');
  };
  
  const unblockCustomer = async (id: string) => {
    const { error } = await supabase.from('customers').update({ is_blocked: false, block_reason: null }).eq('id', id);
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    showNotification('Customer has been unblocked.', 'success');
  };

  return { customers, stats, loading, error, addCustomer, updateCustomer, blockCustomer, unblockCustomer, refetch: fetchCustomers };
}
