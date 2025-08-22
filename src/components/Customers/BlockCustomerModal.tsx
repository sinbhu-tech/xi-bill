import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';

interface BlockCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerName: string;
  onSubmit: (reason: string) => void;
}

const BlockCustomerModal: React.FC<BlockCustomerModalProps> = ({ isOpen, onClose, customerName, onSubmit }) => {
  const [reason, setReason] = useState('');

  const handleSubmit = () => {
    if (reason.trim()) {
      onSubmit(reason.trim());
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Block Customer: ${customerName}`}>
      <div className="space-y-4">
        <p>Please provide a reason for blocking this customer. This reason will be shown to staff at the POS.</p>
        <Textarea
          id="block-reason"
          label="Reason for Blocking"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={handleSubmit} disabled={!reason.trim()}>Confirm Block</Button>
        </div>
      </div>
    </Modal>
  );
};

export default BlockCustomerModal;