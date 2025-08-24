import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { useMasterRoles } from '../../hooks/admin/useMasterRoles';
import { useParams } from 'react-router-dom';
import LoadingSpinner from '../ui/LoadingSpinner';

interface CreateEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (employeeData: any) => Promise<void>;
}

const CreateEmployeeModal: React.FC<CreateEmployeeModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const { clientId } = useParams<{ clientId: string }>();
  const { roles, loading: rolesLoading } = useMasterRoles(clientId);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [roleId, setRoleId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleId) {
      alert("Please assign a role.");
      return;
    }
    setIsSubmitting(true);
    await onSubmit({ name, phone, role_id: roleId });
    setIsSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Employee">
      {rolesLoading ? (
        <LoadingSpinner />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input id="name" label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input id="phone" label="Phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700">Assign Role</label>
            <Select onValueChange={setRoleId} value={roleId} required>
              <SelectTrigger><SelectValue placeholder="Select a role..." /></SelectTrigger>
              <SelectContent>
                {roles.map(role => (
                  <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Employee'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default CreateEmployeeModal;