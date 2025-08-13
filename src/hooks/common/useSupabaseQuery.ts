import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

// --- FIX: Updated the options to support RPC calls ---
interface SupabaseQueryOptions {
  select?: string;
  filter?: {
    column: string;
    operator: 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'like' | 'in';
    value: any;
  };
  orderBy?: {
    column: string;
    ascending: boolean;
  };
  enabled?: boolean;
  isRpc?: boolean; // Flag to indicate an RPC call
  params?: object; // Parameters for the RPC call
}

export const useSupabaseQuery = (tableNameOrRpcName: string, options: SupabaseQueryOptions = {}) => {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const optionsString = JSON.stringify(options);

  const fetchData = useCallback(async () => {
    if (options.enabled === false) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let response;

      // --- FIX: Added logic to differentiate between RPC and table queries ---
      if (options.isRpc) {
        // This is an RPC (database function) call
        response = await supabase.rpc(tableNameOrRpcName, options.params);
      } else {
        // This is a standard table query
        let query = supabase.from(tableNameOrRpcName).select(options.select || '*');

        if (options.filter) {
          const { column, operator, value } = options.filter;
          query = query[operator](column, value);
        }

        if (options.orderBy) {
          query = query.order(options.orderBy.column, { ascending: options.orderBy.ascending });
        }
        response = await query;
      }

      const { data: result, error: queryError } = response;

      if (queryError) {
        throw queryError;
      }

      setData(result || []);

    } catch (err: any) {
      console.error(`Error with query "${tableNameOrRpcName}":`, err);
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [tableNameOrRpcName, optionsString]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};