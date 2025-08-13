// src/components/Employees/Employees.tsx

import React, { useState, useMemo } from 'react';
import { useEmployees, EmployeeAddData, EmployeeUpdateData } from '../../hooks/employees/useEmployees';
import { Employee } from '../../types/common';
import EmployeeList from './EmployeeList';
import EmployeeFormModal from './EmployeeFormModal';
import EnableLoginFormModal from './EnableLoginFormModal';
import DisplayPasswordModal from './DisplayPasswordModal';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import { Plus } from 'lucide-react';
import { usePermissions } from '../../hooks/auth/usePermissions';
import { useUser } from '../../context/UserContext'; // CORRECTED: Use the new unified hook

const Employees: React.FC = () => {
  const { hasPermission } = usePermissions();
  const { user } = useUser(); // CORRECTED: Use the new unified hook
  const { employees, loading, addEmployee, updateEmployee, deleteEmployee, enableLogin, resetPassword } = useEmployees();
  
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [loginEmployee, setLoginEmployee] = useState<Employee | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [passwordInfo, setPasswordInfo] = useState<{username: string, tempPassword?: string} | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);

  const filteredEmployees = useMemo(() => {
    if (!user) return employees;
    return employees.filter(employee => employee.user_id !== user.id);
  }, [employees, user]);

  const handleAddClick = () => {
    setEditingEmployee(null);
    setIsEditModalOpen(true);
  };

  const handleEditClick = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsEditModalOpen(true);
  };
  
  const handleEnableLoginClick = (employee: Employee) => {
    setLoginEmployee(employee);
    setIsLoginModalOpen(true);
  };

  const handleSubmit = async (formData: any) => {
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, formData as EmployeeUpdateData);
      } else {
        await addEmployee(formData as EmployeeAddData);
      }
      setIsEditModalOpen(false);
      setEditingEmployee(null);
    } catch (error) {
      console.error("Failed to save employee:", error);
    }
  };

  const handleDelete = async (employee: Employee) => {
    if (window.confirm(`Are you sure you want to delete ${employee.name}?`)) {
      await deleteEmployee(employee.id);
    }
  };
  
  const handleEnableLoginSubmit = async (formData: any) => {
    try {
        const result = await enableLogin(formData);
        setIsLoginModalOpen(false);
        setPasswordInfo({ username: result.username, tempPassword: result.tempPassword });
    } catch (error) {
        console.error("Failed to enable login:", error);
    }
  };

  const handleResetPassword = async (employee: Employee) => {
    if (window.confirm(`Are you sure you want to reset the password for ${employee.name}?`)) {
      setResettingId(employee.id);
      try {
        const result = await resetPassword(employee.id);
        setPasswordInfo({ username: employee.username || '', tempPassword: result.tempPassword });
      } catch(error) {
        console.error("Failed to reset password:", error);
      } finally {
        setResettingId(null);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Employee Management</h2>
        {hasPermission('employee:create') && (
          <Button onClick={handleAddClick} icon={<Plus className="h-4 w-4"/>}>Add Employee</Button>
        )}
      </div>
      
      {loading ? (
        <LoadingSpinner />
      ) : (
        <EmployeeList 
          employees={filteredEmployees} 
          onEdit={handleEditClick} 
          onDelete={handleDelete}
          onEnableLogin={handleEnableLoginClick}
          onResetPassword={handleResetPassword}
          resettingId={resettingId}
        />
      )}
      
      {isEditModalOpen && (
        <EmployeeFormModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleSubmit}
          employeeToEdit={editingEmployee}
        />
      )}
      
      {isLoginModalOpen && (
        <EnableLoginFormModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSubmit={handleEnableLoginSubmit}
          employee={loginEmployee}
          client_id={user?.client_id ?? ''}
        />
      )}

      {passwordInfo && (
        <DisplayPasswordModal
          isOpen={!!passwordInfo}
          onClose={() => setPasswordInfo(null)}
          username={passwordInfo.username}
          tempPassword={passwordInfo.tempPassword}
        />
      )}
    </div>
  );
};

export default Employees;