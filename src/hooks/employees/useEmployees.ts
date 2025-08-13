import { useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useSupabaseQuery } from '../common/useSupabaseQuery';
import { useNotification } from '../../context/NotificationContext';

// Interface definitions (no changes needed here)
export interface EmployeeAddData {
  name: string;
  phone: string;
  role_id: string;
  address?: string;
  id_proof_type?: string;
  id_proof_number?: string;
  bank_account_number?: string;
  bank_ifsc_code?: string;
  uan_number?: string;
  pf_account_number?: string;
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
    // --- FIX #1: Use user.client_id instead of user.client.id ---
    filter: { column: 'client_id', value: user?.client_id || '', operator: 'eq' },
    orderBy: { column: 'name', ascending: true },
    select: '*, roles(name)',
  });
  
  const addEmployee = useCallback(async (employeeData: EmployeeAddData) => {
    if (!user) throw new Error("User not found.");
    // --- FIX #2: Use user.client_id instead of user.client.id ---
    const { error } = await supabase.from('employees').insert({ ...employeeData, client_id: user.client_id });
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    showNotification('Employee added successfully!', 'success');
    refetch(); // Refetch the list after adding
  }, [user, showNotification, refetch]);
  
  const updateEmployee = useCallback(async (employeeId: string, updatedData: EmployeeUpdateData) => {
    const { error } = await supabase.from('employees').update(updatedData).eq('id', employeeId);
    if (error) { showNotification(`Error updating employee: ${error.message}`, 'error'); throw error; }
    showNotification('Employee updated successfully!', 'success');
    refetch(); // Refetch the list after updating
  }, [showNotification, refetch]);

  const deleteEmployee = useCallback(async (employeeId: string) => {
    // --- FIX: This now calls our secure Edge Function ---
    const { error } = await supabase.functions.invoke('delete-employee', { 
      body: { employeeId } 
    });

    if (error) { 
      showNotification(`Error deleting employee: ${error.message}`, 'error'); 
      throw error; 
    }
    showNotification('Employee deleted successfully!', 'success');
    refetch();
  }, [showNotification, refetch]);
  
  const enableLogin = useCallback(async (loginData: { employeeId: string; employeeName: string; role_id: string; role_name: string; client_id: string; }) => {
    const { data, error } = await supabase.functions.invoke('enable-employee-login', { body: loginData });
    if (error) { showNotification(`Error enabling login: ${error.message}`, 'error'); throw error; }
    showNotification('Login enabled successfully!', 'success');
    refetch();
    return data;
  }, [showNotification, refetch]);

  const resetPassword = useCallback(async (employeeId: string) => {
    const { data, error } = await supabase.functions.invoke('reset-password', { body: { employeeId } });
    if (error) { showNotification(`Error resetting password: ${error.message}`, 'error'); throw error; }
    showNotification('Password reset successfully!', 'success');
    return data;
  }, [showNotification]);

  return { 
    employees: (employees || []) as any[],
    loading: loading || !user, 
    error,
    addEmployee, 
    updateEmployee, 
    deleteEmployee,
    enableLogin,
    resetPassword,
    refetchEmployees: refetch 
  };
};