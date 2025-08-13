import React from 'react';
import { useUser } from '../../context/UserContext'; // 1. Import useUser instead of useClientData
import { usePOS } from '../../hooks/pos/usePOS';
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';
import Input from '../ui/Input';

// Import POS sub-components
import ProductSelector from './ProductSelector';
import CartDisplay from './CartDisplay';
import CustomerSelector from './CustomerSelector';
import PaymentSummary from './PaymentSummary';
import OfferSelector from './OfferSelector';
import PrintBillModal from './PrintBillModal';

const POS: React.FC = () => {
  // 2. Get the user object from our stable UserContext
  const { user } = useUser();
  // 3. Derive the clientId from the authenticated user
  const clientId = user?.client_id ?? null;
  
  const {
    cart,
    productVariants,
    customers,
    offers,
    selectedCustomer,
    paymentMethod,
    discountAmount,
    appliedOffer,
    pointsToRedeem,
    subtotal,
    totalDiscount,
    totalAmountBeforePoints,
    finalTotalAmount,
    isProcessingSale,
    addProductVariantToCart,
    updateCartItemQuantity,
    removeProductFromCart,
    clearCart,
    setSelectedCustomer,
    setPaymentMethod,
    setDiscountAmount,
    setAppliedOffer,
    setPointsToRedeem,
    processSale,
    loading,
    error,
    billData,
    setBillData,
  } = usePOS({ clientId });

  const handleCloseBillModal = () => {
    setBillData(null);
    clearCart();
  };

  // The loading check now also waits for the user to be loaded.
  if (loading || !user) {
    return <div className="flex h-full w-full items-center justify-center"><LoadingSpinner /></div>;
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-600">
        <p>Error loading POS data: {error}</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen -m-6 bg-gray-100 p-4 space-x-4">
      {/* Left Panel: Product Selector */}
      <div className="w-1/3 bg-white rounded-xl shadow-lg p-4 flex flex-col">
        <h2 className="text-xl font-bold text-gray-800 mb-3 border-b pb-2">Products</h2>
        <ProductSelector productVariants={productVariants} addProductVariantToCart={addProductVariantToCart} />
      </div>

      {/* Right Panel: Cart, Customer, Payment Summary */}
      <div className="w-2/3 flex flex-col bg-white rounded-xl shadow-lg p-4">
        <h2 className="text-xl font-bold text-gray-800 mb-3 border-b pb-2">Current Sale</h2>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Cart Display */}
          <div className="flex-1 overflow-y-auto mb-3">
            <CartDisplay
              cart={cart}
              updateCartItemQuantity={updateCartItemQuantity}
              removeProductFromCart={removeProductFromCart}
            />
          </div>

          <div className="overflow-y-auto pr-2">
            {/* Customer Selector */}
            <div className="mb-3 border-t pt-3">
              <CustomerSelector
                customers={customers}
                selectedCustomer={selectedCustomer}
                setSelectedCustomer={setSelectedCustomer}
                setPointsToRedeem={setPointsToRedeem}
                clientId={clientId}
              />
            </div>

            {/* Offer Selector */}
            <div className="mb-3">
              <OfferSelector
                offers={offers}
                appliedOffer={appliedOffer}
                setAppliedOffer={setAppliedOffer}
              />
            </div>

            {/* Discount Input (Manual) */}
            <div className="mb-3">
              <Input
                id="discount-amount"
                label="Manual Discount (₹)"
                type="number"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                min="0"
                className="w-full"
              />
            </div>

            {/* Payment Summary */}
            <div className="mb-4">
              <PaymentSummary
                subtotal={subtotal}
                discountAmount={totalDiscount}
                totalAmountBeforePoints={totalAmountBeforePoints}
                finalTotalAmount={finalTotalAmount}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                pointsToRedeem={pointsToRedeem}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 mt-auto pt-2 border-t">
              <Button
                variant="secondary"
                onClick={clearCart}
                disabled={cart.length === 0 || isProcessingSale}
                className="flex-1"
              >
                Clear Sale
              </Button>
              <Button
                variant="gradient"
                onClick={processSale}
                disabled={cart.length === 0 || !selectedCustomer || isProcessingSale}
                className="flex-1"
              >
                {isProcessingSale ? 'Processing...' : 'Process Sale'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Print Bill Modal */}
      <PrintBillModal
        isOpen={!!billData}
        onClose={handleCloseBillModal}
        billData={billData}
      />
    </div>
  );
};

export default POS;