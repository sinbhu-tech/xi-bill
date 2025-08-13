import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import { useRoles } from '../../hooks/employees/useRoles';
import LoadingSpinner from '../ui/LoadingSpinner';

export interface EmployeeFormData {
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

interface EmployeeFormProps {
  onSubmit: (formData: EmployeeFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  employeeToEdit?: any; 
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ onSubmit, onCancel, isLoading, employeeToEdit }) => {
  const [formData, setFormData] = useState<EmployeeFormData>({
    name: '',
    phone: '',
    role_id: '',
    address: '',
    id_proof_type: '',
    id_proof_number: '',
    bank_account_number: '',
    bank_ifsc_code: '',
    uan_number: '',
    pf_account_number: '',
  });

  const { manageableRoles, loading: rolesLoading } = useRoles();

  useEffect(() => {
    if (employeeToEdit) {
      setFormData({
        name: employeeToEdit.name || '',
        phone: employeeToEdit.phone || '',
        role_id: employeeToEdit.role_id || '',
        address: employeeToEdit.address || '',
        id_proof_type: employeeToEdit.id_proof_type || '',
        id_proof_number: employeeToEdit.id_proof_number || '',
        bank_account_number: employeeToEdit.bank_account_number || '',
        bank_ifsc_code: employeeToEdit.bank_ifsc_code || '',
        uan_number: employeeToEdit.uan_number || '',
        pf_account_number: employeeToEdit.pf_account_number || '',
      });
    }
  }, [employeeToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.role_id) {
        alert('Please select a role for the employee.');
        return;
    }
    onSubmit(formData);
  };

  if (rolesLoading) {
    return <div className="flex justify-center p-8"><LoadingSpinner /></div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
      <Input id="name" name="name" label="Full Name" value={formData.name} onChange={handleChange} required />
      <Input id="phone" name="phone" label="Mobile Number" type="tel" value={formData.phone} onChange={handleChange} required />
      <Textarea id="address" name="address" label="Address" value={formData.address} onChange={handleChange} />
      
      <h3 className="text-lg font-medium text-gray-900 pt-4">Role & Position</h3>
      <div>
        <label htmlFor="role_id" className="block text-sm font-medium text-gray-700 mb-1">Role</label>
        <select id="role_id" name="role_id" value={formData.role_id} onChange={handleChange} required className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm">
          <option value="" disabled>Select a role...</option>
          {manageableRoles.map(role => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
      </div>
      
      <h3 className="text-lg font-medium text-gray-900 pt-4">Identification & Financials</h3>
      <div className="grid grid-cols-2 gap-4">
        <Input id="id_proof_type" name="id_proof_type" label="ID Proof Type" value={formData.id_proof_type} onChange={handleChange} />
        <Input id="id_proof_number" name="id_proof_number" label="ID Proof Number" value={formData.id_proof_number} onChange={handleChange} />
        <Input id="bank_account_number" name="bank_account_number" label="Bank Account Number" value={formData.bank_account_number} onChange={handleChange} />
        <Input id="bank_ifsc_code" name="bank_ifsc_code" label="Bank IFSC Code" value={formData.bank_ifsc_code} onChange={handleChange} />
        <Input id="uan_number" name="uan_number" label="UAN Number" value={formData.uan_number} onChange={handleChange} />
        <Input id="pf_account_number" name="pf_account_number" label="PF Account Number" value={formData.pf_account_number} onChange={handleChange} />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : (employeeToEdit ? 'Update Employee' : 'Create Employee')}</Button>
      </div>
    </form>
  );
};

export default EmployeeForm;