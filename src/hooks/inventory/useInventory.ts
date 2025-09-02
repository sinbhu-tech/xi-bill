import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { useUser } from '../../context/UserContext';
import { Product, ProductVariant } from '../../types/common';

export interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

export type ProductFormData = Omit<Product, 'id' | 'client_id' | 'created_at' | 'updated_at'>;
export type ProductUpdateData = Partial<ProductFormData>;

export type ProductSortConfig = {
  key: keyof Product;
  direction: 'ascending' | 'descending';
} | null;

interface UseInventoryProps {
  filterStatus?: 'all' | 'active' | 'inactive';
  sortConfig?: ProductSortConfig;
}

export const useInventory = ({ filterStatus = 'all', sortConfig = null }: UseInventoryProps = {}) => {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showNotification } = useNotification();
  const { user } = useUser();

  const fetchProducts = useCallback(async () => {
    if (!user?.client_id) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('products')
        .select(`
          *,
          categories (name),
          variants:product_variants ( * )
        `)
        .eq('client_id', user.client_id);

      if (sortConfig) {
        query = query.order(sortConfig.key, { ascending: sortConfig.direction === 'ascending' });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, error: queryError } = await query;
      if (queryError) throw queryError;

      let finalProducts = data as ProductWithVariants[];

      if (filterStatus !== 'all') {
        const isActive = filterStatus === 'active';
        finalProducts = finalProducts.filter(p => 
          p.variants.some(v => v.is_active === isActive)
        );
      }

      setProducts(finalProducts);
    } catch (err: any) {
      setError(err.message);
      showNotification('Error fetching inventory data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user?.client_id, filterStatus, sortConfig, showNotification]);

  useEffect(() => {
    fetchProducts();

    const channel = supabase.channel(`public:products:client_id=eq.${user?.client_id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, fetchProducts)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_variants' }, fetchProducts)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProducts, user?.client_id]);

  // MODIFIED: This function now returns the new product's ID
  const addProduct = async (formData: ProductFormData): Promise<string> => {
    if (!user?.client_id) throw new Error("Client ID is missing.");
    const newProduct = { ...formData, client_id: user.client_id };
    
    const { data, error } = await supabase
      .from('products')
      .insert(newProduct)
      .select('id')
      .single();

    if (error) throw error;
    
    showNotification('Product added successfully!', 'success');
    return data.id;
  };

  const updateProduct = async (id: string, formData: ProductUpdateData) => {
    if (!user?.client_id) throw new Error("Client ID is missing.");
    const { error } = await supabase.from('products').update(formData)
      .eq('id', id).eq('client_id', user.client_id);
    if (error) throw error;
    showNotification('Product updated successfully!', 'success');
  };
  
  const addVariant = async (productId: string, formData: any) => {
    if (!user?.client_id) throw new Error("Client ID is missing.");
    const newVariant = { ...formData, product_id: productId, client_id: user.client_id };
    const { error } = await supabase.from('product_variants').insert([newVariant]);
    if (error) throw error;
    showNotification('Variant added successfully!', 'success');
  };

  const updateVariant = async (id: string, formData: any) => {
    if (!user?.client_id) throw new Error("Client ID is missing.");
    
    const payload = { ...formData };
    if (payload.stock !== undefined) {
      payload.last_ordered_at = null;
    }

    const { error } = await supabase.from('product_variants').update(payload)
      .eq('id', id).eq('client_id', user.client_id);
      
    if (error) throw error;
    showNotification('Variant updated successfully!', 'success');
  };

  const deactivateVariant = async (id: string) => {
    if (!user?.client_id) throw new Error("Client ID is missing.");
    const { error } = await supabase.from('product_variants').update({ is_active: false })
      .eq('id', id).eq('client_id', user.client_id);
    if (error) throw error;
    showNotification('Variant deactivated.', 'success');
  };
  
  const reactivateVariant = async (id: string) => {
    if (!user?.client_id) throw new Error("Client ID is missing.");
    const { error } = await supabase.from('product_variants').update({ is_active: true })
      .eq('id', id).eq('client_id', user.client_id);
    if (error) throw error;
    showNotification('Variant reactivated.', 'success');
  };

  const deactivateProductVariants = async (productId: string) => {
    if (!user?.client_id) throw new Error("Client ID is missing.");
    const { error } = await supabase.from('product_variants').update({ is_active: false })
      .eq('product_id', productId).eq('client_id', user.client_id);
    if (error) throw error;
    showNotification('All product variants deactivated.', 'success');
  };
  
  const markVariantAsOrdered = async (variantId: string) => {
    if (!user?.client_id) throw new Error("Client ID is missing.");
    const { error } = await supabase
      .from('product_variants')
      .update({ last_ordered_at: new Date().toISOString() })
      .eq('id', variantId)
      .eq('client_id', user.client_id);
    if (error) throw error;
    showNotification('Variant marked as ordered.', 'success');
  };

  return { 
    products, 
    loading, 
    error, 
    refetch: fetchProducts, 
    addProduct, 
    updateProduct, 
    addVariant, 
    updateVariant, 
    deactivateVariant, 
    reactivateVariant, 
    deactivateProductVariants,
    markVariantAsOrdered,
  };
};