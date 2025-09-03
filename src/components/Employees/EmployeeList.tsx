// src/components/Employees/EmployeeList.tsx

import React from 'react';
import { Employee } from '../../types/common';
import { Edit, Trash2, KeyRound, RefreshCw } from 'lucide-react';
import Button from '../ui/Button';
import { usePermissions } from '../../hooks/auth/usePermissions';
import LoadingSpinner from '../ui/LoadingSpinner';

interface EmployeeListProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
  onEnableLogin: (employee: Employee) => void;
  onResetPassword: (employee: Employee) => void;
  resettingId: string | null; // This prop is now correctly defined
}

const EmployeeList: React.FC<EmployeeListProps> = ({ employees, onEdit, onDelete, onEnableLogin, onResetPassword, resettingId }) => {
  const { hasPermission } = usePermissions();
  
  if (employees.length === 0) {
    return <p className="text-center text-gray-500 py-8">No other employees found.</p>;
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="table-header-gradient text-white">
          <tr>
            <th className="px-6 py-3 text-left text-s font-large text-white bold uppercase">Name</th>
            <th className="px-6 py-3 text-left text-s font-large text-white bold uppercase">Role</th>
            <th className="px-6 py-3 text-left text-s font-large text-white bold uppercase">Username</th>
            <th className="px-6 py-3 text-left text-s font-large text-white bold uppercase">Login Access</th>
            <th className="px-6 py-3 text-right text-s font-large text-white bold uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                <div className="text-sm text-gray-500">{employee.phone}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{(employee.roles as any)?.name || 'N/A'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">{employee.email || 'N/A'}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                {employee.user_id ? (
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Enabled</span>
                ) : (
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Disabled</span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-1">
                {!employee.user_id && hasPermission('employee:manage_login') && (
                  <Button variant="outline" size="sm" onClick={() => onEnableLogin(employee)} icon={<KeyRound className="h-4 w-4"/>}>Enable Login</Button>
                )}
                {employee.user_id && hasPermission('employee:reset_password') && (
                  resettingId === employee.id ? (
                    <div className="inline-flex items-center justify-center w-[108px] h-[32px]"><LoadingSpinner size="sm" /></div>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => onResetPassword(employee)} icon={<RefreshCw className="h-4 w-4"/>}>Reset Pass</Button>
                  )
                )}
                {hasPermission('employee:edit') && (
                  <Button variant="ghost" size="icon" onClick={() => onEdit(employee)}><Edit className="h-4 w-4" /></Button>
                )}
                {hasPermission('employee:delete') && (
                  <Button variant="ghost" size="icon" onClick={() => onDelete(employee)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeList;