import React from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

interface NotificationToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ message, type, onClose }) => {
  const typeStyles = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  };

  const Icon = {
    success: CheckCircle,
    error: XCircle,
    info: Info,
  }[type];

  return (
    <div
      className={`flex items-center justify-between p-4 mb-3 rounded-md shadow-lg text-white ${typeStyles[type]} min-w-[300px] max-w-sm`}
      role="alert"
    >
      <div className="flex items-center">
        {Icon && <Icon className="h-5 w-5 mr-3" />}
        <span className="text-sm font-medium">{message}</span>
      </div>
      <button onClick={onClose} className="ml-4 p-1 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default NotificationToast;