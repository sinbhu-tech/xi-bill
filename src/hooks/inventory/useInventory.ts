import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useSupabaseQuery } from '../common/useSupabaseQuery';
import { useNotification } from '../../context/NotificationContext';
import { Product, ProductVariant } from '../../types/common';
import { useUser } from '../../context/UserContext';

export type ProductFormData = Omit<Product, 'id' | 'client_id' | 'created_at' | 'updated_at' | 'variants'> & {
  price: number;
  cost_price?: number | null;
  wholesale_price?: number | null;
  rack?: string | null;
  description?: string | null;
  is_active?: boolean;
  category_id?: string | null;
};
export type ProductUpdateData = Partial<ProductFormData>;

export interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

interface UseInventoryOptions {
  searchTerm?: string;
  filterStatus?: 'all' | 'active' | 'inactive';
}

export function useInventory({ searchTerm = '', filterStatus = 'all' }: UseInventoryOptions) {
  const { user } = useUser();
  const clientId = user?.client_id ?? null;
  const { showNotification } = useNotification();

  const { data: productsData, loading: productsLoading, error: productsError, refetch: refetchProducts } = useSupabaseQuery('products', {
    enabled: !!clientId,
    filter: { column: 'client_id', value: clientId, operator: 'eq' },
    orderBy: { column: 'name', ascending: true },
    select: '*, categories(name)',
  });
  
  const { data: variantsData, loading: variantsLoading, error: variantsError, refetch: refetchVariants } = useSupabaseQuery('product_variants', {
    enabled: !!clientId,
    filter: { column: 'client_id', value: clientId, operator: 'eq' },
    select: '*',
  });

  const [productsWithVariants, setProductsWithVariants] = useState<ProductWithVariants[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetchAll = useCallback(() => {
    refetchProducts();
    refetchVariants();
  }, [refetchProducts, refetchVariants]);

  useEffect(() => {
    if (!clientId) return;
    const channel = supabase.channel(`inventory-changes-${clientId}`);
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products', filter: `client_id=eq.${clientId}` }, () => refetchAll())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_variants', filter: `client_id=eq.${clientId}` }, () => refetchAll())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [clientId, refetchAll]);

  useEffect(() => {
    setLoading(productsLoading || variantsLoading);
    setError(productsError || variantsError);
    if (!productsLoading && !variantsLoading && productsData && variantsData) {
      let combined = (productsData as Product[]).map(product => ({
        ...product,
        variants: (variantsData as ProductVariant[]).filter(v => v.product_id === product.id) || [],
      }));

      let statusFiltered = combined;
      if (filterStatus !== 'all') {
        statusFiltered = combined.map(p => ({
          ...p,
          variants: p.variants.filter(v => v.is_active === (filterStatus === 'active'))
        })).filter(p => p.variants.length > 0);
      }

      const lowercasedTerm = searchTerm.toLowerCase();
      if (!lowercasedTerm) {
        setProductsWithVariants(statusFiltered);
      } else {
        const searchFiltered = statusFiltered.filter(p =>
          p.name.toLowerCase().includes(lowercasedTerm) ||
          p.variants.some(v => 
            v.sku?.toLowerCase().includes(lowercasedTerm) ||
            v.barcode?.toLowerCase().includes(lowercasedTerm)
          )
        );
        setProductsWithVariants(searchFiltered);
      }
    }
  }, [productsData, variantsData, productsLoading, variantsLoading, productsError, variantsError, searchTerm, filterStatus]);

  const addProduct = useCallback(async (productData: ProductFormData) => {
    if (!clientId) throw new Error("Client ID not found.");
    await supabase.from('products').insert({ ...productData, client_id: clientId });
  }, [clientId]);

  const updateProduct = useCallback(async (id: string, updatedData: ProductUpdateData) => {
    await supabase.from('products').update(updatedData).eq('id', id);
  }, []);

  const deactivateProductVariants = useCallback(async (productId: string) => {
    const { error } = await supabase
      .from('product_variants')
      .update({ is_active: false, deactivated_at: new Date().toISOString() })
      .eq('product_id', productId);

    if (error) { 
      showNotification(`Error deactivating variants: ${error.message}`, 'error'); 
      throw error; 
    }
    showNotification('All variants for the product have been deactivated.', 'success');
  }, [showNotification]);

  const addVariant = useCallback(async (productId: string, variantData: Partial<ProductVariant>) => {
    if (!clientId) throw new Error("Client ID not found.");
    await supabase.from('product_variants').insert({ ...variantData, product_id: productId, client_id: clientId });
  }, [clientId]);

  const updateVariant = useCallback(async (variantId: string, variantData: Partial<ProductVariant>) => {
    await supabase.from('product_variants').update(variantData).eq('id', variantId);
  }, []);

  const deactivateVariant = useCallback(async (variantId: string) => {
    const { error } = await supabase
      .from('product_variants')
      .update({ is_active: false, deactivated_at: new Date().toISOString() })
      .eq('id', variantId);
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    showNotification('Variant deactivated successfully!', 'success');
  }, [showNotification]);

  const reactivateVariant = useCallback(async (variantId: string) => {
    const { error } = await supabase
      .from('product_variants')
      .update({ is_active: true, deactivated_at: null })
      .eq('id', variantId);
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    showNotification('Variant reactivated successfully!', 'success');
  }, [showNotification]);

  return {
    products: productsWithVariants,
    loading: loading || !user,
    error,
    addProduct,
    updateProduct,
    deactivateProductVariants,
    refetch: refetchAll,
    addVariant,
    updateVariant,
    deactivateVariant,
    reactivateVariant,
  };
}