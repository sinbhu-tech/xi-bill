// src/components/POS/CartDisplay.tsx
import React from 'react';
import { MinusCircle, PlusCircle, Trash2, Tag } from 'lucide-react';
import { CartItem } from '../../hooks/pos/usePOS';
import Button from '../ui/Button';
import CartItemInfoPopover from './CartItemInfoPopover';

interface CartDisplayProps {
  cart: CartItem[];
  updateCartItemQuantity: (variantId: string, newQuantity: number) => void;
  removeProductFromCart: (variantId: string) => void;
  updateCartItemOffer: (variantId: string, offerId: string | null) => void; // This prop is now essential
}

const CartDisplay: React.FC<CartDisplayProps> = ({ cart, updateCartItemQuantity, removeProductFromCart, updateCartItemOffer }) => {
  if (cart.length === 0) {
    return (
      <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-xl shadow-inner flex-1 flex items-center justify-center">
        <p className="text-sm">Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 flex-1 overflow-y-auto pr-1 pb-2">
      {cart.map((item) => (
        <div key={item.id} className="bg-white p-2 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div className="flex-1 mr-2">
              <div className="flex items-center">
                <p className="font-bold text-gray-900 text-sm">{item.product_name}</p>
                <CartItemInfoPopover item={item} />
              </div>
              <p className="text-xs text-gray-600">{item.size} / {item.color}</p>
              <p className="text-sm font-semibold text-purple-700">₹{item.product_base_price.toLocaleString('en-IN')}</p>
            </div>
            <div className="flex items-center space-x-1">
              <Button variant="ghost" size="icon" onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}><MinusCircle className="h-5 w-5" /></Button>
              <span className="font-bold text-gray-800 w-6 text-center">{item.quantity}</span>
              <Button variant="ghost" size="icon" onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock}><PlusCircle className="h-5 w-5" /></Button>
              <Button variant="ghost" size="icon" onClick={() => removeProductFromCart(item.id)}><Trash2 className="h-5 w-5 text-red-500" /></Button>
            </div>
          </div>
          
          {/* --- UI IMPLEMENTATION: Interactive Offer Dropdown for each item --- */}
          {item.applicableOffers && item.applicableOffers.length > 0 && (
            <div className="mt-2 flex items-center space-x-2">
              <Tag className="h-4 w-4 text-green-600 flex-shrink-0" />
              <select 
                value={item.appliedOfferId || ''}
                onChange={(e) => updateCartItemOffer(item.id, e.target.value || null)}
                className="text-xs border-gray-300 rounded-md shadow-sm w-full py-1 px-2 bg-gray-50 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="">No Offer</option>
                {item.applicableOffers.map(offer => (
                  <option key={offer.id} value={offer.id}>{offer.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CartDisplay;
