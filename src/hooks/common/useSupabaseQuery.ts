import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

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
  isRpc?: boolean;
  params?: object;
}

export const useSupabaseQuery = (tableNameOrRpcName: string, options: SupabaseQueryOptions = {}) => {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // MODIFIED: Destructure options for a stable dependency array
  const { enabled = true, filter, orderBy, isRpc, params, select } = options;

  const fetchData = useCallback(async () => {
    if (enabled === false) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let response;

      if (isRpc) {
        response = await supabase.rpc(tableNameOrRpcName, params);
      } else {
        let query = supabase.from(tableNameOrRpcName).select(select || '*');
        if (filter) {
          query = query[filter.operator](filter.column, filter.value);
        }
        if (orderBy) {
          query = query.order(orderBy.column, { ascending: orderBy.ascending });
        }
        response = await query;
      }

      const { data: result, error: queryError } = response;
      if (queryError) throw queryError;
      setData(result || []);

    } catch (err: any) {
      console.error(`Error with query "${tableNameOrRpcName}":`, err);
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  // MODIFIED: The dependency array is now stable, preventing infinite loops.
  // We stringify `params` as it's the only potentially complex object.
  }, [tableNameOrRpcName, enabled, filter?.column, filter?.operator, filter?.value, orderBy?.column, orderBy?.ascending, isRpc, JSON.stringify(params), select]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};