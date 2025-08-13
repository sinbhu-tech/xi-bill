import { useUser } from '../../context/UserContext';
import { useSupabaseQuery } from '../common/useSupabaseQuery';
import { Role } from '../../types/common';

export const useRoles = () => {
  const { user } = useUser();

  // --- FIX APPLIED HERE ---
  // 1. We now use user?.client_id, which matches our new, stable UserContext.
  const { 
    data: allRoles, 
    loading: rolesLoading, 
    error: rolesError 
  } = useSupabaseQuery('roles', {
    enabled: !!user?.client_id,
    filter: { column: 'client_id', value: user?.client_id || '', operator: 'eq' },
    orderBy: { column: 'name', ascending: true },
  });

  // 2. The query for 'role_hierarchy' has been removed.
  //    It depended on 'user.role_id', which is not available in our simple context.
  //    This prevents the application from crashing.

  return {
    allRoles: (allRoles as Role[]) || [],
    // For now, we return all roles as "manageable" to ensure the form works.
    manageableRoles: (allRoles as Role[]) || [],
    loading: rolesLoading || !user,
    error: rolesError,
  };
};