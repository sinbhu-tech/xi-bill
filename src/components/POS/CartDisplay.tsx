import React from 'react';
import { MinusCircle, PlusCircle, Trash2 } from 'lucide-react';
import { CartItem } from '../../hooks/pos/usePOS';
import Button from '../ui/Button';

interface CartDisplayProps {
  cart: CartItem[];
  updateCartItemQuantity: (variantId: string, newQuantity: number) => void;
  removeProductFromCart: (variantId: string) => void;
}

const CartDisplay: React.FC<CartDisplayProps> = ({
  cart,
  updateCartItemQuantity,
  removeProductFromCart,
}) => {
  if (cart.length === 0) {
    return (
      <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-xl shadow-inner flex-1 flex items-center justify-center">
        <p className="text-sm">Your cart is empty.<br/>Add products from the left panel.</p>
      </div>
    );
  }

  return (
    // Ensure this container allows scrolling and takes available height
    <div className="space-y-2 flex-1 overflow-y-auto pr-1 pb-2"> {/* Added pb-2 for bottom padding when scrolling */}
      {cart.map((item) => (
        <div key={item.id} className="flex items-center justify-between bg-white p-3 rounded-xl shadow-md border border-gray-200">
          <div className="flex-1 mr-3">
            <p className="font-bold text-gray-900 text-base leading-tight">{item.product_name}</p>
            <p className="text-xs text-gray-600">
              {item.size} / {item.color} {item.sku && `(${item.sku})`}
            </p>
            <p className="text-sm font-semibold text-purple-700">₹{item.product_base_price.toLocaleString('en-IN')}</p>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="sm"
              icon={<MinusCircle className="h-4 w-4" />}
              onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="p-1.5"
            />
            <span className="font-bold text-gray-800 w-6 text-center text-base">{item.quantity}</span>
            <Button
              variant="outline"
              size="sm"
              icon={<PlusCircle className="h-4 w-4" />}
              onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= item.stock}
              className="p-1.5"
            />
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => removeProductFromCart(item.id)}
              className="ml-2 p-1.5"
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default CartDisplay;