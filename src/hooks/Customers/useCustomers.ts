import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { Customer, CustomerFormData, CustomerUpdateData } from '../../components/Customers/types';
import { useNotification } from '../../context/NotificationContext';
import { RewardPointTransaction } from '../../types/common';

export interface CustomerWithRewardPoints extends Customer {
  totalRewardPoints: number;
  expiringPointsInNextMonth: { points: number; expiryDate: string }[];
}

interface UseCustomersOptions {
  filterStatus?: 'all' | 'active' | 'inactive';
}

export function useCustomers({ filterStatus = 'all' }: UseCustomersOptions = {}) {
  const { user } = useUser();
  const clientId = user?.client_id ?? null;
  const { showNotification } = useNotification();

  const [customers, setCustomers] = useState<CustomerWithRewardPoints[]>([]);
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
      let query = supabase
        .from('customers')
        .select('*, reward_point_transactions(points_earned, points_redeemed, transaction_type, expiry_date)')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (filterStatus === 'active') {
        query = query.eq('is_active', true);
      } else if (filterStatus === 'inactive') {
        query = query.eq('is_active', false);
      }
      // If 'all', no status filter is applied

      const { data, error: queryError } = await query;
      if (queryError) throw queryError;

      const customersWithPoints = (data || []).map(customer => {
        let totalPoints = 0;
        const expiringPoints: { points: number; expiryDate: string }[] = [];
        const now = new Date();
        const oneMonthFromNow = new Date();
        oneMonthFromNow.setMonth(now.getMonth() + 1);
        
        const customerRewardPoints = (customer as any).reward_point_transactions || [];

        customerRewardPoints.forEach((rpt: RewardPointTransaction) => {
          if (rpt.transaction_type === 'EARN' && rpt.points_earned !== null) {
            const expiryDate = rpt.expiry_date ? new Date(rpt.expiry_date) : null;
            if (!expiryDate || expiryDate > now) {
              totalPoints += rpt.points_earned;
              if (expiryDate && expiryDate > now && expiryDate <= oneMonthFromNow) {
                expiringPoints.push({ points: rpt.points_earned, expiryDate: rpt.expiry_date! });
              }
            }
          } else if (rpt.transaction_type === 'REDEEM' && rpt.points_redeemed !== null) {
            totalPoints -= rpt.points_redeemed;
          }
        });
        
        return {
          ...customer,
          totalRewardPoints: Math.max(0, totalPoints),
          expiringPointsInNextMonth: expiringPoints.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()),
        };
      });

      setCustomers(customersWithPoints);

    } catch (err: any) {
      setError(err.message);
      console.error("Error fetching customers:", err);
    } finally {
      setLoading(false);
    }
  }, [clientId, filterStatus]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    if (!clientId) return;
    const channel = supabase.channel(`public:customers:${clientId}`);
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'customers', filter: `client_id=eq.${clientId}` },
        () => fetchCustomers()
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [clientId, fetchCustomers]);

  const addCustomer = async (formData: CustomerFormData) => {
    const { data, error } = await supabase.from('customers').insert(formData).select().single();
    if (error) { showNotification(`Error adding customer: ${error.message}`, 'error'); throw error; }
    return data;
  };

  const updateCustomer = async (id: string, formData: CustomerUpdateData) => {
    const { data, error } = await supabase.from('customers').update(formData).eq('id', id).select().single();
    if (error) { showNotification(`Error updating customer: ${error.message}`, 'error'); throw error; }
    return data;
  };

  const deactivateCustomer = async (id: string) => {
    const { error } = await supabase.from('customers').update({ is_active: false }).eq('id', id);
    if (error) { showNotification(`Error deactivating customer: ${error.message}`, 'error'); throw error; }
    showNotification('Customer deactivated successfully.', 'success');
  };
  
  const reactivateCustomer = async (id: string) => {
    const { error } = await supabase.from('customers').update({ is_active: true }).eq('id', id);
    if (error) { showNotification(`Error reactivating customer: ${error.message}`, 'error'); throw error; }
    showNotification('Customer reactivated successfully.', 'success');
  };

  return { 
    customers, 
    loading, 
    error, 
    addCustomer, 
    updateCustomer, 
    deactivateCustomer, 
    reactivateCustomer, 
    refetch: fetchCustomers 
  };
}