// src/hooks/analytics/useAnalyticsData.ts
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';

// Interfaces for the data shapes returned by the SQL functions
interface SalesData {
  totalRevenue: number;
  grossMargin: number;
  totalOrders: number;
  averageOrderValue: number;
}
interface ProductPerformance {
  id: string;
  name: string;
  sku: string;
  unitsSold: number;
  revenue?: number;
}
interface CustomerPerformance {
  id: string;
  name: string;
  type: string;
  totalSpend: number;
}
interface DailySales {
  date: string;
  regular: number;
  reseller: number;
  uncategorized: number;
}

// The main data structure for the analytics page
export interface AnalyticsData {
  allSales: SalesData;
  regularSales: SalesData;
  resellerSales: SalesData;
  topSellingProductsRegular: ProductPerformance[];
  topSellingProductsReseller: ProductPerformance[];
  slowMovingProducts: ProductPerformance[];
  fastMovingProducts: ProductPerformance[];
  topSpendingCustomers: CustomerPerformance[];
  topSpendingResellers: CustomerPerformance[];
  dailySales: DailySales[];
}

interface AnalyticsOptions {
  startDate: Date;
  endDate: Date;
}

export function useAnalyticsData({ startDate, endDate }: AnalyticsOptions) {
  const { user } = useUser();
  const clientId = user?.client_id;
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!clientId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [
        summaryResult,
        dailySalesResult,
        topRegularResult,
        topResellerResult
      ] = await Promise.all([
        supabase.rpc('get_analytics_summary', {
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          p_client_id: clientId,
        }),
        supabase.rpc('get_daily_sales_trend', {
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          p_client_id: clientId,
        }),
        // FIX: This now correctly fetches for 'regular' customers
        supabase.rpc('get_top_selling_products', {
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          p_client_id: clientId,
          p_customer_type: 'regular',
        }),
        supabase.rpc('get_top_selling_products', {
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          p_client_id: clientId,
          p_customer_type: 'reseller',
        }),
      ]);

      if (summaryResult.error) throw summaryResult.error;
      if (dailySalesResult.error) throw dailySalesResult.error;
      if (topRegularResult.error) throw topRegularResult.error;
      if (topResellerResult.error) throw topResellerResult.error;
      
      setData({
        ...summaryResult.data,
        dailySales: dailySalesResult.data || [],
        topSellingProductsRegular: topRegularResult.data || [],
        topSellingProductsReseller: topResellerResult.data || [],
      });

    } catch (err: any) {
      console.error('Analytics Fetch Error:', err);
      setError('Failed to fetch analytics data. Please try again.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [clientId, startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}