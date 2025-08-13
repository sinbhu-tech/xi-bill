import React from 'react';
import { Sale } from '../../types/common';
import Button from '../ui/Button';

interface PaymentSummaryProps {
  subtotal: number;
  discountAmount: number; // This is now total discount (manual + offer)
  totalAmountBeforePoints: number; // NEW: Amount before points redemption
  finalTotalAmount: number; // NEW: Final amount after points
  paymentMethod: Sale['payment_method'];
  setPaymentMethod: (method: Sale['payment_method']) => void;
  pointsToRedeem: number; // NEW: Points currently set for redemption
}

const PaymentSummary: React.FC<PaymentSummaryProps> = ({
  subtotal,
  discountAmount,
  totalAmountBeforePoints,
  finalTotalAmount,
  paymentMethod,
  setPaymentMethod,
  pointsToRedeem,
}) => {
  return (
    <div className="space-y-3 p-3 bg-gray-50 rounded-xl shadow-inner border border-gray-200">
      <div className="flex justify-between text-sm text-gray-700">
        <span>Subtotal:</span>
        <span className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
      </div>
      <div className="flex justify-between text-sm text-gray-700">
        <span>Discount:</span>
        <span className="font-semibold text-red-600">- ₹{discountAmount.toLocaleString('en-IN')}</span>
      </div>

      {pointsToRedeem > 0 && ( // Display points redemption if applicable
        <div className="flex justify-between text-sm text-gray-700">
          <span>Points Redeemed:</span>
          <span className="font-semibold text-indigo-600">- ₹{pointsToRedeem.toLocaleString('en-IN')}</span>
        </div>
      )}

      {/* Display Total before points, if points are redeemed */}
      {pointsToRedeem > 0 && (
        <div className="flex justify-between text-base font-semibold text-gray-800 border-t pt-2 mt-2">
          <span>Amount (before points):</span>
          <span>₹{totalAmountBeforePoints.toLocaleString('en-IN')}</span>
        </div>
      )}

      <div className="flex justify-between text-xl font-extrabold text-gray-900 border-t-2 border-gray-300 pt-3 mt-3">
        <span>Total:</span>
        <span>₹{finalTotalAmount.toLocaleString('en-IN')}</span>
      </div>

      <div className="mt-4">
        <label className="block text-sm font-semibold text-gray-800 mb-2">Payment Method</label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={paymentMethod === 'Cash' ? 'gradient' : 'outline'}
            size="sm"
            onClick={() => setPaymentMethod('Cash')}
          >
            Cash
          </Button>
          <Button
            variant={paymentMethod === 'Card' ? 'gradient' : 'outline'}
            size="sm"
            onClick={() => setPaymentMethod('Card')}
          >
            Card
          </Button>
          <Button
            variant={paymentMethod === 'UPI' ? 'gradient' : 'outline'}
            size="sm"
            onClick={() => setPaymentMethod('UPI')}
          >
            UPI
          </Button>
          <Button
            variant={paymentMethod === 'Points' ? 'gradient' : 'outline'}
            size="sm"
            onClick={() => setPaymentMethod('Points')}
            disabled={pointsToRedeem === 0} // Disable if no points are set for redemption
          >
            Points
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSummary;