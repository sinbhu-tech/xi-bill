import React, { useState, useEffect } from 'react';
import { Employee } from '../../types/common';
import Button from '../ui/Button';
import { useRoles } from '../../hooks/employees/useRoles';
import LoadingSpinner from '../ui/LoadingSpinner';

interface EnableLoginFormProps {
  employee: Employee;
  onSubmit: (formData: any) => void;
  onCancel: () => void;
  isLoading?: boolean;
  client_id: string; // Add client_id to the props
}

const EnableLoginForm: React.FC<EnableLoginFormProps> = ({ employee, onSubmit, onCancel, isLoading, client_id }) => {
  const { manageableRoles, loading: rolesLoading } = useRoles();
  const [roleId, setRoleId] = useState('');

  useEffect(() => {
    setRoleId((employee as any).role_id || '');
  }, [employee]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleId) {
        alert("A role must be assigned to enable login.");
        return;
    }

    // Find the full role object to get the name
    const selectedRole = manageableRoles.find(role => role.id === roleId);
    if (!selectedRole) {
        alert("Selected role not found. Please try again.");
        return;
    }

    // Build the complete payload with all required fields
    onSubmit({ 
      employeeId: employee.id,
      employeeName: employee.name,
      role_id: roleId,
      role_name: selectedRole.name, // Add the role name
      client_id: client_id, // Add the client_id
    });
  };

  if (rolesLoading) {
    return <div className="flex justify-center p-8"><LoadingSpinner /></div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-gray-600">
        This will create a login account for <strong>{employee.name}</strong>. A unique username and temporary password will be auto-generated.
      </p>
      <div>
        <label htmlFor="role_id" className="block text-sm font-medium text-gray-700 mb-1">Confirm or Assign Role</label>
         <select
          id="role_id"
          name="role_id"
          value={roleId}
          onChange={(e) => setRoleId(e.target.value)}
          required
          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
        >
          <option value="" disabled>Select a role...</option>
          {manageableRoles.map(role => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isLoading}>{isLoading ? 'Enabling...' : 'Confirm & Enable Login'}</Button>
      </div>
    </form>
  );
};

export default EnableLoginForm;