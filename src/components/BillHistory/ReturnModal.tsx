// src/components/BillHistory/ReturnModal.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { BillWithDetails } from '../../hooks/bills/useBills';
import { useReturns } from '../../hooks/returns/useReturns'; // Import your custom hook
import Button from '../ui/Button';
import Input from '../ui/Input';

interface ReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill: BillWithDetails | null;
}

// Represents a single item being prepared for return
interface ReturnItemState {
  bill_item_id: string;
  product_name: string;
  price_at_sale: number;
  max_return_quantity: number;
  return_quantity: number;
}

const ReturnModal: React.FC<ReturnModalProps> = ({ isOpen, onClose, bill }) => {
  // Use the hook for processing logic and state
  const { processReturn, isProcessing } = useReturns();

  const [returnItems, setReturnItems] = useState<ReturnItemState[]>([]);
  const [returnType, setReturnType] = useState<'REFUND' | 'STORE_CREDIT'>('REFUND');

  useEffect(() => {
    if (bill) {
      const items = bill.bill_items
        .filter(item => (item.quantity - item.quantity_returned) > 0)
        .map(item => ({
          bill_item_id: item.id,
          product_name: `${item.product_variants?.products?.name} (${item.product_variants?.size}/${item.product_variants?.color})`,
          price_at_sale: item.price_at_sale,
          max_return_quantity: item.quantity - item.quantity_returned,
          return_quantity: 0,
        }));
      setReturnItems(items);
      setReturnType('REFUND'); // Reset to default when a new bill is selected
    } else {
      setReturnItems([]);
    }
  }, [bill?.id]);

  // Calculate the total refund amount based on selected items and quantities
  const totalRefundAmount = useMemo(() => {
    return returnItems.reduce((total, item) => {
      return total + (item.return_quantity * item.price_at_sale);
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

    // Use the function from the hook
    const result = await processReturn({
      billId: bill.id,
      returnItems: itemsToProcess,
      returnType,
      totalRefundAmount,
    });
    
    // If the return was processed successfully, close the modal
    if (result) {
      onClose();
    }
  };

  if (!isOpen || !bill) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-4">
          Initiate Return for Bill #{bill.bill_number}
        </h2>
        
        <div className="space-y-4 max-h-[60vh] overflow-y-auto p-2 border rounded-md">
          {returnItems.map(item => (
            <div key={item.bill_item_id} className="grid grid-cols-4 items-center gap-4 p-2 border-b">
              <span className="col-span-2">{item.product_name}</span>
              <span className="text-sm text-center">
                Max: {item.max_return_quantity}
                <br/>
                (@ ₹{item.price_at_sale.toLocaleString('en-IN')})
              </span>
              <div className="col-span-1">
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

        {/* New section for return type and total */}
        <div className="mt-4 p-4 bg-gray-50 rounded-md">
          <div className="flex justify-between items-center">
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
            <div className="text-right">
              <h3 className="font-semibold text-gray-600">Total Amount</h3>
              <p className="text-2xl font-bold">₹{totalRefundAmount.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end gap-4">
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            Cancel
          </Button>
          <Button onClick={handleProcessReturn} disabled={isProcessing}>
            {isProcessing ? 'Processing...' : 'Process Return'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReturnModal;