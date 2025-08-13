// src/components/Employees/EmployeeFormModal.tsx

import React from 'react';
import Modal from '../ui/Modal';
import EmployeeForm from './EmployeeForm';
import { Employee } from '../../hooks/employees/useEmployees';

interface EmployeeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => void;
  employeeToEdit?: Employee | null; // Optional prop for editing
}

const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({ isOpen, onClose, onSubmit, employeeToEdit }) => {
  const title = employeeToEdit ? 'Edit Employee' : 'Add New Employee';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <EmployeeForm 
        onSubmit={onSubmit} 
        onCancel={onClose} 
        employeeToEdit={employeeToEdit} 
      />
    </Modal>
  );
};

export default EmployeeFormModal;