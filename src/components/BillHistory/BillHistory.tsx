// src/components/BillHistory/BillHistory.tsx
import React, { useState, useCallback } from 'react';
import { useBills, BillWithDetails } from '../../hooks/bills/useBills';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../ui/LoadingSpinner';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import ReturnModal from './ReturnModal';

const BillHistory: React.FC = () => {
  const { showNotification } = useNotification();
  const { bills, loading, error, refetch, handleSearch } = useBills();
  
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [expandedBillId, setExpandedBillId] = useState<string | null>(null);
  
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedBillForReturn, setSelectedBillForReturn] = useState<BillWithDetails | null>(null);

  const handleSubmitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(localSearchTerm);
  };

  const toggleBillDetails = (billId: string) => {
    setExpandedBillId(expandedBillId === billId ? null : billId);
  };

  const openReturnModal = (bill: BillWithDetails) => {
    if (bill.has_return) {
      showNotification('A return has already been processed for this bill.', 'error');
      return;
    }
    setSelectedBillForReturn(bill);
    setIsReturnModalOpen(true);
  };
  
  const closeReturnModal = useCallback(() => {
    setIsReturnModalOpen(false);
    setSelectedBillForReturn(null);
    refetch(); 
  }, [refetch]);

  if (loading) return <div className="p-4 md:p-6 text-center"><LoadingSpinner /></div>;
  if (error) return <div className="p-4 md:p-6 text-center text-red-500">Error: {error}</div>;

  return (
    <>
      <div className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4 gap-4">
          <h1 className="text-2xl font-bold">Bill History & Returns</h1>
          <Button onClick={() => refetch()} variant="outline" size="sm" icon={<RefreshCw size={16}/>}>Refresh</Button>
        </div>
        
        <form onSubmit={handleSubmitSearch} className="flex gap-2 mb-4">
          <Input
            id="bill-search"
            placeholder="Search by Bill No, Customer Name, or Mobile..."
            value={localSearchTerm}
            onChange={e => setLocalSearchTerm(e.target.value)}
            className="flex-grow"
          />
          <Button type="submit">Search</Button>
        </form>

        <div className="bg-white shadow-md rounded-lg">
          {/* Header Row for Desktop */}
          <div className="hidden md:grid md:grid-cols-6 gap-4 p-4 font-semibold text-gray-600 bg-gray-50 border-b table-header-gradient text-white uppercase text-sm">
            <div>Bill Number</div>
            <div>Customer</div>
            <div>Date</div>
            <div className="text-right">Amount</div>
            <div className="text-center">Return Status</div>
            <div className="text-right">Actions</div>
          </div>

          <div className="divide-y divide-gray-200">
            {bills && bills.map(bill => (
              <div key={bill.id}>
                <div className="p-4 md:grid md:grid-cols-6 md:gap-4 md:items-center">
                  
                  {/* --- Mobile Card View --- */}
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
                      <div className="responsive-cell" data-label="Date:">{new Date(bill.created_at).toLocaleDateString('en-IN')}</div>
                      <div className="responsive-cell font-semibold" data-label="Amount:">₹{bill.final_amount.toLocaleString('en-IN')}</div>
                      <div className="responsive-cell" data-label="Returned:">{bill.has_return ? <span className="text-green-600 font-bold">Yes</span> : 'No'}</div>
                    </div>
                  </div>

                  {/* --- Desktop Table View --- */}
                  <div className="hidden md:block font-semibold cursor-pointer hover:underline" onClick={() => toggleBillDetails(bill.id)}>{bill.bill_number}</div>
                  <div className="hidden md:block">{bill.customers?.name || 'Guest'}</div>
                  <div className="hidden md:block">{new Date(bill.created_at).toLocaleString('en-IN')}</div>
                  <div className="hidden md:block font-semibold text-right">₹{bill.final_amount.toLocaleString('en-IN')}</div>
                  <div className="hidden md:block text-center">
                    {bill.has_return ? <span className="text-green-600 font-bold">Yes</span> : <span className="text-gray-500">No</span>}
                  </div>
                  <div className="hidden md:flex justify-end items-center">
                    <Button variant="outline" size="sm" className="mr-4" onClick={() => openReturnModal(bill)}>Initiate Return</Button>
                    <span onClick={() => toggleBillDetails(bill.id)} className="cursor-pointer p-2">{expandedBillId === bill.id ? <ChevronUp /> : <ChevronDown />}</span>
                  </div>
                </div>

                {expandedBillId === bill.id && (
                  <div className="p-4 bg-gray-50 border-t grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="font-semibold mb-2">Bill Items:</h4>
                      <ul className="divide-y">
                        {bill.bill_items.map(item => (
                          <li key={item.id} className="py-2 grid grid-cols-3 items-center">
                            <span>{item.product_variants?.products?.name} ({item.product_variants?.size}/{item.product_variants?.color})</span>
                            <div className="text-center">
                              <p>Qty: {item.quantity}</p>
                              {item.quantity_returned > 0 && <p className="text-sm text-red-600">Returned: {item.quantity_returned}</p>}
                            </div>
                            <span className="text-right">@ ₹{item.price_at_sale.toLocaleString('en-IN')}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {bill.has_return && bill.return_info?.length > 0 && (
                      <div className="border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-8">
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