import { useUser } from '../../context/UserContext';

export const usePermissions = () => {
  const { user, permissions, permissionsLoading } = useUser();

  const hasPermission = (permissionName: string): boolean => {
    // If there's no user or permissions are empty, they have no permission.
    if (!user || permissions.length === 0) {
      return false;
    }
    // Check if the permissionName is in the array of permissions from the context.
    return permissions.includes(permissionName);
  };

  // Return the loading state from the context.
  return { hasPermission, isLoading: permissionsLoading };
};