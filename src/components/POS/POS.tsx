// src/components/POS/POS.tsx
import React from 'react';
import { useUser } from '../../context/UserContext';
import { usePOS } from '../../hooks/pos/usePOS';
import LoadingSpinner from '../ui/LoadingSpinner';
import ProductSelector from './ProductSelector';
import CartDisplay from './CartDisplay';
import CheckoutPanel from './CheckoutPanel';
import PrintBillModal from './PrintBillModal';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import { History } from 'lucide-react';

const POS: React.FC = () => {
  const { user } = useUser();
  const clientId = user?.client_id ?? null;
  
  const {
    cart, productVariants, customers, offers, selectedCustomer, paymentMethod, appliedOffer, pointsToRedeem,
    subtotal, totalDiscount, finalTotalAmount, isProcessingSale, addProductVariantToCart, updateCartItemQuantity, updateCartItemOffer,
    removeProductFromCart, clearCart, setSelectedCustomer, setPaymentMethod, setAppliedOffer, setPointsToRedeem,
    processSale, loading, error, billData, setBillData, totalItems,
    refetch // MODIFIED: Get the refetch function from the hook
  } = usePOS({ clientId });

  // MODIFIED: This function now also calls refetch
  const handleCloseBillModal = () => {
    setBillData(null);
    clearCart();
    refetch(); // Refresh the product catalog data
  };

  if (loading || !user) {
    return <div className="flex h-full w-full items-center justify-center"><LoadingSpinner /></div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-600"><p>Error: {error}</p></div>;
  }

  return (
    <div className="flex flex-col md:flex-row h-screen -m-4 md:-m-6 bg-gray-100 p-4 space-y-4 md:space-y-0 md:space-x-4">
      <div className="md:w-2/5 bg-white rounded-xl shadow-lg p-4 flex flex-col">
        <div className="flex justify-between items-center border-b pb-2 mb-3">
          <h2 className="text-xl font-bold text-gray-800">Product Catalog</h2>
          <Link to="/bill-history">
            <Button variant="outline" size="sm" icon={<History size={16} />}>
              Bill History
            </Button>
          </Link>
        </div>
        <ProductSelector 
          productVariants={productVariants} 
          addProductVariantToCart={addProductVariantToCart} 
        />
      </div>

      <div className="md:w-2/5 bg-white rounded-xl shadow-lg p-4 flex flex-col">
        <h2 className="text-xl font-bold text-gray-800 mb-3 border-b pb-2">Current Sale</h2>
        <CartDisplay
          cart={cart}
          updateCartItemQuantity={updateCartItemQuantity}
          removeProductFromCart={removeProductFromCart}
          updateCartItemOffer={updateCartItemOffer}
        />
      </div>

      <div className="md:w-1/5 bg-white rounded-xl shadow-lg p-4 flex flex-col">
        <h2 className="text-xl font-bold text-gray-800 mb-3 border-b pb-2">Checkout</h2>
        <CheckoutPanel
          customers={customers}
          offers={offers}
          cart={cart}
          selectedCustomer={selectedCustomer}
          setSelectedCustomer={setSelectedCustomer}
          appliedOffer={appliedOffer}
          setAppliedOffer={setAppliedOffer}
          pointsToRedeem={pointsToRedeem}
          setPointsToRedeem={setPointsToRedeem}
          subtotal={subtotal}
          totalDiscount={totalDiscount}
          finalTotalAmount={finalTotalAmount}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          processSale={processSale}
          clearCart={clearCart}
          isProcessingSale={isProcessingSale}
          clientId={clientId}
          totalItems={totalItems}
        />
      </div>

      <PrintBillModal
        isOpen={!!billData}
        onClose={handleCloseBillModal}
        billData={billData}
      />
    </div>
  );
};

export default POS;