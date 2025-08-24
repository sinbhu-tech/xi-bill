import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { Role, Permission } from '../../types/common'; // Assuming types exist

interface RolePermission {
  role_id: string;
  permission_id: string;
}

interface RolesAndPermissionsData {
  roles: Role[];
  permissions: Permission[];
  role_permissions: RolePermission[];
}

export function useMasterRoles(clientId: string | undefined) {
  const { showNotification } = useNotification();
  const [data, setData] = useState<RolesAndPermissionsData>({ roles: [], permissions: [], role_permissions: [] });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_client_roles_and_permissions', { p_client_id: clientId });
      if (error) throw error;
      setData(data);
    } catch (error: any) {
      showNotification('Failed to load roles & permissions: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [clientId, showNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createRole = async (roleData: { name: string; description?: string }) => {
    if (!clientId) return;
    const { error } = await supabase.from('roles').insert({ ...roleData, client_id: clientId });
    if (error) {
      showNotification(`Failed to create role: ${error.message}`, 'error');
    } else {
      showNotification('Role created successfully!', 'success');
      fetchData(); // Refetch all data
    }
  };

  const updatePermissionsForRole = async (roleId: string, permissionIds: string[]) => {
    try {
      // First, delete all existing permissions for this role
      const { error: deleteError } = await supabase.from('role_permissions').delete().eq('role_id', roleId);
      if (deleteError) throw deleteError;
      
      // Then, insert the new set of permissions
      if (permissionIds.length > 0) {
        const newLinks = permissionIds.map(permission_id => ({ role_id: roleId, permission_id }));
        const { error: insertError } = await supabase.from('role_permissions').insert(newLinks);
        if (insertError) throw insertError;
      }
      
      showNotification('Permissions updated successfully!', 'success');
      fetchData(); // Refetch all data
    } catch (error: any) {
      showNotification(`Failed to update permissions: ${error.message}`, 'error');
    }
  };

  return { loading, ...data, refetch: fetchData, createRole, updatePermissionsForRole };
}