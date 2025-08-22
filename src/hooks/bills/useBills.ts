// src/hooks/bills/useBills.ts
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Bill } from '../../types/common';
import { useUser } from '../../context/UserContext';

// Add quantity_returned to the bill_items type
export interface BillItemWithReturn extends Bill['bill_items'][0] {
  quantity_returned: number;
}

export interface BillWithDetails extends Bill {
  customers: { name: string; mobile: string } | null;
  bill_items: BillItemWithReturn[];
}

export function useBills() {
  const { user } = useUser();
  const clientId = user?.client_id;
  const [bills, setBills] = useState<BillWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBills = useCallback(async (searchTerm: string = '') => {
    if (!clientId) return;
    setLoading(true);
    try {
      // Use an RPC call for this complex query to fetch returned quantities
      const { data, error: rpcError } = await supabase.rpc('get_bills_with_return_details', {
        p_client_id: clientId,
        p_search_term: searchTerm,
      });

      if (rpcError) throw rpcError;
      setBills(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  return { bills, loading, error, fetchBills };
}
