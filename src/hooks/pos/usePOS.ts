// src/hooks/pos/usePOS.ts
import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { ProductVariant, Sale, Offer, ClientInfo, Bill } from '../../types/common';
import { Customer } from '../../components/Customers/types';

export interface CustomerWithRewardPoints extends Customer {
  totalRewardPoints: number;
  expiringPointsInNextMonth: { points: number; expiryDate: string }[];
}

export interface BillData {
  clientInfo: ClientInfo;
  customer: CustomerWithRewardPoints | null;
  bill: Bill & { total_savings?: number }; // Add total_savings to the bill type
  billItems: any[];
  pointsEarned: number;
  pointsRedeemed: number;
  appliedOffer: Offer | null;
  totalItems: number;
}

export interface CartItem extends ProductVariant {
  product_name: string;
  product_base_price: number;
  quantity: number;
  subtotal: number;
  product_id: string;
  applicableOffers: Offer[];
  appliedOfferId: string | null;
  discount: number;
  cost_price?: number | null;
  wholesale_price?: number | null;
}

interface UsePOSOptions {
  clientId: string | null;
}

type ProductVariantWithFullProduct = ProductVariant & {
  products: {
    id: string;
    name: string;
    price: number;
    cost_price: number | null;
    wholesale_price: number | null;
  };
  applicableOffers?: Offer[];
};

export function usePOS({ clientId }: UsePOSOptions) {
  const { showNotification } = useNotification();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerWithRewardPoints | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<Sale['payment_method']>('Cash');
  const [appliedGeneralOffer, setAppliedGeneralOffer] = useState<Offer | null>(null);
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);
  const [isProcessingSale, setIsProcessingSale] = useState(false);
  const [billData, setBillData] = useState<BillData | null>(null);

  const [productVariants, setProductVariants] = useState<ProductVariantWithFullProduct[]>([]);
  const [customers, setCustomers] = useState<CustomerWithRewardPoints[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!clientId) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const [variantsRes, customersRes, offersRes, clientRes] = await Promise.all([
        supabase.from('product_variants').select('*, products(id, name, price, cost_price, wholesale_price)').eq('client_id', clientId).eq('is_active', true),
        supabase.rpc('get_customers_with_rewards', { p_client_id: clientId }),
        supabase.from('offers').select('*, product_offers(product_id)').eq('client_id', clientId).eq('is_active', true),
        supabase.from('clients').select('*').eq('id', clientId).single()
      ]);

      if (variantsRes.error) throw variantsRes.error;
      if (customersRes.error) throw customersRes.error;
      if (offersRes.error) throw offersRes.error;
      if (clientRes.error) throw clientRes.error;

      const fetchedOffers = offersRes.data || [];
      const variantsWithOffers = (variantsRes.data as ProductVariantWithFullProduct[]).map(variant => ({
        ...variant,
        applicableOffers: fetchedOffers.filter(o => 
          o.application_scope === 'PRODUCT_SPECIFIC' && 
          o.product_offers?.some(po => po.product_id === variant.products.id)
        ),
      }));
      
      setProductVariants(variantsWithOffers);
      setCustomers(customersRes.data || []);
      setOffers(fetchedOffers);
      setClientInfo(clientRes.data);
    } catch (err: any) {
      setError(err.message);
      showNotification('Error loading POS data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [clientId, showNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  const calculateDiscountValue = (offer: Offer, item: CartItem): number => {
    switch (offer.offer_type) {
      case 'PERCENTAGE': return item.subtotal * (offer.value / 100);
      case 'FLAT_AMOUNT': return Math.min(offer.value * item.quantity, item.subtotal);
      case 'BOGO_X_Y':
        if (!offer.buy_quantity || !offer.get_quantity || item.quantity < offer.buy_quantity) return 0;
        const numberOfBogoDeals = Math.floor(item.quantity / offer.buy_quantity);
        return numberOfBogoDeals * offer.get_quantity * item.product_base_price;
      case 'FLAT_OFF_X':
        if (!offer.buy_quantity || item.quantity < offer.buy_quantity) return 0;
        const numberOfFlatDeals = Math.floor(item.quantity / offer.buy_quantity);
        return numberOfFlatDeals * offer.value;
      default: return 0;
    }
  };

  const calculateBestOffer = (item: CartItem) => {
    let bestDiscount = 0;
    let bestOfferId: string | null = null;
    item.applicableOffers.forEach(offer => {
      const currentDiscount = calculateDiscountValue(offer, item);
      if (currentDiscount > bestDiscount) {
        bestDiscount = currentDiscount;
        bestOfferId = offer.id;
      }
    });
    return { appliedOfferId: bestOfferId, discount: bestDiscount };
  };

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.subtotal, 0), [cart]);
  const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  
  const { totalDiscount, finalTotalAmount } = useMemo(() => {
    const itemLevelDiscounts = cart.reduce((sum, item) => sum + item.discount, 0);
    const subtotalAfterItemDiscounts = subtotal - itemLevelDiscounts;
    let generalOfferDiscount = 0;
    if (appliedGeneralOffer && subtotalAfterItemDiscounts > 0) {
      if (appliedGeneralOffer.offer_type === 'PERCENTAGE') {
        generalOfferDiscount = subtotalAfterItemDiscounts * (appliedGeneralOffer.value / 100);
      } else if (appliedGeneralOffer.offer_type === 'FLAT_AMOUNT') {
        generalOfferDiscount = appliedGeneralOffer.value;
      }
      generalOfferDiscount = Math.min(generalOfferDiscount, subtotalAfterItemDiscounts);
    }
    const currentTotalDiscount = itemLevelDiscounts + generalOfferDiscount;
    const currentFinalTotal = Math.max(0, subtotal - currentTotalDiscount - pointsToRedeem);
    return { totalDiscount: currentTotalDiscount, finalTotalAmount: currentFinalTotal };
  }, [cart, subtotal, appliedGeneralOffer, pointsToRedeem]);

  const addProductVariantToCart = useCallback((variant: ProductVariantWithFullProduct) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === variant.id);
      const itemPrice = variant.products.price;
      if (existingItem) {
        const updatedItem = { ...existingItem, quantity: existingItem.quantity + 1, subtotal: (existingItem.quantity + 1) * itemPrice };
        const { appliedOfferId, discount } = calculateBestOffer(updatedItem);
        return prevCart.map((item) => item.id === variant.id ? { ...updatedItem, appliedOfferId, discount } : item);
      } else {
        const newItem: CartItem = { 
          ...variant, 
          product_name: variant.products.name, 
          product_base_price: itemPrice, 
          quantity: 1, 
          subtotal: itemPrice, 
          product_id: variant.products.id,
          cost_price: variant.products.cost_price,
          wholesale_price: variant.products.wholesale_price,
          applicableOffers: variant.applicableOffers || [],
          appliedOfferId: null,
          discount: 0,
        };
        const { appliedOfferId, discount } = calculateBestOffer(newItem);
        return [...prevCart, { ...newItem, appliedOfferId, discount }];
      }
    });
  }, []);

  const updateCartItemOffer = useCallback((variantId: string, offerId: string | null) => {
    setCart(currentCart => currentCart.map(item => {
      if (item.id === variantId) {
        const selectedOffer = offers.find(o => o.id === offerId);
        let newDiscount = 0;
        if (selectedOffer) {
          newDiscount = calculateDiscountValue(selectedOffer, item);
        }
        return { ...item, appliedOfferId: offerId, discount: newDiscount };
      }
      return item;
    }));
  }, [offers]);

  const updateCartItemQuantity = useCallback((variantId: string, newQuantity: number) => {
    setCart((prevCart) => {
      if (newQuantity <= 0) { return prevCart.filter((item) => item.id !== variantId); }
      return prevCart.map((item) => {
        if (item.id === variantId) {
          const updatedItem = { ...item, quantity: newQuantity, subtotal: newQuantity * item.product_base_price };
          const { appliedOfferId, discount } = calculateBestOffer(updatedItem);
          return { ...updatedItem, appliedOfferId, discount };
        }
        return item;
      });
    });
  }, []);

  const removeProductFromCart = useCallback((variantId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setSelectedCustomer(null);
    setAppliedGeneralOffer(null);
    setPointsToRedeem(0);
    setPaymentMethod('Cash');
  }, []);

  const processSale = useCallback(async () => {
    if (cart.length === 0) {
        showNotification('Cart is empty. Please add products to proceed.', 'info');
        return;
      }
      if (!selectedCustomer) {
        showNotification('Please select a customer for the sale.', 'error');
        return;
      }
      if (!clientId || !clientInfo) {
        showNotification('Client information not available. Cannot process sale.', 'error');
        return;
      }
      
      setIsProcessingSale(true);
      try {
        const { data: saleResult, error } = await supabase.rpc('process_sale', {
          p_client_id: clientId, 
          p_customer_id: selectedCustomer.id,
          p_cart_items: cart.map(item => ({
            product_variant_id: item.id, 
            quantity: item.quantity,
            price_at_sale: item.product_base_price, 
            discount_amount: item.discount,
            applied_offer_id: item.appliedOfferId // FIX: This line now sends the offer ID to the backend
          })),
          p_payment_method: paymentMethod, 
          p_points_redeemed: pointsToRedeem,
          p_subtotal: subtotal,
          p_applied_general_offer_id: appliedGeneralOffer?.id || null
        });
  
        if (error) throw error;
  
        showNotification('Sale processed successfully!', 'success');
        
        const newBill = saleResult.bill;
        const newBillItems = saleResult.bill_items.map((dbItem: any) => {
            const cartItem = cart.find(c => c.id === dbItem.product_variant_id);
            const offerId = dbItem.applied_offer_id || cartItem?.appliedOfferId;
            const appliedOffer = offers.find(o => o.id === offerId);
            return {
                ...dbItem,
                product_name: cartItem?.product_name || 'Unknown',
                size: cartItem?.size || '',
                color: cartItem?.color || '',
                appliedOffer: appliedOffer || null
            };
        });

        const generatedBillData: BillData = {
          clientInfo, 
          customer: selectedCustomer, 
          bill: newBill,
          billItems: newBillItems,
          pointsEarned: newBill.points_earned, 
          pointsRedeemed: pointsToRedeem,
          appliedOffer: appliedGeneralOffer, 
          totalItems,
        };
  
        setBillData(generatedBillData);
  
      } catch (err: any) {
        console.error('Error processing sale:', err);
        showNotification(`Error processing sale: ${err.message || 'Unknown error'}`, 'error');
      } finally {
        setIsProcessingSale(false);
      }
  }, [cart, selectedCustomer, paymentMethod, appliedGeneralOffer, pointsToRedeem, clientId, showNotification, clientInfo, offers, subtotal, totalItems]);
  
  return {
    cart, productVariants, customers, offers, selectedCustomer, paymentMethod, appliedOffer: appliedGeneralOffer, pointsToRedeem,
    subtotal, totalDiscount, finalTotalAmount, isProcessingSale, addProductVariantToCart, updateCartItemQuantity, updateCartItemOffer,
    removeProductFromCart, clearCart, setSelectedCustomer, setPaymentMethod, setAppliedOffer: setAppliedGeneralOffer, setPointsToRedeem,
    processSale, loading, error, billData, setBillData,
    totalItems, refetch: fetchData,
  };
}