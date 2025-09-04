import React from 'react';
import { Employee } from '../../types/common';
import { Edit, Trash2, KeyRound, RefreshCw, UserCheck, UserX } from 'lucide-react';
import Button from '../ui/Button';
import { usePermissions } from '../../hooks/auth/usePermissions';
import LoadingSpinner from '../ui/LoadingSpinner';

interface EmployeeListProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
  onEnableLogin: (employee: Employee) => void;
  onDisableLogin: (employee: Employee) => void;
  onReEnableLogin: (employee: Employee) => void;
  onResetPassword: (employee: Employee) => void;
  resettingId: string | null;
}

const EmployeeList: React.FC<EmployeeListProps> = ({ employees, onEdit, onDelete, onEnableLogin, onDisableLogin, onReEnableLogin, onResetPassword, resettingId }) => {
  const { hasPermission } = usePermissions();
  
  if (employees.length === 0) {
    return <p className="text-center text-gray-500 py-8">No other employees found.</p>;
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="table-header-gradient text-white">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">Role</th>
              {/* MODIFIED: Added Username column back */}
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">Username</th>
              <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">Login Status</th>
              <th className="px-6 py-3 text-right text-xs font-bold uppercase tracking-wider">Actions</th>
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
                {/* MODIFIED: Added Username data cell back */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">{employee.email || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {employee.is_active ? 
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Enabled</span> :
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Disabled</span>
                  }
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-1">
                   {employee.is_active ? 
                     <Button variant="outline" size="sm" onClick={() => onDisableLogin(employee)} icon={<UserX className="h-4 w-4"/>}>Disable</Button> :
                     <Button variant="outline" size="sm" onClick={() => onReEnableLogin(employee)} icon={<UserCheck className="h-4 w-4"/>}>Enable</Button>
                   }
                   {employee.user_id && hasPermission('employee:reset_password') && (
                     resettingId === employee.id ? 
                       <div className="inline-flex items-center justify-center w-[108px] h-[32px]"><LoadingSpinner size="sm" /></div> : 
                       <Button variant="secondary" size="sm" onClick={() => onResetPassword(employee)} icon={<RefreshCw className="h-4 w-4"/>}>Reset Pass</Button>
                   )}
                   {hasPermission('employee:update') && (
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

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-gray-200">
        {employees.map(employee => (
          <div key={employee.id} className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-gray-900">{employee.name}</p>
                <p className="text-sm text-gray-500">{(employee.roles as any)?.name || 'N/A'}</p>
                {/* MODIFIED: Added Username back to mobile view */}
                <p className="text-sm text-gray-700 font-mono mt-1">{employee.email || 'N/A'}</p>
              </div>
              {employee.is_active ? 
                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Enabled</span> :
                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Disabled</span>
              }
            </div>
            <div className="flex justify-end items-center gap-2 border-t pt-3">
               {employee.is_active ? 
                 <Button variant="outline" size="sm" onClick={() => onDisableLogin(employee)} icon={<UserX className="h-4 w-4"/>}>Disable</Button> :
                 <Button variant="outline" size="sm" onClick={() => onReEnableLogin(employee)} icon={<UserCheck className="h-4 w-4"/>}>Enable</Button>
               }
               {employee.user_id && hasPermission('employee:reset_password') && (
                 resettingId === employee.id ? 
                   <div className="inline-flex items-center justify-center h-[32px]"><LoadingSpinner size="sm" /></div> :
                   <Button variant="secondary" size="sm" onClick={() => onResetPassword(employee)} icon={<RefreshCw className="h-4 w-4"/>}>Reset Pass</Button>
               )}
               {hasPermission('employee:update') && (
                 <Button variant="ghost" size="icon" onClick={() => onEdit(employee)}><Edit className="h-4 w-4" /></Button>
               )}
               {hasPermission('employee:delete') && (
                 <Button variant="ghost" size="icon" onClick={() => onDelete(employee)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
               )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmployeeList;