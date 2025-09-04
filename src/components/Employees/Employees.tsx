import React, { useState, useMemo } from 'react';
import { useEmployees, EmployeeAddData, EmployeeUpdateData } from '../../hooks/employees/useEmployees';
import { Employee } from '../../types/common';
import EmployeeList from './EmployeeList';
import EmployeeFormModal from './EmployeeFormModal';
import EnableLoginFormModal from './EnableLoginFormModal';
import DisplayPasswordModal from './DisplayPasswordModal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import LoadingSpinner from '../ui/LoadingSpinner';
import { Plus, RefreshCw, Search } from 'lucide-react';
import { usePermissions } from '../../hooks/auth/usePermissions';
import { useUser } from '../../context/UserContext';

const Employees: React.FC = () => {
  const { hasPermission } = usePermissions();
  const { user } = useUser();
  const { 
    employees, loading, addEmployee, updateEmployee, deleteEmployee, 
    enableLogin, resetPassword, disableLogin, refetchEmployees 
  } = useEmployees();
  
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [loginEmployee, setLoginEmployee] = useState<Employee | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [passwordInfo, setPasswordInfo] = useState<{username: string, tempPassword?: string} | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEmployees = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return employees;
    return employees.filter(e => 
      e.name.toLowerCase().includes(term) ||
      e.phone?.toLowerCase().includes(term) ||
      e.email?.toLowerCase().includes(term)
    );
  }, [employees, searchTerm]);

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

  const handleDisableLogin = async (employee: Employee) => {
    if (window.confirm(`Are you sure you want to disable login for ${employee.name}? They will not be able to access the system.`)) {
      if(employee.user_id) await disableLogin(employee.user_id);
    }
  };
  
  const handleReEnableLogin = async (employee: Employee) => {
    if (window.confirm(`Are you sure you want to re-enable login for ${employee.name}? This will mark them as active and trigger a password reset email.`)) {
      setResettingId(employee.id);
      try {
        await updateEmployee(employee.id, { is_active: true });
        const result = await resetPassword(employee.id);
        
        // MODIFIED: Added refetchEmployees() to update the UI immediately
        refetchEmployees();

        if (result?.tempPassword) {
          setPasswordInfo({ username: employee.email || 'N/A', tempPassword: result.tempPassword });
        }
      } catch (error) {
        console.error("Failed to re-enable employee:", error);
      } finally {
        setResettingId(null);
      }
    }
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
      refetchEmployees();
    } catch (error) {
      console.error("Failed to save employee:", error);
    }
  };

  const handleDelete = async (employee: Employee) => {
    if (window.confirm(`Are you sure you want to delete ${employee.name}? This will also delete their login account.`)) {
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
        setPasswordInfo({ username: employee.email || 'N/A', tempPassword: result.tempPassword });
      } catch(error) {
        console.error("Failed to reset password:", error);
      } finally {
        setResettingId(null);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Employee Management</h2>
          <p className="text-sm text-gray-500">Manage your team members and their access.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={refetchEmployees} variant="outline" icon={<RefreshCw className="h-4 w-4"/>}>Refresh</Button>
          {hasPermission('employee:create') && (
            <Button onClick={handleAddClick} icon={<Plus className="h-4 w-4"/>}>Add Employee</Button>
          )}
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-md">
        <Input
          id="employee-search"
          placeholder="Search by name, phone, or username..."
          icon={<Search size={16} className="text-gray-400" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <EmployeeList 
          employees={filteredEmployees}
          onEdit={handleEditClick} 
          onDelete={handleDelete}
          onEnableLogin={handleEnableLoginClick}
          onDisableLogin={handleDisableLogin}
          onReEnableLogin={handleReEnableLogin}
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