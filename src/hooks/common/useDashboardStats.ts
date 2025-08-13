import { useSupabaseQuery } from './useSupabaseQuery';

export function useDashboardStats(clientId: string | null) {
  const { 
    data, 
    loading, 
    error 
  } = useSupabaseQuery(
    'get_dashboard_stats',
    {
      params: { p_client_id: clientId },
      isRpc: true,
      enabled: !!clientId,
    }
  );

  // --- FIX APPLIED HERE ---
  // We now return the data object directly, instead of trying to access it as an array.
  return { stats: data || null, loading, error };
}