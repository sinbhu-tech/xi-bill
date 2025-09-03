import React, { useState } from 'react'; // Import useState
import { CartItem, CustomerWithRewardPoints } from '../../hooks/pos/usePOS';
import { Offer, Sale } from '../../types/common';
import CustomerSelector from './CustomerSelector';
import OfferSelector from './OfferSelector';
import PaymentSummary from './PaymentSummary';
import Button from '../ui/Button';

interface CheckoutPanelProps {
  customers: CustomerWithRewardPoints[];
  offers: Offer[];
  cart: CartItem[];
  selectedCustomer: CustomerWithRewardPoints | null;
  setSelectedCustomer: (customer: CustomerWithRewardPoints | null) => void;
  appliedOffer: Offer | null;
  setAppliedOffer: (offer: Offer | null) => void;
  pointsToRedeem: number;
  setPointsToRedeem: (points: number) => void;
  subtotal: number;
  totalDiscount: number;
  finalTotalAmount: number;
  paymentMethod: Sale['payment_method'];
  setPaymentMethod: (method: Sale['payment_method']) => void;
  processSale: () => void;
  clearCart: () => void;
  isProcessingSale: boolean;
  clientId: string | null;
  totalItems: number;
}

const CheckoutPanel: React.FC<CheckoutPanelProps> = ({
  customers, offers, cart, selectedCustomer, setSelectedCustomer, appliedOffer, setAppliedOffer,
  pointsToRedeem, setPointsToRedeem, subtotal, totalDiscount, finalTotalAmount, paymentMethod,
  setPaymentMethod, processSale, clearCart, isProcessingSale, clientId, totalItems,
}) => {
  // NEW: State for customer search term
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');

  // NEW: Clear function that also clears the search term
  const handleClear = () => {
    clearCart();
    setCustomerSearchTerm('');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-2">
        <CustomerSelector
          customers={customers}
          selectedCustomer={selectedCustomer}
          setSelectedCustomer={setSelectedCustomer}
          setPointsToRedeem={setPointsToRedeem}
          clientId={clientId}
          clearSearch={() => setCustomerSearchTerm('')}
          searchTerm={customerSearchTerm}
          setSearchTerm={setCustomerSearchTerm}
        />
        <OfferSelector
          offers={offers}
          appliedOffer={appliedOffer}
          setAppliedOffer={setAppliedOffer}
          cart={cart}
          subtotal={subtotal}
        />
      </div>
      <div className="mt-auto pt-4 border-t">
        <PaymentSummary
          subtotal={subtotal}
          totalDiscount={totalDiscount}
          finalTotalAmount={finalTotalAmount}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          pointsToRedeem={pointsToRedeem}
          totalItems={totalItems}
        />
        <div className="flex flex-col space-y-2 mt-4">
          <Button
            variant="gradient"
            onClick={processSale}
            disabled={cart.length === 0 || isProcessingSale}
            className="w-full"
          >
            {isProcessingSale ? 'Processing...' : 'Complete Sale'}
          </Button>
          <Button
            variant="outline"
            onClick={handleClear} // Use the new clear handler
            disabled={cart.length === 0 || isProcessingSale}
            className="w-full"
          >
            Clear Sale
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPanel;