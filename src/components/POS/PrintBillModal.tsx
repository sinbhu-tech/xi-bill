import React, { useRef } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Printer } from 'lucide-react';
import { BillData } from '../../hooks/pos/usePOS';

interface PrintBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  billData: BillData | null;
}

const PrintBillModal: React.FC<PrintBillModalProps> = ({ isOpen, onClose, billData }) => {
  const printContentRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !billData) return null;

  const handlePrint = () => {
    // ... (print logic remains the same)
  };

  const { clientInfo, customer, sale, billSaleItems, pointsEarned, appliedOffer } = billData;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Print Invoice" size="sm">
      <div className="flex flex-col h-[70vh] overflow-hidden">
        <div ref={printContentRef} className="flex-1 overflow-y-auto p-4 bg-white text-gray-800 text-sm">
          <div className="bill-container mx-auto max-w-sm">
            <div className="text-center mb-4">
              <h1 className="text-xl font-bold">{clientInfo.business_name}</h1>
              <p className="text-xs">{clientInfo.address}</p>
            </div>
            <div className="border-t border-b border-dashed py-2 mb-4">
              <p>Customer: {customer.name} ({customer.mobile})</p>
            </div>
            <table className="w-full mb-4">
              <thead>
                <tr>
                  <th className="text-left">Item</th><th className="text-right">Qty</th><th className="text-right">Price</th><th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {billSaleItems.map((item) => (
                  <React.Fragment key={item.id}>
                    <tr>
                      <td>{item.product_name} ({item.size}/{item.color})</td>
                      <td className="text-right">{item.quantity}</td>
                      <td className="text-right">₹{item.price_at_sale.toLocaleString('en-IN')}</td>
                      <td className="text-right">₹{item.total_price.toLocaleString('en-IN')}</td>
                    </tr>
                    {/* --- NEW: Display the specific discount for this item --- */}
                    {item.appliedOffer && (
                       <tr className="text-xs text-green-600">
                         <td colSpan={3} className="pl-2 italic">Discount: {item.appliedOffer.name}</td>
                         <td className="text-right">- ₹{item.discount.toLocaleString('en-IN')}</td>
                       </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            <div className="summary space-y-1 text-sm border-t pt-2">
              <div className="flex justify-between"><span>Subtotal:</span><span>₹{sale.subtotal.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-red-600"><span>Total Discount:</span><span>- ₹{sale.discount_amount.toLocaleString('en-IN')}</span></div>
              {sale.points_redeemed > 0 && <div className="flex justify-between text-indigo-600"><span>Points Redeemed:</span><span>- ₹{sale.points_redeemed.toLocaleString('en-IN')}</span></div>}
              <div className="flex justify-between font-bold text-base border-t pt-2 mt-2"><span>GRAND TOTAL:</span><span>₹{sale.total_amount.toLocaleString('en-IN')}</span></div>
            </div>
            <div className="text-center mt-6 text-xs">
              <p>Thank you for your business!</p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button variant="gradient" icon={<Printer />} onClick={handlePrint}>Print</Button>
        </div>
      </div>
    </Modal>
  );
};

export default PrintBillModal;
