import { useState, useEffect } from 'react';
import { useUser } from '../../context/UserContext';
import { supabase } from '../../lib/supabase';

export const usePermissions = () => {
  const { user } = useUser();
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      supabase.rpc('get_user_permissions')
        .then(({ data, error }) => {
          if (error) {
            console.error('Error fetching permissions:', error);
            setPermissions([]);
          } else {
            setPermissions(data || []);
          }
          setIsLoading(false);
        });
    } else {
      setPermissions([]);
      setIsLoading(false);
    }
  }, [user]);

  const hasPermission = (permissionName: string): boolean => {
    return permissions.includes(permissionName);
  };

  return { hasPermission, isLoading };
};