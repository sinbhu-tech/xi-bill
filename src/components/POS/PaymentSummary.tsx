import React from 'react';
import { Sale } from '../../types/common';
import Button from '../ui/Button';

interface PaymentSummaryProps {
  subtotal: number;
  totalDiscount: number;
  finalTotalAmount: number;
  paymentMethod: Sale['payment_method'];
  setPaymentMethod: (method: Sale['payment_method']) => void;
  pointsToRedeem: number;
  totalItems: number;
}

const PaymentSummary: React.FC<PaymentSummaryProps> = ({
  subtotal, totalDiscount, finalTotalAmount, paymentMethod, setPaymentMethod, pointsToRedeem, totalItems,
}) => {
  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between"><span className="text-gray-600">Total Items:</span><span className="font-semibold">{totalItems}</span></div>
      <div className="flex justify-between"><span className="text-gray-600">Subtotal:</span><span className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</span></div>
      {totalDiscount > 0 && <div className="flex justify-between"><span className="text-gray-600">Discount:</span><span className="font-semibold text-red-600">- ₹{totalDiscount.toLocaleString('en-IN')}</span></div>}
      {pointsToRedeem > 0 && <div className="flex justify-between"><span className="text-gray-600">Points Redeemed:</span><span className="font-semibold text-indigo-600">- ₹{pointsToRedeem.toLocaleString('en-IN')}</span></div>}
      <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2"><span >Total:</span><span>₹{finalTotalAmount.toLocaleString('en-IN')}</span></div>
      <div className="pt-2">
        <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
        <div className="grid grid-cols-2 gap-2">
          <Button variant={paymentMethod === 'Cash' ? 'primary' : 'outline'} size="sm" onClick={() => setPaymentMethod('Cash')}>Cash</Button>
          <Button variant={paymentMethod === 'Card' ? 'primary' : 'outline'} size="sm" onClick={() => setPaymentMethod('Card')}>Card</Button>
          <Button variant={paymentMethod === 'UPI' ? 'primary' : 'outline'} size="sm" onClick={() => setPaymentMethod('UPI')}>UPI</Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSummary;
