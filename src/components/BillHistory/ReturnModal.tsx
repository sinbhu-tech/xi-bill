// src/components/BillHistory/ReturnModal.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { BillWithDetails } from '../../hooks/bills/useBills';
import { useReturns } from '../../hooks/returns/useReturns';
import Button from '../ui/Button';
import Input from '../ui/Input';

interface ReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill: BillWithDetails | null;
}

interface ReturnItemState {
  bill_item_id: string;
  product_name: string;
  price_per_unit_for_refund: number; // MODIFIED: Renamed for clarity
  max_return_quantity: number;
  return_quantity: number;
}

const ReturnModal: React.FC<ReturnModalProps> = ({ isOpen, onClose, bill }) => {
  const { processReturn, isProcessing } = useReturns();

  const [returnItems, setReturnItems] = useState<ReturnItemState[]>([]);
  const [returnType, setReturnType] = useState<'REFUND' | 'STORE_CREDIT'>('REFUND');

  useEffect(() => {
    if (bill) {
      const items = bill.bill_items
        .filter(item => (item.quantity - item.quantity_returned) > 0)
        .map(item => {
          // FIX: Calculate the actual price paid per unit for the refund
          const pricePerUnitAfterDiscount = item.price_after_discount / item.quantity;
          return {
            bill_item_id: item.id,
            product_name: `${item.product_variants?.products?.name} (${item.product_variants?.size}/${item.product_variants?.color})`,
            price_per_unit_for_refund: pricePerUnitAfterDiscount,
            max_return_quantity: item.quantity - item.quantity_returned,
            return_quantity: 0,
          };
        });
      setReturnItems(items);
      setReturnType('REFUND');
    } else {
      setReturnItems([]);
    }
  }, [bill]);

  const totalRefundAmount = useMemo(() => {
    // FIX: Calculate total using the corrected post-discount price
    return returnItems.reduce((total, item) => {
      return total + (item.return_quantity * item.price_per_unit_for_refund);
    }, 0);
  }, [returnItems]);

  const handleQuantityChange = (bill_item_id: string, newQuantity: number) => {
    setReturnItems(prevItems =>
      prevItems.map(item => {
        if (item.bill_item_id === bill_item_id) {
          const clampedQuantity = Math.max(0, Math.min(newQuantity, item.max_return_quantity));
          return { ...item, return_quantity: clampedQuantity };
        }
        return item;
      })
    );
  };

  const handleProcessReturn = async () => {
    if (!bill) return;

    const itemsToProcess = returnItems
      .filter(item => item.return_quantity > 0)
      .map(item => ({
        bill_item_id: item.bill_item_id,
        quantity: item.return_quantity,
      }));
    
    if (itemsToProcess.length === 0) {
        alert("Please select a quantity for at least one item to return.");
        return;
    }

    const result = await processReturn({
      billId: bill.id,
      returnItems: itemsToProcess,
      returnType,
      totalRefundAmount,
    });
    
    if (result) {
      onClose();
    }
  };

  if (!isOpen || !bill) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] flex flex-col">
        <h2 className="text-xl md:text-2xl font-bold mb-4 flex-shrink-0">
          Return for Bill #{bill.bill_number}
        </h2>
        
        <div className="space-y-4 overflow-y-auto p-2 border rounded-md flex-grow">
          {returnItems.map(item => (
            <div key={item.bill_item_id} className="flex flex-col md:grid md:grid-cols-4 items-center gap-4 p-2 border-b">
              <div className="md:col-span-2 text-center md:text-left">
                <p className="font-medium">{item.product_name}</p>
                {/* FIX: Display the correct price per unit */}
                <p className="text-sm text-gray-500 md:hidden">Max: {item.max_return_quantity} @ ₹{item.price_per_unit_for_refund.toLocaleString('en-IN')}</p>
              </div>
              <span className="hidden md:block text-sm text-center">
                Max: {item.max_return_quantity}
                <br/>
                {/* FIX: Display the correct price per unit */}
                (@ ₹{item.price_per_unit_for_refund.toLocaleString('en-IN')})
              </span>
              <div className="md:col-span-1 w-full">
                <Input
                  type="number"
                  value={item.return_quantity}
                  onChange={e => handleQuantityChange(item.bill_item_id, parseInt(e.target.value) || 0)}
                  min="0"
                  max={item.max_return_quantity}
                  className="w-full text-center"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-md flex-shrink-0">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="font-semibold mb-2">Return Method</h3>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="returnType" value="REFUND" checked={returnType === 'REFUND'} onChange={() => setReturnType('REFUND')} />
                  <span>Cash Refund</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="returnType" value="STORE_CREDIT" checked={returnType === 'STORE_CREDIT'} onChange={() => setReturnType('STORE_CREDIT')} />
                  <span>Store Credit</span>
                </label>
              </div>
            </div>
            <div className="text-right mt-4 md:mt-0">
              <h3 className="font-semibold text-gray-600">Total Amount</h3>
              <p className="text-2xl font-bold">₹{totalRefundAmount.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end gap-4 flex-shrink-0">
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            Cancel
          </Button>
          <Button onClick={handleProcessReturn} disabled={isProcessing || totalRefundAmount === 0}>
            {isProcessing ? 'Processing...' : 'Process Return'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReturnModal;