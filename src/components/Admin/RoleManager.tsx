import React, { useState, useEffect } from 'react';
import { useMasterRoles } from '../../hooks/admin/useMasterRoles';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Plus, Check } from 'lucide-react';
import LoadingSpinner from '../ui/LoadingSpinner';
import CreateRoleModal from './CreateRoleModal';
import { Role } from '../../types/common';

const RoleManager: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const { roles, permissions, role_permissions, loading, refetch, createRole, updatePermissionsForRole } = useMasterRoles(clientId);

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [assignedPermissions, setAssignedPermissions] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (selectedRole) {
      const currentPermissions = role_permissions
        .filter(rp => rp.role_id === selectedRole.id)
        .map(rp => rp.permission_id);
      setAssignedPermissions(new Set(currentPermissions));
    } else {
      setAssignedPermissions(new Set());
    }
  }, [selectedRole, role_permissions]);

  const handlePermissionToggle = (permissionId: string) => {
    setAssignedPermissions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(permissionId)) {
        newSet.delete(permissionId);
      } else {
        newSet.add(permissionId);
      }
      return newSet;
    });
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setIsSaving(true);
    await updatePermissionsForRole(selectedRole.id, Array.from(assignedPermissions));
    setIsSaving(false);
  };
  
  if (loading) {
    return <div className="flex justify-center p-8"><LoadingSpinner /></div>;
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Panel: Roles List */}
        <Card className="md:col-span-1">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Roles</CardTitle>
              <Button size="sm" icon={<Plus size={16} />} onClick={() => setIsModalOpen(true)}>New Role</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {roles.map(role => (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role)}
                  className={`w-full text-left p-2 rounded-md transition-colors ${selectedRole?.id === role.id ? 'bg-purple-100 text-purple-800' : 'hover:bg-gray-100'}`}
                >
                  {role.name}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right Panel: Permissions Checklist */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
                <CardTitle>Permissions for: <span className="text-purple-700">{selectedRole?.name || '...'}</span></CardTitle>
                {selectedRole && <Button size="sm" icon={<Check size={16} />} onClick={handleSavePermissions} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Permissions'}</Button>}
            </div>
          </CardHeader>
          <CardContent className="max-h-[60vh] overflow-y-auto">
            {!selectedRole ? (
                <p className="text-gray-500">Select a role on the left to manage its permissions.</p>
            ) : (
                <div className="space-y-3">
                    {permissions.map(permission => (
                        <label key={permission.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-md cursor-pointer">
                            <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                checked={assignedPermissions.has(permission.id)}
                                onChange={() => handlePermissionToggle(permission.id)}
                            />
                            <div>
                                <span className="font-medium text-gray-800">{permission.action}</span>
                                <p className="text-xs text-gray-500">{permission.description}</p>
                            </div>
                        </label>
                    ))}
                </div>
            )}
          </CardContent>
        </Card>
      </div>
      <CreateRoleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={createRole}
      />
    </>
  );
};

export default RoleManager;