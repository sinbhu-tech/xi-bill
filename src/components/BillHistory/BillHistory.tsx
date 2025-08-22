// src/components/BillHistory/BillHistory.tsx
import React, { useState } from 'react';
import { useBills, BillWithDetails } from '../../hooks/bills/useBills';
import LoadingSpinner from '../ui/LoadingSpinner';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ChevronDown, ChevronUp } from 'lucide-react';
import ReturnModal from './ReturnModal'; // Import the new modal

const BillHistory: React.FC = () => {
  const { bills, loading, error, fetchBills } = useBills();
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedBillId, setExpandedBillId] = useState<string | null>(null);
  
  // State for the return modal
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedBillForReturn, setSelectedBillForReturn] = useState<BillWithDetails | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBills(searchTerm);
  };

  const toggleBillDetails = (billId: string) => {
    setExpandedBillId(expandedBillId === billId ? null : billId);
  };

  const openReturnModal = (bill: BillWithDetails) => {
    setSelectedBillForReturn(bill);
    setIsReturnModalOpen(true);
  };
  
  const closeReturnModal = () => {
    setIsReturnModalOpen(false);
    setSelectedBillForReturn(null);
    fetchBills(searchTerm); // Refetch bills to show updated return status
  };

  if (loading) return <div className="p-6 text-center"><LoadingSpinner /></div>;
  if (error) return <div className="p-6 text-center text-red-500">Error: {error}</div>;

  return (
    <>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Bill History & Returns</h1>
        <form onSubmit={handleSearch} className="flex gap-2 mb-4">
          <Input
            id="bill-search"
            placeholder="Search by Bill No, Customer Name, or Mobile..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="flex-grow"
          />
          <Button type="submit">Search</Button>
        </form>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="divide-y divide-gray-200">
            {bills.map(bill => (
              <div key={bill.id}>
                <div 
                  className="p-4 grid grid-cols-5 gap-4 items-center"
                >
                  <div className="font-semibold cursor-pointer hover:underline" onClick={() => toggleBillDetails(bill.id)}>{bill.bill_number}</div>
                  <div>{bill.customers?.name || 'Guest'}</div>
                  <div>{new Date(bill.created_at).toLocaleString('en-IN')}</div>
                  <div className="font-semibold text-right">₹{bill.final_amount.toLocaleString('en-IN')}</div>
                  <div className="flex justify-end items-center">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mr-4"
                      onClick={() => openReturnModal(bill)}
                    >
                      Initiate Return
                    </Button>
                    <span onClick={() => toggleBillDetails(bill.id)} className="cursor-pointer p-2">
                      {expandedBillId === bill.id ? <ChevronUp /> : <ChevronDown />}
                    </span>
                  </div>
                </div>
                {expandedBillId === bill.id && (
                  <div className="p-4 bg-gray-100 border-t">
                    <h4 className="font-semibold mb-2">Bill Items:</h4>
                    <ul className="divide-y">
                      {bill.bill_items.map(item => (
                        <li key={item.id} className="py-1 grid grid-cols-3">
                          <span>{item.product_variants?.products?.name} ({item.product_variants?.size}/{item.product_variants?.color})</span>
                          <span className="text-center">Qty: {item.quantity}</span>
                          <span className="text-right">@ ₹{item.price_at_sale.toLocaleString('en-IN')}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <ReturnModal 
        isOpen={isReturnModalOpen}
        onClose={closeReturnModal}
        bill={selectedBillForReturn}
      />
    </>
  );
};

export default BillHistory;
