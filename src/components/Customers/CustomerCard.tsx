// src/components/Customers/CustomerCard.tsx
import React from 'react';
import { Edit, Ban, CheckCircle, Phone, Mail, Cake, Heart } from 'lucide-react';
import { CustomerWithStats } from '../../hooks/Customers/useCustomers';
import Button from '../ui/Button';

interface CustomerCardProps {
  customer: CustomerWithStats;
  onEdit: (customer: CustomerWithStats) => void;
  onBlock: (customer: CustomerWithStats) => void;
  onUnblock: (customer: CustomerWithStats) => void;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onEdit, onBlock, onUnblock }) => {
  const cardClasses = `bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-200 flex flex-col overflow-hidden`;

  return (
    <div className={cardClasses}> 
      {/* Top section with Tag */}
      <div className="p-4 flex justify-between items-start" style={{ borderTop: `4px solid ${customer.tag_color}` }}>
        <div>
          <h3 className="font-bold text-lg text-gray-900">{customer.name}</h3>
          <p className="text-sm text-gray-600 flex items-center gap-2"><Phone size={14} /> {customer.mobile}</p>
        </div>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full`} style={{ backgroundColor: customer.tag_color, color: '#fff' }}>{customer.tag}</span>
      </div>

      {customer.is_blocked && (
        <div className="mx-4 p-2 bg-red-100 text-red-800 rounded-md text-sm flex items-center gap-2">
          <Ban size={16} />
          <div>
            <p className="font-semibold">Blocked: <span className="font-normal">{customer.block_reason}</span></p>
          </div>
        </div>
      )}

      {/* Details Section */}
      <div className="p-4 space-y-2">
        <p className="text-sm text-gray-500">{customer.customer_type}</p>
        {customer.email && <p className="text-sm text-gray-600 flex items-center gap-2"><Mail size={14} /> {customer.email}</p>}
        {customer.birthday && <p className="text-sm text-gray-600 flex items-center gap-2"><Cake size={14} /> {customer.birthday}</p>}
        {customer.anniversary && <p className="text-sm text-gray-600 flex items-center gap-2"><Heart size={14} /> {customer.anniversary}</p>}
      </div>

      {/* Stats Section */}
      <div className="px-4 py-2 border-t border-b">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-gray-500">Spend</p>
            <p className="font-semibold text-gray-800">₹{customer.total_spend.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Visits</p>
            <p className="font-semibold text-gray-800">{customer.visit_count}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Points</p>
            <p className="font-semibold text-gray-800">{customer.total_reward_points}</p>
          </div>
        </div>
      </div>

      {/* Actions Section */}
      <div className="p-4 flex items-center justify-end space-x-2 bg-gray-50">
        <Button variant="outline" size="sm" icon={<Edit className="h-4 w-4" />} onClick={() => onEdit(customer)} title="Edit Customer">Edit</Button>
        {customer.is_blocked ? (
          <Button variant="secondary" size="sm" icon={<CheckCircle className="h-4 w-4" />} onClick={() => onUnblock(customer)} title="Unblock Customer">Unblock</Button>
        ) : (
          <Button variant="danger" size="sm" icon={<Ban className="h-4 w-4" />} onClick={() => onBlock(customer)} title="Block Customer">Block</Button>
        )}
      </div>
    </div>
  );
};

export default CustomerCard;
