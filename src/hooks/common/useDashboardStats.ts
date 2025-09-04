import { useSupabaseQuery } from './useSupabaseQuery';

export function useDashboardStats(clientId: string | null) {
  // MODIFIED: Destructure `refetch` from the useSupabaseQuery hook
  const { 
    data, 
    loading, 
    error,
    refetch 
  } = useSupabaseQuery(
    'get_dashboard_stats',
    {
      params: { p_client_id: clientId },
      isRpc: true,
      enabled: !!clientId,
    }
  );

  const statsObject = Array.isArray(data) ? data[0] : data;

  // MODIFIED: Add `refetch` to the return object
  return { stats: statsObject || null, loading, error, refetch };
}