// src/hooks/bills/useBills.ts
import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { Bill } from '../../types/common';
import { useUser } from '../../context/UserContext';

// Types remain the same
export type BillItemWithReturn = Bill['bill_items'][0] & {
  quantity_returned: number;
};
export interface BillWithDetails extends Bill {
  customers: { name: string; mobile: string } | null;
  bill_items: BillItemWithReturn[];
  has_return: boolean;
  return_info: any;
}

export function useBills() {
  const { user } = useUser();
  const clientId = useMemo(() => user?.client_id, [user?.client_id]);

  const [bills, setBills] = useState<BillWithDetails[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // MODIFIED: Simplified the fetchData function
  const fetchData = useCallback(async () => {
    if (!clientId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // MODIFIED: Removed the search term parameter from the RPC call
      const { data, error: rpcError } = await supabase.rpc('get_bills_with_return_details', {
        p_client_id: clientId,
      });

      if (rpcError) throw rpcError;
      setBills(data as BillWithDetails[]);
    } catch (err: any) {
      setError(err.message);
      setBills([]);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  // The refetch function now simply calls fetchData
  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  // MODIFIED: Removed handleSearch and searchTerm state
  return { bills, loading, error, refetch };
}