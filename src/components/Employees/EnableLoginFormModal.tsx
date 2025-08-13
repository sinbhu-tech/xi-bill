import React from 'react';
import Modal from '../ui/Modal';
import EnableLoginForm from './EnableLoginForm';
import { Employee } from '../../types/common';

interface EnableLoginFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => void;
  employee: Employee | null;
  client_id: string; // Accept the client_id prop
}

const EnableLoginFormModal: React.FC<EnableLoginFormModalProps> = ({ isOpen, onClose, onSubmit, employee, client_id }) => {
  if (!employee) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Enable Login for ${employee.name}`}>
      <EnableLoginForm 
        employee={employee}
        onSubmit={onSubmit} 
        onCancel={onClose}
        client_id={client_id} // Pass the client_id prop to the form
      />
    </Modal>
  );
};

export default EnableLoginFormModal;