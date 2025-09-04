import { useCallback, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useSupabaseQuery } from '../common/useSupabaseQuery';
import { useNotification } from '../../context/NotificationContext';
import { Employee } from '../../types/common';

export interface EmployeeAddData {
  name: string;
  phone: string;
  role_id: string;
  address?: string;
}
export type EmployeeUpdateData = Partial<EmployeeAddData>;

export const useEmployees = () => {
  const { user } = useUser();
  const { showNotification } = useNotification();

  const {
    data: employees,
    loading,
    error,
    refetch,
  } = useSupabaseQuery('employees', {
    enabled: !!user?.client_id,
    filter: { column: 'client_id', value: user?.client_id || '', operator: 'eq' },
    orderBy: { column: 'name', ascending: true },
    select: '*, roles(name)',
  });
  
  const filteredEmployees = useMemo(() => {
    if (!user || !employees) return [];
    return (employees as Employee[]).filter(employee => employee.user_id !== user.id);
  }, [employees, user]);

  const addEmployee = useCallback(async (employeeData: EmployeeAddData) => {
    if (!user) throw new Error("User not found.");
    const { error } = await supabase.from('employees').insert({ ...employeeData, client_id: user.client_id });
    if (error) { showNotification(`Error adding employee: ${error.message}`, 'error'); throw error; }
    showNotification('Employee added successfully!', 'success');
  }, [user, showNotification]);
  
  const updateEmployee = useCallback(async (employeeId: string, updatedData: EmployeeUpdateData) => {
    const { error } = await supabase.from('employees').update(updatedData).eq('id', employeeId);
    if (error) { showNotification(`Error updating employee: ${error.message}`, 'error'); throw error; }
    showNotification('Employee updated successfully!', 'success');
  }, [showNotification]);

  const deleteEmployee = useCallback(async (employeeId: string) => {
    const { error } = await supabase.functions.invoke('delete-employee', { 
      body: { employeeId } 
    });
    if (error) { showNotification(`Error deleting employee: ${error.message}`, 'error'); throw error; }
    showNotification('Employee deleted successfully!', 'success');
  }, [showNotification]);
  
  const enableLogin = useCallback(async (loginData: { employeeId: string; employeeName: string; role_id: string; role_name: string; client_id: string; }) => {
    const { data, error } = await supabase.functions.invoke('enable-employee-login', { body: loginData });
    if (error) { showNotification(`Error enabling login: ${error.message}`, 'error'); throw error; }
    return data;
  }, [showNotification]);

  const resetPassword = useCallback(async (employeeId: string) => {
    const { data, error } = await supabase.functions.invoke('reset-password', { body: { employeeId } });
    if (error) { showNotification(`Error resetting password: ${error.message}`, 'error'); throw error; }
    return data;
  }, [showNotification]);

  const disableLogin = useCallback(async (userId: string) => {
    const { error } = await supabase.functions.invoke('disable-employee-login', {
      body: { userId }
    });
    if (error) { showNotification(`Error disabling login: ${error.message}`, 'error'); throw error; }
    showNotification('Employee login has been disabled.', 'success');
    refetch();
  }, [showNotification, refetch]);
  
  return { 
    employees: filteredEmployees,
    loading: loading || !user, 
    error,
    addEmployee, 
    updateEmployee, 
    deleteEmployee,
    enableLogin,
    resetPassword,
    disableLogin,
    refetchEmployees: refetch 
  };
};