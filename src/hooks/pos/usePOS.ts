import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { useSupabaseQuery } from '../common/useSupabaseQuery';
import { useNotification } from '../../context/NotificationContext';
import { Product, ProductVariant, Sale, SaleItem, RewardPointTransaction, Offer, ClientInfo } from '../../types/common';
import { Customer } from '../../components/Customers/types';
import { CustomerWithRewardPoints } from '../../hooks/customers/useCustomers';

// Define a type for the data needed for the bill
export interface BillData {
  clientInfo: ClientInfo;
  customer: CustomerWithRewardPoints;
  sale: Sale;
  // FIX: Redefine saleItems structure for the bill to explicitly include all needed properties
  billSaleItems: {
    id: string; // ProductVariant ID
    product_name: string; // Base product name
    size: string;
    color: string;
    sku: string | null;
    barcode: string | null;
    quantity: number;
    price_at_sale: number;
    total_price: number;
  }[];
  pointsEarned: number;
  pointsRedeemed: number;
  appliedOffer: Offer | null;
}

export interface CartItem extends ProductVariant {
  product_name: string;
  product_base_price: number;
  quantity: number;
  subtotal: number;
}

interface UsePOSOptions {
  clientId: string;
}

export function usePOS({ clientId }: UsePOSOptions) {
  const { showNotification } = useNotification();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerWithRewardPoints | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<Sale['payment_method']>('Cash');
  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(null);
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);
  const [isProcessingSale, setIsProcessingSale] = useState(false);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  const [billData, setBillData] = useState<BillData | null>(null);

  const { data: clientInfoRaw, loading: clientInfoLoading, error: clientInfoError } = useSupabaseQuery('clients', {
    filter: { column: 'id', value: clientId, operator: 'eq' },
    select: '*',
    limit: 1,
  });
  const clientInfo: ClientInfo | null = clientInfoRaw && clientInfoRaw.length > 0 ? clientInfoRaw[0] as ClientInfo : null;


  const { data: productVariants, loading: variantsLoading, error: variantsError } = useSupabaseQuery('product_variants', {
    filter: { column: 'client_id', value: clientId, operator: 'eq' },
    orderBy: { column: 'product_id', ascending: true },
    select: '*, products(name, price)',
  });

  const { data: customersRaw, loading: customersLoading, error: customersError } = useSupabaseQuery('customers', {
    filter: { column: 'client_id', value: clientId, operator: 'eq' },
    orderBy: { column: 'name', ascending: true },
    select: '*, reward_point_transactions(points_earned, points_redeemed, transaction_type, expiry_date)',
  });

  const customers: CustomerWithRewardPoints[] = useMemo(() => {
    if (!customersRaw) return [];
    return (customersRaw as Customer[]).map(customer => {
      let totalPoints = 0;
      const expiringPoints: { points: number; expiryDate: string }[] = [];
      const now = new Date();
      const oneMonthFromNow = new Date();
      oneMonthFromNow.setMonth(now.getMonth() + 1);

      const customerRewardPoints = (customer as any).reward_point_transactions || [];

      customerRewardPoints.forEach((rpt: RewardPointTransaction) => {
        if (rpt.transaction_type === 'EARN' && rpt.points_earned !== null) {
          const expiryDate = rpt.expiry_date ? new Date(rpt.expiry_date) : null;
          if (!expiryDate || expiryDate > now) {
            totalPoints += rpt.points_earned;
            if (expiryDate && expiryDate > now && expiryDate <= oneMonthFromNow) {
              expiringPoints.push({ points: rpt.points_earned, expiryDate: rpt.expiry_date! });
            }
          }
        } else if (rpt.transaction_type === 'REDEEM' && rpt.points_redeemed !== null) {
          totalPoints -= rpt.points_redeemed;
        } else if (rpt.transaction_type === 'EXPIRE' && rpt.points_earned !== null) {
          totalPoints -= rpt.points_earned;
        }
      });

      return {
        ...customer,
        totalRewardPoints: Math.max(0, totalPoints),
        expiringPointsInNextMonth: expiringPoints.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()),
      };
    });
  }, [customersRaw]);


  const { data: offers, loading: offersLoading, error: offersError } = useSupabaseQuery('offers', {
    filter: { column: 'client_id', value: clientId, operator: 'eq' },
    select: '*',
    orderBy: { column: 'name', ascending: true },
  });

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const calculatedOfferDiscount = useMemo(() => {
    if (!appliedOffer || subtotal === 0) return 0;

    let discount = 0;
    if (appliedOffer.is_active && new Date(appliedOffer.start_date) <= new Date() && new Date(appliedOffer.end_date) >= new Date()) {
      const meetsMinAmount = appliedOffer.min_amount === 0 || subtotal >= appliedOffer.min_amount;
      const totalCartQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
      const meetsMinQuantity = appliedOffer.min_quantity === 0 || totalCartQuantity >= appliedOffer.min_quantity;

      if (meetsMinAmount && meetsMinQuantity) {
        if (appliedOffer.type === 'percentage') {
          discount = subtotal * (appliedOffer.value / 100);
        } else if (appliedOffer.type === 'flat_amount') {
          discount = appliedOffer.value;
        }
      }
    }
    return Math.min(discount, subtotal);
  }, [appliedOffer, subtotal, cart]);

  const totalDiscount = discountAmount + calculatedOfferDiscount;

  const totalAmountBeforePoints = Math.max(0, subtotal - totalDiscount);
  const finalTotalAmount = Math.max(0, totalAmountBeforePoints - pointsToRedeem);

  const addProductVariantToCart = useCallback((variant: ProductVariant & { products: { name: string, price: number } }) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === variant.id);
      const itemPrice = variant.products.price;

      if (existingItem) {
        return prevCart.map((item) =>
          item.id === variant.id
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * itemPrice }
            : item
        );
      } else {
        return [...prevCart, {
          ...variant,
          product_name: variant.products.name,
          product_base_price: itemPrice,
          quantity: 1,
          subtotal: itemPrice
        }];
      }
    });
  }, []);

  const updateCartItemQuantity = useCallback((variantId: string, newQuantity: number) => {
    setCart((prevCart) => {
      if (newQuantity <= 0) {
        return prevCart.filter((item) => item.id !== variantId);
      }
      return prevCart.map((item) =>
        item.id === variantId
          ? { ...item, quantity: newQuantity, subtotal: newQuantity * item.product_base_price }
          : item
      );
    });
  }, []);

  const removeProductFromCart = useCallback((variantId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== variantId));
  }, []);

  const clearCartAndResetSale = useCallback(() => {
    setCart([]);
    setSelectedCustomer(null);
    setDiscountAmount(0);
    setAppliedOffer(null);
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
  }, [cart, selectedCustomer, paymentMethod, discountAmount, subtotal, totalDiscount, finalTotalAmount, pointsToRedeem, clientId, productVariants, appliedOffer, showNotification, clientInfo]);


  const loading = variantsLoading || customersLoading || offersLoading || clientInfoLoading;
  const error = variantsError || customersError || offersError || clientInfoError;

  return {
    cart,
    productVariants: productVariants as (ProductVariant & { products: { name: string, price: number } })[],
    customers,
    offers: offers as Offer[],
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
    clearCart: clearCartAndResetSale,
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
  };
}