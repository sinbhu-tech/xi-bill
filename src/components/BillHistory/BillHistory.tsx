// src/components/BillHistory/BillHistory.tsx
import React, { useState, useCallback } from 'react';
import { useBills, BillWithDetails } from '../../hooks/bills/useBills';
import { useNotification } from '../../context/NotificationContext'; // Import the notification hook
import LoadingSpinner from '../ui/LoadingSpinner';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ChevronDown, ChevronUp } from 'lucide-react';
import ReturnModal from './ReturnModal';

const BillHistory: React.FC = () => {
  const { showNotification } = useNotification(); // Initialize the notification hook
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
    // UPDATED LOGIC: Instead of an alert, show a notification.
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

  if (loading) return <div className="p-6 text-center"><LoadingSpinner /></div>;
  if (error) return <div className="p-6 text-center text-red-500">Error: {error}</div>;

  return (
    <>
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Bill History & Returns</h1>
          <Button onClick={() => refetch()}>Refresh</Button>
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

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          {/* Header Row */}
          <div className="p-4 grid grid-cols-6 gap-4 items-center font-semibold text-gray-600 bg-gray-50 border-b table-header-gradient text-white uppercase">
            <div>Bill Number</div>
            <div>Customer</div>
            <div>Date</div>
            <div className="text-right">Amount</div>
            <div className="text-center">Return Processed</div>
            <div className="text-right">Actions</div>
          </div>

          <div className="divide-y divide-gray-200">
            {bills && bills.map(bill => (
              <div key={bill.id}>
                <div className="p-4 grid grid-cols-6 gap-4 items-center">
                  <div className="font-semibold cursor-pointer hover:underline" onClick={() => toggleBillDetails(bill.id)}>{bill.bill_number}</div>
                  <div>{bill.customers?.name || 'Guest'}</div>
                  <div>{new Date(bill.created_at).toLocaleString('en-IN')}</div>
                  <div className="font-semibold text-right">₹{bill.final_amount.toLocaleString('en-IN')}</div>
                  <div className="text-center">
                    {bill.has_return ? <span className="text-green-600 font-bold">Yes</span> : <span className="text-gray-500">No</span>}
                  </div>
                  <div className="flex justify-end items-center">
                    {/* The 'disabled' and 'title' attributes have been removed */}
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
                  <div className="p-4 bg-gray-100 border-t grid grid-cols-2 gap-8">
                    {/* Bill Items Details */}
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
                    {/* Return Details */}
                    {bill.has_return && bill.return_info?.length > 0 && (
                      <div className="border-l pl-8">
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