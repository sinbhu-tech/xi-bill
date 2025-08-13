import React from 'react';
import { User, Mail, Phone, MapPin, Star, Edit, Archive, Users as UsersIcon, Gift, RefreshCw } from 'lucide-react';
import { CustomerWithRewardPoints } from '../../hooks/Customers/useCustomers';
import Button from '../ui/Button';

interface CustomerCardProps {
  customer: CustomerWithRewardPoints;
  onEdit: (customer: CustomerWithRewardPoints) => void;
  onDeactivate: (customerId: string, customerName: string) => void;
  onReactivate: (customerId: string, customerName: string) => void;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onEdit, onDeactivate, onReactivate }) => {
  const cardClasses = `bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-200 ${
    !customer.is_active ? 'opacity-60 bg-gray-50' : ''
  }`;

  return (
    <div className={cardClasses}> 
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
            <UsersIcon className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{customer.name}</h3>
            {!customer.is_active && (
              <span className="text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">INACTIVE</span>
            )}
          </div>
        </div>
        {customer.is_vip && (
          <Star className="h-5 w-5 text-yellow-500 fill-current" />
        )}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <Phone className="h-4 w-4 mr-2" />
          {customer.mobile}
        </div>
        {customer.email && (
          <div className="flex items-center text-sm text-gray-600">
            <Mail className="h-4 w-4 mr-2" />
            {customer.email}
          </div>
        )}
        <div className="flex items-start text-sm text-gray-600">
          <MapPin className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
          <span className="line-clamp-2">{customer.address}</span>
        </div>
      </div>

      <div className="border-t pt-4">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <p className="text-sm text-gray-600">Total Spend</p>
            <p className="font-semibold text-green-600">₹{customer.total_spend.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Visits</p>
            <p className="font-semibold text-purple-600">{customer.visit_count}</p>
          </div>
        </div>
      </div>

      <div className="border-t pt-4 mt-4">
        <div className="flex items-center space-x-2 text-gray-700 font-semibold mb-2">
          <Gift className="h-5 w-5 text-indigo-600" />
          <span>Reward Points</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <p className="text-gray-600">Available:</p>
          <p className="font-bold text-indigo-600">{customer.totalRewardPoints} pts</p>
        </div>
        {customer.expiringPointsInNextMonth && customer.expiringPointsInNextMonth.length > 0 && (
          <div className="mt-2 text-xs text-red-500">
            <p className="font-medium">Expiring Soon:</p>
            {customer.expiringPointsInNextMonth.map((item, index) => (
              <p key={index} className="pl-2">
                {item.points} pts on {new Date(item.expiryDate).toLocaleDateString()}
              </p>
            ))}
          </div>
        )}
        {customer.totalRewardPoints === 0 && (!customer.expiringPointsInNextMonth || customer.expiringPointsInNextMonth.length === 0) && (
          <p className="mt-2 text-sm text-gray-500">No active reward points.</p>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t">
        <div className="text-sm text-gray-600">
          <span>Joined {new Date(customer.created_at).toLocaleDateString()}</span>
        </div>
        <div className="flex space-x-2">
          {customer.is_active ? (
            <>
              <Button variant="outline" size="sm" icon={<Edit className="h-4 w-4" />} onClick={() => onEdit(customer)} title="Edit Customer">Edit</Button>
              <Button variant="danger" size="sm" icon={<Archive className="h-4 w-4" />} onClick={() => onDeactivate(customer.id, customer.name)} title="Deactivate Customer">Deactivate</Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" icon={<RefreshCw className="h-4 w-4" />} onClick={() => onReactivate(customer.id, customer.name)} title="Reactivate Customer">Reactivate</Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerCard;