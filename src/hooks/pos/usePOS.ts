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
}

// --- NEW: Enhanced CartItem with offer-awareness ---
export interface CartItem extends ProductVariant {
  product_name: string;
  product_base_price: number;
  quantity: number;
  subtotal: number;
  product_id: string;
  applicableOffers: Offer[]; // All possible offers for this item
  appliedOfferId: string | null; // The ID of the currently selected offer
  discount: number; // The calculated discount for this item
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

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.subtotal, 0), [cart]);

  // --- NEW: Recalculate cart whenever it changes to update discounts ---
  useEffect(() => {
    setCart(currentCart => currentCart.map(item => {
      const { appliedOfferId, discount } = calculateBestOffer(item, offers);
      return { ...item, appliedOfferId, discount };
    }));
  }, [offers]); // This recalculates when offers data changes

  const calculateBestOffer = (item: CartItem, allOffers: Offer[]) => {
    let bestDiscount = 0;
    let bestOfferId: string | null = null;
    
    const productSpecificOffers = allOffers.filter(o => 
        o.application_scope === 'PRODUCT_SPECIFIC' &&
        o.is_active && new Date(o.start_date) <= new Date() && new Date(o.end_date) >= new Date() &&
        (o as any).product_offers.some((po: any) => po.product_id === item.product_id)
    );

    productSpecificOffers.forEach(offer => {
      let currentDiscount = 0;
      if (offer.offer_type === 'PERCENTAGE') {
        currentDiscount = item.subtotal * (offer.value / 100);
      } else if (offer.offer_type === 'FLAT_AMOUNT') {
        currentDiscount = Math.min(offer.value * item.quantity, item.subtotal);
      }
      
      if (currentDiscount > bestDiscount) {
        bestDiscount = currentDiscount;
        bestOfferId = offer.id;
      }
    });
    return { appliedOfferId: bestOfferId, discount: bestDiscount };
  };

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
        return prevCart.map((item) =>
          item.id === variant.id ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * itemPrice } : item
        );
      } else {
        const newItem: CartItem = { 
          ...variant, 
          product_name: variant.products.name, 
          product_base_price: itemPrice, 
          quantity: 1, 
          subtotal: itemPrice, 
          product_id: variant.products.id,
          applicableOffers: offers.filter(o => o.application_scope === 'PRODUCT_SPECIFIC' && (o as any).product_offers.some((po: any) => po.product_id === variant.products.id)),
          appliedOfferId: null, // Will be calculated by the useEffect
          discount: 0, // Will be calculated by the useEffect
        };
        const { appliedOfferId, discount } = calculateBestOffer(newItem, offers);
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
          if (selectedOffer.offer_type === 'PERCENTAGE') {
            newDiscount = item.subtotal * (selectedOffer.value / 100);
          } else if (selectedOffer.offer_type === 'FLAT_AMOUNT') {
            newDiscount = Math.min(selectedOffer.value * item.quantity, item.subtotal);
          }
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
          const { discount } = calculateBestOffer(updatedItem, offers);
          return { ...updatedItem, discount };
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
    if (cart.length === 0) {
      showNotification('Cart is empty. Please add products to proceed.', 'info');
      return;
    }
    if (!selectedCustomer) {
      showNotification('Please select a customer for the sale.', 'info');
      return;
    }
    if (!clientId || !clientInfo) {
      showNotification('Client information not available. Cannot process sale.', 'error');
      return;
    }
    if (finalTotalAmount < 0) {
      showNotification('Total amount cannot be negative. Please check discounts/points.', 'error');
      return;
    }

    if (pointsToRedeem > 0 && paymentMethod === 'Points' && finalTotalAmount > 0) {
        showNotification('If redeeming points, select another payment method for the remaining balance, or ensure points cover the full amount.', 'info');
        return;
    }
    if (finalTotalAmount === 0 && paymentMethod !== 'Points') {
        showNotification('Total is 0. Consider selecting "Points" as payment method if applicable.', 'info');
    }
    if (finalTotalAmount > 0 && paymentMethod === 'Points') {
        showNotification('Cannot select "Points" as payment method if there is a remaining balance. Select Cash, Card, or UPI.', 'info');
        return;
    }


    setIsProcessingSale(true);
    try {
      // 1. Insert into sales table
      const { data: saleData, error: saleError } = await supabase
        .from('sales')
        .insert({
          client_id: clientId,
          customer_id: selectedCustomer.id,
          employee_id: null,
          offer_id: appliedOffer?.id || null,
          sale_date: new Date().toISOString(),
          subtotal: subtotal,
          discount_amount: totalDiscount,
          total_amount: finalTotalAmount,
          payment_method: paymentMethod,
          points_redeemed: pointsToRedeem,
          transaction_status: 'Completed',
        })
        .select()
        .single();

      if (saleError) throw saleError;
      const newSaleId = saleData.id;

      // 2. Insert into sale_items table
      const saleItemsToInsert = cart.map((item) => ({
        sale_id: newSaleId,
        product_id: item.id,
        client_id: clientId,
        quantity: item.quantity,
        price_at_sale: item.product_base_price,
        total_price: item.subtotal,
      }));

      const { error: saleItemsError } = await supabase
        .from('sale_items')
        .insert(saleItemsToInsert);

      if (saleItemsError) throw saleItemsError;

      // 3. Update product variant stock (decrement)
      for (const item of cart) {
        const variant = (productVariants as (ProductVariant & { products: { name: string, price: number } })[]).find(v => v.id === item.id);
        if (variant) {
          const { error: stockUpdateError } = await supabase
            .from('product_variants')
            .update({ stock: variant.stock - item.quantity })
            .eq('id', item.id)
            .eq('client_id', clientId);

          if (stockUpdateError) {
            console.error(`Error updating stock for variant ${item.product_name} (${item.size}, ${item.color}):`, stockUpdateError);
            showNotification(`Failed to update stock for ${item.product_name} (${item.size}, ${item.color}).`, 'error');
          }
        }
      }

      // 4. Assign Reward Points (EARN) - if total amount > 0 after all discounts/redemptions
      const pointsEarned = Math.floor(finalTotalAmount / 100);
      if (pointsEarned > 0) {
        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);

        const { error: pointsEarnError } = await supabase
          .from('reward_point_transactions')
          .insert({
            customer_id: selectedCustomer.id,
            client_id: clientId,
            sale_id: newSaleId,
            points_earned: pointsEarned,
            transaction_type: 'EARN',
            expiry_date: expiryDate.toISOString(),
          });

        if (pointsEarnError) throw pointsEarnError;
      }

      // 5. Record Reward Points Redemption (if any)
      if (pointsToRedeem > 0) {
        const { error: pointsRedeemError } = await supabase
          .from('reward_point_transactions')
          .insert({
            customer_id: selectedCustomer.id,
            client_id: clientId,
            sale_id: newSaleId,
            points_redeemed: pointsToRedeem,
            transaction_type: 'REDEEM',
            expiry_date: null,
          });
        if (pointsRedeemError) throw pointsRedeemError;
      }

      // 6. Update customer total_spend and visit_count
      const { error: customerUpdateError } = await supabase
        .from('customers')
        .update({
          total_spend: selectedCustomer.total_spend + finalTotalAmount,
          visit_count: selectedCustomer.visit_count + 1,
        })
        .eq('id', selectedCustomer.id);

      if (customerUpdateError) throw customerUpdateError;

      showNotification('Sale processed successfully! ' + (pointsEarned > 0 ? `Customer earned ${pointsEarned} points.` : '') + (pointsToRedeem > 0 ? ` Customer redeemed ${pointsToRedeem} points.` : ''), 'success');

      // Prepare bill data and set it to state to trigger modal
      if (clientInfo && selectedCustomer) {
        const generatedBillData: BillData = {
          clientInfo: clientInfo,
          customer: selectedCustomer,
          sale: {
            ...saleData,
            id: newSaleId,
            client_id: clientId,
            customer_id: selectedCustomer.id,
            employee_id: null,
            offer_id: appliedOffer?.id || null,
            sale_date: new Date().toISOString(),
            subtotal: subtotal,
            discount_amount: totalDiscount,
            total_amount: finalTotalAmount,
            payment_method: paymentMethod,
            points_redeemed: pointsToRedeem,
            transaction_status: 'Completed',
            created_at: new Date().toISOString(),
            updated_at: null,
          },
          // FIX: Map cart items to the new BillData.billSaleItems structure
          billSaleItems: cart.map(item => ({
            id: item.id, // This is the variant ID
            product_name: item.product_name,
            size: item.size,
            color: item.color,
            sku: item.sku,
            barcode: item.barcode,
            quantity: item.quantity,
            price_at_sale: item.product_base_price,
            total_price: item.subtotal,
          })),
          pointsEarned: pointsEarned,
          pointsRedeemed: pointsToRedeem,
          appliedOffer: appliedOffer,
        };
        setBillData(generatedBillData);
      }

    } catch (err: any) {
      console.error('Error processing sale:', err);
      showNotification(`Error processing sale: ${err.message || 'Unknown error'}`, 'error');
    } finally {
      setIsProcessingSale(false);
    }
      console.log("Processing sale with offer:", appliedGeneralOffer?.name);
  },  [cart, selectedCustomer, paymentMethod, totalDiscount, finalTotalAmount, pointsToRedeem, clientId, appliedGeneralOffer, showNotification, clientInfo]);

  return {
    cart, productVariants, customers, offers, selectedCustomer, paymentMethod, appliedOffer: appliedGeneralOffer, pointsToRedeem,
    subtotal, totalDiscount, finalTotalAmount, isProcessingSale, addProductVariantToCart, updateCartItemQuantity, updateCartItemOffer,
    removeProductFromCart, clearCart, setSelectedCustomer, setPaymentMethod, setAppliedOffer: setAppliedGeneralOffer, setPointsToRedeem,
    processSale, loading, error, billData, setBillData,
  };
}
