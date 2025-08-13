import React, { useRef } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Printer, X } from 'lucide-react';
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
    const printContent = printContentRef.current;
    if (printContent) {
      const originalContents = document.body.innerHTML;
      const printArea = printContent.cloneNode(true) as HTMLElement;

      const printStyles = `
        <style>
          body { font-family: 'Inter', sans-serif; margin: 0; padding: 0; }
          .bill-container { width: 80mm; margin: 0 auto; padding: 10mm; font-size: 10px; line-height: 1.4; }
          .header, .footer { text-align: center; margin-bottom: 5mm; }
          .header h1 { font-size: 14px; margin-bottom: 2mm; }
          .header p { margin: 0; }
          .section-title { font-weight: bold; margin-top: 3mm; margin-bottom: 1mm; border-bottom: 1px dashed #ccc; padding-bottom: 1mm; }
          .item-table { width: 100%; border-collapse: collapse; margin-top: 2mm; }
          .item-table th, .item-table td { border-bottom: 1px dashed #eee; padding: 1mm 0; text-align: left; }
          .item-table th:last-child, .item-table td:last-child { text-align: right; }
          .summary-row { display: flex; justify-content: space-between; margin-top: 1mm; }
          .summary-total { font-weight: bold; font-size: 12px; margin-top: 2mm; border-top: 1px dashed #ccc; padding-top: 2mm; }
          .notes { font-size: 9px; margin-top: 5mm; text-align: center; }
          @media print {
            body { background: none; }
            .no-print { display: none; }
            .bill-container { box-shadow: none; border: none; }
          }
        </style>
      `;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>ApparelBiz ERP - Invoice</title>
            ${printStyles}
          </head>
          <body>
            ${printArea.outerHTML}
          </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
      } else {
        alert('Please allow pop-ups for printing.');
      }
    }
  };

  const { clientInfo, customer, sale, billSaleItems, pointsEarned, pointsRedeemed, appliedOffer } = billData; // Use billSaleItems

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Print Invoice">
      <div className="flex flex-col h-[70vh] overflow-hidden">
        <div ref={printContentRef} className="flex-1 overflow-y-auto p-4 bg-white rounded-lg border border-gray-200 text-gray-800 text-sm">
          <div className="bill-container mx-auto max-w-sm">
            <div className="header text-center mb-4">
              <h1 className="text-xl font-bold mb-1">{clientInfo.business_name}</h1>
              <p className="text-xs">{clientInfo.address}</p>
              <p className="text-xs">Phone: {clientInfo.phone} | Email: {clientInfo.email}</p>
              {clientInfo.gst_number && <p className="text-xs">GSTIN: {clientInfo.gst_number}</p>}
              <p className="text-xs mt-2">Invoice Date: {new Date(sale.sale_date).toLocaleDateString()}</p>
              <p className="text-xs">Invoice No: {sale.id.slice(0, 8).toUpperCase()}</p>
            </div>

            <div className="customer-info border-t border-b border-dashed border-gray-300 py-2 mb-4">
              <p className="text-sm font-semibold">Customer: {customer.name}</p>
              <p className="text-xs">Mobile: {customer.mobile}</p>
              {customer.email && <p className="text-xs">Email: {customer.email}</p>}
            </div>

            <h2 className="section-title text-sm font-semibold mb-2">Items</h2>
            <table className="item-table w-full mb-4">
              <thead>
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-700">Item</th>
                  <th className="text-right text-xs font-semibold text-gray-700">Qty</th>
                  <th className="text-right text-xs font-semibold text-gray-700">Price</th>
                  <th className="text-right text-xs font-semibold text-gray-700">Total</th>
                </tr>
              </thead>
              <tbody>
                {billSaleItems.map((item) => ( // Use billSaleItems
                  <tr key={item.id}>
                    <td className="text-left text-xs">
                      {item.product_name} ({item.size}/{item.color})
                      {item.sku && <span className="block text-xs text-gray-500">SKU: {item.sku}</span>}
                    </td>
                    <td className="text-right text-xs">{item.quantity}</td>
                    <td className="text-right text-xs">₹{item.price_at_sale.toLocaleString('en-IN')}</td>
                    <td className="text-right text-xs">₹{item.total_price.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="summary space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{sale.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount:</span>
                <span className="text-red-600">- ₹{sale.discount_amount.toLocaleString('en-IN')}</span>
              </div>
              {appliedOffer && (
                <div className="flex justify-between text-xs text-gray-600 italic">
                  <span>({appliedOffer.name})</span>
                  <span></span>
                </div>
              )}
              {sale.points_redeemed > 0 && (
                <div className="flex justify-between">
                  <span>Points Redeemed:</span>
                  <span className="text-indigo-600">- ₹{sale.points_redeemed.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base border-t border-dashed border-gray-400 pt-2 mt-2">
                <span>GRAND TOTAL:</span>
                <span>₹{sale.total_amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="points-summary mt-4 p-2 bg-purple-50 rounded-md text-sm text-purple-800">
              {pointsEarned > 0 && (
                <p>Earned: <span className="font-bold">{pointsEarned}</span> reward points.</p>
              )}
              <p>Current Total Points: <span className="font-bold">{customer.totalRewardPoints}</span> pts</p>
              {customer.expiringPointsInNextMonth && customer.expiringPointsInNextMonth.length > 0 && (
                <p className="text-xs text-red-600 mt-1">
                  Expiring: {customer.expiringPointsInNextMonth.map(p => `${p.points} on ${new Date(p.expiryDate).toLocaleDateString()}`).join(', ')}
                </p>
              )}
            </div>

            <div className="footer text-center mt-6 text-xs text-gray-600">
              <p>Thank you for your business!</p>
              <p>Visit us again soon!</p>
            </div>
          </div>
        </div>

        <div className="no-print mt-4 flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="gradient" icon={<Printer className="h-4 w-4" />} onClick={handlePrint}>
            Print Invoice
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PrintBillModal;