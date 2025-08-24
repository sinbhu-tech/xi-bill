import { useCallback, useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { Employee } from '../../types/common';

export interface EmployeeAddData {
  name: string;
  phone: string;
  role_id: string;
}

export function useMasterEmployees(clientId: string | undefined) {
  const { showNotification } = useNotification();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*, roles(id, name)') // Fetch role name and id
        .eq('client_id', clientId)
        .order('name');
      
      if (error) throw error;
      setEmployees(data || []);
    } catch (error: any) {
      showNotification('Failed to load employee list: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [clientId, showNotification]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const createEmployee = useCallback(async (employeeData: EmployeeAddData) => {
    if (!clientId) throw new Error("Client ID is missing.");
    const { error } = await supabase
      .from('employees')
      .insert({ ...employeeData, client_id: clientId });
    
    if (error) {
      showNotification(`Error creating employee: ${error.message}`, 'error');
      throw error;
    }
    showNotification('Employee created successfully!', 'success');
    fetchEmployees();
  }, [clientId, showNotification, fetchEmployees]);
  
  const enableLogin = useCallback(async (employee: Employee) => {
    if (!clientId || !employee.roles) throw new Error("Missing required data to enable login.");
    
    // This is the exact payload your Edge Function expects
    const loginData = {
      employeeId: employee.id,
      employeeName: employee.name,
      role_id: employee.roles.id,
      role_name: employee.roles.name,
      client_id: clientId
    };

    const { data, error } = await supabase.functions.invoke('enable-employee-login', { 
      body: loginData 
    });
    
    if (error) {
      showNotification(`Error enabling login: ${error.message}`, 'error');
      throw error;
    }
    showNotification('Login enabled successfully!', 'success');
    fetchEmployees();
    return data; // This will contain the username and tempPassword
  }, [clientId, showNotification, fetchEmployees]);

  return { loading, employees, createEmployee, enableLogin, refetchEmployees: fetchEmployees };
}