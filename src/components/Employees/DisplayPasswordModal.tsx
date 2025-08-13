import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useNotification } from '../../context/NotificationContext';
import { Copy } from 'lucide-react';

interface DisplayPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  tempPassword?: string | null;
}

const DisplayPasswordModal: React.FC<DisplayPasswordModalProps> = ({ isOpen, onClose, username, tempPassword }) => {
  const { showNotification } = useNotification();

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showNotification('Password copied to clipboard!', 'success');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Login Credentials">
      <div className="space-y-4 text-center">
        <p className="text-gray-600">Please share these credentials securely with the employee.</p>
        <div>
          <p className="text-sm font-medium text-gray-500">Username</p>
          <p className="text-lg font-bold text-gray-800 font-mono">{username}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">Temporary Password</p>
          <div className="flex items-center justify-center space-x-2 mt-1">
            <p className="text-lg font-bold text-purple-600 font-mono p-2 bg-purple-50 rounded-md">{tempPassword}</p>
            <Button size="icon" variant="ghost" onClick={() => handleCopy(tempPassword || '')}>
                <Copy className="h-4 w-4"/>
            </Button>
          </div>
        </div>
        <p className="text-xs text-red-500 pt-2">The employee will be required to change this password on their first login.</p>
        <div className="pt-4">
            <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
};

export default DisplayPasswordModal;