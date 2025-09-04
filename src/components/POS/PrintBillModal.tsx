// src/components/POS/PrintBillModal.tsx
import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Printer, MessageSquare } from 'lucide-react';
import { BillData } from '../../hooks/pos/usePOS';
import { Offer } from '../../types/common';

interface BillItemWithDetails {
  id: string;
  product_name: string;
  size: string;
  color: string;
  quantity: number;
  price_at_sale: number;
  total_price: number;
  price_after_discount: number;
  appliedOffer: Offer | null;
  discount_amount: number;
}

const InvoiceContent: React.FC<{ billData: BillData }> = ({ billData }) => {
  const { clientInfo, customer, bill, billItems, pointsEarned, totalItems } = billData;
  const typedBillItems = billItems as BillItemWithDetails[];

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined) return '0.00';
    return amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <>
      <div className="text-center mb-2">
        <h1 className="text-sm font-bold uppercase">{clientInfo.business_name}</h1>
        <p>{clientInfo.address}</p>
        <p>Ph: {clientInfo.phone_number}</p>
      </div>
      <div className="border-t border-b border-dashed border-black py-1 my-1">
        <p><strong>Inv No:</strong> {bill.bill_number}</p>
        <p><strong>Date:</strong> {new Date(bill.created_at).toLocaleString('en-IN')}</p>
        <p><strong>Cust:</strong> {customer ? `${customer.name} (${customer.mobile})` : 'Guest'}</p>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-dashed border-black">
            <th className="text-left font-bold px-1">Item</th>
            <th className="text-right font-bold px-1">Qty</th>
            <th className="text-right font-bold px-1">Rate</th>
            <th className="text-right font-bold px-1">Total</th>
            <th className="text-right font-bold px-1">Final</th>
          </tr>
        </thead>
        <tbody>
          {typedBillItems.map((item) => (
            <React.Fragment key={item.id}>
              <tr>
                <td className="text-left py-0.5 px-1">{item.product_name} ({item.size}/{item.color})</td>
                <td className="text-right px-1">{item.quantity}</td>
                <td className="text-right px-1">{formatCurrency(item.price_at_sale)}</td>
                <td className="text-right px-1">{formatCurrency(item.total_price)}</td>
                <td className="text-right px-1 font-bold">{formatCurrency(item.price_after_discount)}</td>
              </tr>
              {item.appliedOffer && item.discount_amount > 0 && (
                 <tr className="text-gray-600">
                   <td colSpan={4} className="text-left italic text-xs px-1">  - {item.appliedOffer.name}</td>
                   <td className="text-right text-xs px-1">-{formatCurrency(item.discount_amount)}</td>
                 </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      <div className="summary space-y-0.5 border-t border-dashed border-black pt-1 mt-1">
        <div className="flex justify-between"><span>Total Items:</span><span>{totalItems}</span></div>
        <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(bill.subtotal)}</span></div>
        {bill.discount_amount > 0 && <div className="flex justify-between"><span>Discount:</span><span>- {formatCurrency(bill.discount_amount)}</span></div>}
        {bill.points_redeemed > 0 && <div className="flex justify-between"><span>Points Redeemed:</span><span>- {formatCurrency(bill.points_redeemed)}</span></div>}
        {bill.rounding_adjustment && Number(bill.rounding_adjustment) !== 0 && (
            <div className="flex justify-between">
                <span>Round Off:</span>
                <span>{formatCurrency(bill.rounding_adjustment)}</span>
            </div>
        )}
        <div className="flex justify-between font-bold text-sm border-t border-black pt-1 mt-1">
            <span>GRAND TOTAL:</span>
            <span>₹{formatCurrency(bill.rounded_total)}</span>
        </div>
      </div>
      {pointsEarned > 0 && (
        <div className="text-center mt-2">
          <p>You earned <strong>{pointsEarned}</strong> reward points!</p>
        </div>
      )}
      <div className="text-center mt-2">
        <p>Thank you for your business!</p>
        {bill.total_savings && bill.total_savings > 0 && (
            <p className="font-bold mt-1">You saved ₹{formatCurrency(bill.total_savings)} by shopping with us today!</p>
        )}
      </div>
    </>
  );
};

const PrintBillModal: React.FC<{ isOpen: boolean; onClose: () => void; billData: BillData | null; }> = ({ isOpen, onClose, billData }) => {
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const invoiceElement = document.getElementById('printable-invoice');
      if (invoiceElement) {
        printWindow.document.write('<html><head><title>Print Invoice</title>');
        printWindow.document.write(`
          <style>
            @media print { 
                @page { 
                    size: 148mm 210mm; /* A5 size - adjust height as needed for content */
                    margin: 0; 
                } 
                html, body { 
                    height: auto !important; 
                    overflow: visible !important; 
                    -webkit-print-color-adjust: exact; 
                } 
            }
            body { 
                font-family: 'Courier New', Courier, monospace; 
                font-size: 9pt; 
                width: 148mm; /* A5 width for print media */
                margin: 0; 
                padding: 0; 
            }
            .receipt-container { 
                padding: 4mm; 
                box-sizing: border-box; 
                page-break-inside: avoid; 
                width: 100%; /* Use full width of body */
            }
            table, thead, tbody, tr { page-break-inside: avoid !important; }
            .text-center { text-align: center; } .text-left { text-align: left; } .text-right { text-align: right; }
            .font-bold { font-weight: bold; } .uppercase { text-transform: uppercase; }
            .mb-2 { margin-bottom: 0.5rem; } .my-1 { margin-top: 0.25rem; margin-bottom: 0.25rem; }
            .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; } .pt-1 { padding-top: 0.25rem; }
            .mt-1 { margin-top: 0.25rem; } .mt-2 { margin-top: 0.5rem; }
            .border-t { border-top: 1px dashed black; } .border-b { border-bottom: 1px dashed black; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 2px 1px; vertical-align: top; word-break: break-all; }
            /* Adjusted column widths for a wider print area */
            th:nth-child(1), td:nth-child(1) { width: 35%; } /* Item */
            th:nth-child(2), td:nth-child(2) { width: 10%; } /* Qty */
            th:nth-child(3), td:nth-child(3) { width: 18%; } /* Rate */
            th:nth-child(4), td:nth-child(4) { width: 18%; } /* Total */
            th:nth-child(5), td:nth-child(5) { width: 19%; } /* Final */
            .summary span { display: inline-block; } .flex { display: flex; } .justify-between { justify-content: space-between; }
          </style>
        `);
        printWindow.document.write('</head><body><div class="receipt-container">');
        printWindow.document.write(invoiceElement.innerHTML);
        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  if (!isOpen || !billData) {
    return null;
  }

  return (
    // MODIFIED: Increased modal size to 'lg' or 'xl' for better preview
    <Modal isOpen={isOpen} onClose={onClose} title="Invoice" size="lg"> 
      <div className="flex flex-col h-[80vh] overflow-hidden">
        <div id="invoice-preview" className="flex-1 overflow-y-auto bg-gray-200 p-4">
          {/* MODIFIED: Adjusted width of the preview container */}
          <div id="printable-invoice" className="p-4 bg-white text-black text-xs font-mono shadow-lg mx-auto" style={{ width: '118.4mm', minHeight: 'fit-content' }}>
            <InvoiceContent billData={billData} />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 border-t rounded-b-lg">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button variant="outline" icon={<MessageSquare size={16} />}>Send to WhatsApp</Button>
          <Button variant="gradient" icon={<Printer size={16} />} onClick={handlePrint}>
            Print
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PrintBillModal;