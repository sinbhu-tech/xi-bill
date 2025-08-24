// src/hooks/bills/useBills.ts

import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { Bill } from '../../types/common'; // Assuming you have a Bill type defined here
import { useUser } from '../../context/UserContext';

// Create a helper type for a single item from the main Bill type
type BaseBillItem = Bill['bill_items'][0];

// FIX: Define BillItemWithReturn as a new type that combines
// the BaseBillItem with the new quantity_returned property.
export type BillItemWithReturn = BaseBillItem & {
  quantity_returned: number;
};

// This interface now correctly uses the BillItemWithReturn type
export interface BillWithDetails extends Bill {
  customers: { name: string; mobile: string } | null;
  bill_items: BillItemWithReturn[];
  has_return: boolean;
  return_info: any;
}


export function useBills() {
  const { user } = useUser();

  // FIX: Stabilize clientId with useMemo.
  // This prevents the hook from re-fetching data on every render if the parent `user`
  // object is a new instance but the client_id value itself hasn't changed.
  const clientId = useMemo(() => user?.client_id, [user?.client_id]);

  const [bills, setBills] = useState<BillWithDetails[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // The rest of your hook logic is sound and remains unchanged.
  const fetchData = useCallback(async () => {
    if (!clientId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error: rpcError } = await supabase.rpc('get_bills_with_return_details', {
        p_client_id: clientId,
        p_search_term: searchTerm,
      });

      if (rpcError) throw rpcError;
      setBills(data as BillWithDetails[]);
    } catch (err: any) {
      setError(err.message);
      setBills([]);
    } finally {
      setLoading(false);
    }
  }, [clientId, searchTerm, refreshTrigger]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
  }, []);

  return { bills, loading, error, refetch, handleSearch };
}