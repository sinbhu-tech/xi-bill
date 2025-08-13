import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useSupabaseQuery } from '../common/useSupabaseQuery';
import { useNotification } from '../../context/NotificationContext';
import { Sale, SaleItem, ProductVariant, Product } from '../../types/common'; // Import necessary types

// Define a type for a combined SaleItem with product and variant details
export interface SaleItemWithDetails extends SaleItem {
  sales: { sale_date: string; total_amount: number; customer_id: string; payment_method: string; };
  product_variants: ProductVariant & { products: { name: string } };
}

// Define a type for Top Selling Product
export interface TopSellingProduct {
  product_name: string;
  variant_size: string;
  variant_color: string;
  total_quantity_sold: number;
  total_revenue: number;
}

interface UseAnalyticsOptions {
  clientId: string;
  // Add date range filters, etc. later
}

export function useAnalytics(options: UseAnalyticsOptions) {
  const { clientId } = options;
  const { showNotification } = useNotification();

  // Fetch all sales items with product and variant details
  const {
    data: allSaleItemsData,
    loading: saleItemsLoading,
    error: saleItemsError,
    refetch: refetchSaleItems,
  } = useSupabaseQuery('sale_items', {
    filter: { column: 'client_id', value: clientId, operator: 'eq' },
    orderBy: { column: 'created_at', ascending: false },
    select: '*, sales(sale_date, total_amount, customer_id, payment_method), product_variants(size, color, sku, barcode, products(name))',
  });

  const [recentSales, setRecentSales] = useState<SaleItemWithDetails[]>([]);
  const [topSellingProducts, setTopSellingProducts] = useState<TopSellingProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(saleItemsLoading);
    setError(saleItemsError);

    if (!saleItemsLoading && !saleItemsError && allSaleItemsData) {
      const saleItemsWithDetails = allSaleItemsData as SaleItemWithDetails[];

      // Calculate Recent Sales (just the raw data from query for now)
      setRecentSales(saleItemsWithDetails);

      // Calculate Top Selling Products
      const productSalesMap = new Map<string, { quantity: number; revenue: number; variant: ProductVariant & { products: { name: string } } }>();

      saleItemsWithDetails.forEach(item => {
        const variantKey = item.product_id; // Use variant ID as key
        const current = productSalesMap.get(variantKey) || { quantity: 0, revenue: 0, variant: item.product_variants };
        current.quantity += item.quantity;
        current.revenue += item.total_price;
        productSalesMap.set(variantKey, current);
      });

      const calculatedTopSellingProducts: TopSellingProduct[] = Array.from(productSalesMap.values())
        .map(data => ({
          product_name: data.variant.products.name,
          variant_size: data.variant.size,
          variant_color: data.variant.color,
          total_quantity_sold: data.quantity,
          total_revenue: data.revenue,
        }))
        .sort((a, b) => b.total_quantity_sold - a.total_quantity_sold) // Sort by quantity sold
        .slice(0, 10); // Top 10

      setTopSellingProducts(calculatedTopSellingProducts);
    }
  }, [allSaleItemsData, saleItemsLoading, saleItemsError]);

  const refetchAll = useCallback(() => {
    refetchSaleItems();
  }, [refetchSaleItems]);

  return {
    recentSales,
    topSellingProducts,
    loading,
    error,
    refetch: refetchAll,
  };
}