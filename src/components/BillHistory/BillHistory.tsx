// src/components/BillHistory/BillHistory.tsx
import React, { useState, useMemo } from 'react';
import { useBills, BillWithDetails } from '../../hooks/bills/useBills';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../ui/LoadingSpinner';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ChevronDown, ChevronUp, RefreshCw, Search } from 'lucide-react';
import ReturnModal from './ReturnModal';

const BillHistory: React.FC = () => {
  const { showNotification } = useNotification();
  const { bills, loading, error, refetch } = useBills();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedBillId, setExpandedBillId] = useState<string | null>(null);
  
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedBillForReturn, setSelectedBillForReturn] = useState<BillWithDetails | null>(null);

  const filteredBills = useMemo(() => {
    if (!bills) return [];
    const term = searchTerm.toLowerCase();
    if (!term) return bills;
    
    return bills.filter(bill => 
      bill.bill_number.toLowerCase().includes(term) ||
      bill.customers?.name.toLowerCase().includes(term) ||
      bill.customers?.mobile.includes(term)
    );
  }, [bills, searchTerm]);

  const toggleBillDetails = (billId: string) => {
    setExpandedBillId(expandedBillId === billId ? null : billId);
  };

  const openReturnModal = (bill: BillWithDetails) => {
    const billIsReturnable = bill.bill_items.every(
      item => typeof item.price_after_discount === 'number' && typeof item.quantity === 'number'
    );
    
    if (!billIsReturnable) {
      showNotification('This bill has outdated item data and cannot be returned. Please process a manual return.', 'error');
      return;
    }

    if (bill.has_return) {
      showNotification('A return has already been processed for this bill.', 'error');
      return;
    }
    setSelectedBillForReturn(bill);
    setIsReturnModalOpen(true);
  };
  
  const closeReturnModal = () => {
    setIsReturnModalOpen(false);
    setSelectedBillForReturn(null);
    refetch(); 
  };
  
  const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined) return '0.00';
    return amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  if (loading) return <div className="p-4 md:p-6 text-center"><LoadingSpinner /></div>;
  if (error) return <div className="p-4 md:p-6 text-center text-red-500">Error: {error}</div>;

  return (
    <>
      <div className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4 gap-4">
          <h1 className="text-2xl font-bold">Bill History & Returns</h1>
          <Button onClick={() => refetch()} icon={<RefreshCw size={16} />}>
            Refresh
          </Button>
        </div>
        
        <div className="mb-4">
          <Input
            id="bill-search"
            placeholder="Search by Bill No, Customer Name, or Mobile..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            icon={<Search className="h-4 w-4 text-gray-400" />}
            className="pl-10"
          />
        </div>

        <div className="bg-white shadow-md rounded-lg">
          <div className="hidden md:grid md:grid-cols-6 gap-4 p-4 font-semibold text-gray-600 bg-gray-50 border-b table-header-gradient text-white uppercase text-sm">
            <div>Bill Number</div>
            <div>Customer</div>
            <div>Date</div>
            <div className="text-right">Amount</div>
            <div className="text-center">Return Status</div>
            <div className="text-right">Actions</div>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredBills.map(bill => (
              <div key={bill.id}>
                <div className="p-4 md:grid md:grid-cols-6 md:gap-4 md:items-center">
                   {/* Mobile View */}
                  <div className="md:hidden space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-lg">{bill.bill_number}</div>
                        <div className="text-sm text-gray-600">{bill.customers?.name || 'Guest'}</div>
                      </div>
                      <div className="flex items-center gap-2">
                         <Button variant="outline" size="sm" onClick={() => openReturnModal(bill)}>Return</Button>
                         <span onClick={() => toggleBillDetails(bill.id)} className="cursor-pointer p-2">{expandedBillId === bill.id ? <ChevronUp /> : <ChevronDown />}</span>
                      </div>
                    </div>
                    <div className="text-sm grid grid-cols-2 gap-2 border-t pt-2">
                      <div><span className="font-semibold">Date:</span> {new Date(bill.created_at).toLocaleDateString('en-IN')}</div>
                      <div><span className="font-semibold">Amount:</span> ₹{formatCurrency(bill.final_amount)}</div>
                      <div><span className="font-semibold">Returned:</span> {bill.has_return ? <span className="text-green-600 font-bold">Yes</span> : 'No'}</div>
                    </div>
                  </div>
                  {/* Desktop View */}
                  <div className="hidden md:block font-semibold cursor-pointer hover:underline" onClick={() => toggleBillDetails(bill.id)}>{bill.bill_number}</div>
                  <div className="hidden md:block">{bill.customers?.name || 'Guest'}</div>
                  <div className="hidden md:block">{new Date(bill.created_at).toLocaleString('en-IN')}</div>
                  <div className="hidden md:block font-semibold text-right">₹{formatCurrency(bill.final_amount)}</div>
                  <div className="hidden md:block text-center">{bill.has_return ? <span className="text-green-600 font-bold">Yes</span> : <span className="text-gray-500">No</span>}</div>
                  <div className="hidden md:flex justify-end items-center">
                    <Button variant="outline" size="sm" className="mr-4" onClick={() => openReturnModal(bill)}>Initiate Return</Button>
                    <span onClick={() => toggleBillDetails(bill.id)} className="cursor-pointer p-2">{expandedBillId === bill.id ? <ChevronUp /> : <ChevronDown />}</span>
                  </div>
                </div>
                {/* --- START: UPDATED EXPANDED VIEW --- */}
                {expandedBillId === bill.id && (
                  <div className="p-4 bg-gray-50 border-t grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="font-semibold mb-2">Bill Items:</h4>
                      <div className="space-y-3">
                        {bill.bill_items.map(item => {
                          const totalPrice = item.total_price ?? (item.price_at_sale * item.quantity);
                          const priceAfterDiscount = item.price_after_discount ?? (totalPrice - (item.discount_amount || 0));

                          return (
                            <div key={item.id} className="text-sm border-b pb-2">
                              <div className="flex justify-between font-semibold">
                                <span>{item.product_variants?.products?.name} ({item.product_variants?.size}/{item.product_variants?.color})</span>
                                <span>Qty: {item.quantity}</span>
                              </div>
                              <div className="flex justify-between text-gray-600">
                                <span>MRP Total:</span>
                                <span>{formatCurrency(totalPrice)}</span>
                              </div>
                               <div className="flex justify-between text-gray-800 font-bold">
                                <span>Final Price:</span>
                                <span>{formatCurrency(priceAfterDiscount)}</span>
                              </div>
                              {item.item_offer_name && (
                                <div className="text-xs text-green-700 text-right">
                                  Offer: {item.item_offer_name}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      {/* General Offer Display */}
                      {bill.general_offer_name && (
                        <div className="mb-4 p-2 bg-blue-100 rounded-md">
                          <h4 className="font-semibold">General Offer Applied:</h4>
                          <p className="text-sm text-blue-800">{bill.general_offer_name}</p>
                        </div>
                      )}
                      
                      {/* Return Details */}
                      {bill.has_return && bill.return_info?.length > 0 && (
                        <div className="border-t pt-4">
                          <h4 className="font-semibold mb-2">Return Details:</h4>
                          <p className="text-sm text-gray-600 mb-2">Processed on: {new Date(bill.return_info[0].return_timestamp).toLocaleString('en-IN')}</p>
                          <ul className="divide-y">
                            {bill.return_info.map((retItem: any, index: number) => (
                              <li key={index} className="py-2">
                                <p className="font-medium">{retItem.product_name} ({retItem.size}/{retItem.color})</p>
                                <p className="text-sm text-red-600">Returned Quantity: {retItem.quantity_returned}</p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                 {/* --- END: UPDATED EXPANDED VIEW --- */}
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