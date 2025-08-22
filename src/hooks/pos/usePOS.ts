import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { ProductVariant, Sale, Offer, ClientInfo } from '../../types/common';
import { Customer } from '../../components/Customers/types';

// Define types used throughout the POS module
export interface CustomerWithRewardPoints extends Customer {
  totalRewardPoints: number;
  expiringPointsInNextMonth: { points: number; expiryDate: string }[];
}

export interface BillData {
  clientInfo: ClientInfo;
  customer: CustomerWithRewardPoints;
  sale: Sale;
  billSaleItems: any[];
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
}

interface UsePOSOptions {
  clientId: string | null;
}

export function usePOS({ clientId }: UsePOSOptions) {
  const { showNotification } = useNotification();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerWithRewardPoints | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<Sale['payment_method']>('Cash');
  const [appliedGeneralOffer, setAppliedGeneralOffer] = useState<Offer | null>(null);
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);
  const [isProcessingSale, setIsProcessingSale] = useState(false);
  const [billData, setBillData] = useState<BillData | null>(null);

  const [productVariants, setProductVariants] = useState<(ProductVariant & { products: { id: string, name: string, price: number } })[]>([]);
  const [customers, setCustomers] = useState<CustomerWithRewardPoints[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!clientId) { setLoading(false); return; }
      setLoading(true);
      setError(null);
      try {
        const [variantsRes, customersRes, offersRes, clientRes] = await Promise.all([
          supabase.from('product_variants').select('*, products(id, name, price)').eq('client_id', clientId).eq('is_active', true),
          supabase.rpc('get_customers_with_rewards', { p_client_id: clientId }),
          supabase.from('offers').select('*, product_offers(product_id)').eq('client_id', clientId).eq('is_active', true),
          supabase.from('clients').select('*').eq('id', clientId).single()
        ]);

        if (variantsRes.error) throw variantsRes.error;
        if (customersRes.error) throw customersRes.error;
        if (offersRes.error) throw offersRes.error;
        if (clientRes.error) throw clientRes.error;

        setProductVariants(variantsRes.data as any);
        setCustomers(customersRes.data || []);
        setOffers(offersRes.data || []);
        setClientInfo(clientRes.data);
      } catch (err: any) {
        setError(err.message);
        showNotification('Error loading POS data.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [clientId, showNotification]);

  const calculateDiscountValue = (offer: Offer, item: CartItem): number => {
    switch (offer.offer_type) {
      case 'PERCENTAGE':
        return item.subtotal * (offer.value / 100);
      case 'FLAT_AMOUNT':
        return Math.min(offer.value * item.quantity, item.subtotal);
      case 'BOGO_X_Y':
        if (!offer.buy_quantity || !offer.get_quantity || item.quantity < offer.buy_quantity) return 0;
        const numberOfBogoDeals = Math.floor(item.quantity / offer.buy_quantity);
        return numberOfBogoDeals * offer.get_quantity * item.product_base_price;
      case 'FLAT_OFF_X':
        if (!offer.buy_quantity || item.quantity < offer.buy_quantity) return 0;
        const numberOfFlatDeals = Math.floor(item.quantity / offer.buy_quantity);
        return numberOfFlatDeals * offer.value;
      default:
        return 0;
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

  const generalOfferDiscount = useMemo(() => {
    if (!appliedGeneralOffer || subtotal === 0) return 0;
    let discount = 0;
    if (appliedGeneralOffer.offer_type === 'PERCENTAGE') {
      discount = subtotal * (appliedGeneralOffer.value / 100);
    } else if (appliedGeneralOffer.offer_type === 'FLAT_AMOUNT') {
      discount = appliedGeneralOffer.value;
    }
    return Math.min(discount, subtotal);
  }, [appliedGeneralOffer, subtotal]);

  const totalDiscount = useMemo(() => {
    const itemDiscounts = cart.reduce((sum, item) => sum + item.discount, 0);
    return itemDiscounts + generalOfferDiscount;
  }, [cart, generalOfferDiscount]);

  const finalTotalAmount = Math.max(0, subtotal - totalDiscount - pointsToRedeem);

  const addProductVariantToCart = useCallback((variant: ProductVariant & { products: { id: string, name: string, price: number } }) => {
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
          applicableOffers: offers.filter(o => o.application_scope === 'PRODUCT_SPECIFIC' && o.product_offers?.some(po => po.product_id === variant.products.id)),
          appliedOfferId: null,
          discount: 0,
        };
        const { appliedOfferId, discount } = calculateBestOffer(newItem);
        return [...prevCart, { ...newItem, appliedOfferId, discount }];
      }
    });
  }, [offers]);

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
  }, [offers]);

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
    // FIX: Added specific error handling for missing customer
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
      const { data: saleData, error: saleError } = await supabase.from('sales').insert({
        client_id: clientId,
        customer_id: selectedCustomer.id,
        offer_id: appliedGeneralOffer?.id || null,
        sale_date: new Date().toISOString(),
        subtotal: subtotal,
        discount_amount: totalDiscount,
        total_amount: finalTotalAmount,
        payment_method: paymentMethod,
        points_redeemed: pointsToRedeem,
        transaction_status: 'Completed',
      }).select().single();

      if (saleError) throw saleError;
      const newSaleId = saleData.id;

      const saleItemsToInsert = cart.map((item) => ({
        sale_id: newSaleId,
        product_id: item.id,
        client_id: clientId,
        quantity: item.quantity,
        price_at_sale: item.product_base_price,
        total_price: item.subtotal,
        applied_offer_id: item.appliedOfferId,
        discount_amount: item.discount,
      }));

      const { error: saleItemsError } = await supabase.from('sale_items').insert(saleItemsToInsert);
      if (saleItemsError) throw saleItemsError;

      for (const item of cart) {
        await supabase.from('product_variants').update({ stock: item.stock - item.quantity }).eq('id', item.id);
      }
      
      const pointsEarned = clientInfo?.points_earning_threshold ? Math.floor(finalTotalAmount / clientInfo.points_earning_threshold) : 0;
      if (pointsEarned > 0) {
        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        await supabase.from('reward_point_transactions').insert({
            customer_id: selectedCustomer.id,
            client_id: clientId,
            sale_id: newSaleId,
            points_earned: pointsEarned,
            transaction_type: 'EARN',
            expiry_date: expiryDate.toISOString(),
        });
      }

      if (pointsToRedeem > 0) {
        await supabase.from('reward_point_transactions').insert({
            customer_id: selectedCustomer.id,
            client_id: clientId,
            sale_id: newSaleId,
            points_redeemed: pointsToRedeem,
            transaction_type: 'REDEEM',
        });
      }

      showNotification('Sale processed successfully!', 'success');

      const generatedBillData: BillData = {
        clientInfo,
        customer: selectedCustomer,
        sale: saleData,
        billSaleItems: cart.map(item => {
          const appliedOffer = offers.find(o => o.id === item.appliedOfferId);
          return {
            id: item.id,
            product_name: item.product_name,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
            price_at_sale: item.product_base_price,
            total_price: item.subtotal,
            appliedOffer: appliedOffer || null,
            discount: item.discount,
          };
        }),
        pointsEarned,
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
  }, [cart, selectedCustomer, paymentMethod, totalDiscount, finalTotalAmount, pointsToRedeem, clientId, appliedGeneralOffer, showNotification, clientInfo, offers, subtotal, totalItems]);

  return {
    cart, productVariants, customers, offers, selectedCustomer, paymentMethod, appliedOffer: appliedGeneralOffer, pointsToRedeem,
    subtotal, totalDiscount, finalTotalAmount, isProcessingSale, addProductVariantToCart, updateCartItemQuantity, updateCartItemOffer,
    removeProductFromCart, clearCart, setSelectedCustomer, setPaymentMethod, setAppliedOffer: setAppliedGeneralOffer, setPointsToRedeem,
    processSale, loading, error, billData, setBillData,
    totalItems,
  };
}
