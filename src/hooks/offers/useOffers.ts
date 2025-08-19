import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useNotification } from '../../context/NotificationContext';
import { Offer, Product, ProductVariant } from '../../types/common';

export interface ProductForOfferForm extends Pick<Product, 'id' | 'name'> {
  variants: Pick<ProductVariant, 'sku' | 'barcode'>[];
}

export interface OfferWithProducts extends Offer {
  products: Pick<Product, 'id' | 'name'>[];
}

export type OfferFormData = Omit<Offer, 'id' | 'client_id' | 'created_at' | 'updated_at'> & {
  product_ids: string[];
};
export type OfferUpdateData = Partial<OfferFormData>;

interface UseOffersOptions {
  searchTerm?: string;
}

export function useOffers({ searchTerm = '' }: UseOffersOptions = {}) {
  const { user } = useUser();
  const clientId = user?.client_id ?? null;
  const { showNotification } = useNotification();

  const [offers, setOffers] = useState<OfferWithProducts[]>([]);
  const [products, setProducts] = useState<ProductForOfferForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOffersAndProducts = useCallback(async () => {
    if (!clientId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const { data: offerData, error: offerError } = await supabase
        .from('offers')
        .select(`*, products:product_offers(product:products(id, name))`)
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });
      if (offerError) throw offerError;

      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('id, name, variants:product_variants(sku, barcode)')
        .eq('client_id', clientId);
      if (productError) throw productError;
      
      const formattedOffers = offerData.map(o => ({
        ...o,
        products: o.products.map((po: any) => po.product)
      }));

      const lowercasedTerm = searchTerm.toLowerCase();
      const filteredOffers = lowercasedTerm
        ? formattedOffers.filter(o => o.name.toLowerCase().includes(lowercasedTerm))
        : formattedOffers;

      setOffers(filteredOffers);
      setProducts(productData as ProductForOfferForm[] || []);

    } catch (err: any)      {
      setError(err.message);
      showNotification('Error loading offer data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [clientId, searchTerm, showNotification]);

  useEffect(() => {
    fetchOffersAndProducts();
    
    const channel = supabase.channel(`public:offers:client_id=eq.${clientId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offers' }, () => fetchOffersAndProducts())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_offers' }, () => fetchOffersAndProducts())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [clientId, fetchOffersAndProducts]);

  const addOffer = async (formData: OfferFormData) => {
    if (!clientId) throw new Error('Client ID not available.');
    const { product_ids, ...offerData } = formData;
    const { data: newOffer, error: insertError } = await supabase.from('offers').insert({ ...offerData, client_id: clientId }).select().single();
    if (insertError) throw insertError;
    if (offerData.application_scope === 'PRODUCT_SPECIFIC' && product_ids && product_ids.length > 0) {
      const links = product_ids.map(pid => ({ offer_id: newOffer.id, product_id: pid }));
      const { error: linkError } = await supabase.from('product_offers').insert(links);
      if (linkError) throw linkError;
    }
    showNotification('Offer added successfully!', 'success');
    // --- FIX: Manually trigger a refetch for immediate UI update ---
    await fetchOffersAndProducts();
  };

  const updateOffer = async (id: string, formData: OfferUpdateData) => {
    if (!clientId) throw new Error('Client ID not available.');
    const { product_ids, ...offerData } = formData;
    const { error: updateError } = await supabase.from('offers').update(offerData).eq('id', id).eq('client_id', clientId);
    if (updateError) throw updateError;
    const { error: unlinkError } = await supabase.from('product_offers').delete().eq('offer_id', id);
    if (unlinkError) throw unlinkError;
    if (offerData.application_scope === 'PRODUCT_SPECIFIC' && product_ids && product_ids.length > 0) {
      const links = product_ids.map(pid => ({ offer_id: id, product_id: pid }));
      const { error: linkError } = await supabase.from('product_offers').insert(links);
      if (linkError) throw linkError;
    }
    showNotification('Offer updated successfully!', 'success');
    // --- FIX: Manually trigger a refetch for immediate UI update ---
    await fetchOffersAndProducts();
  };

  const deleteOffer = async (id: string) => {
    const { error } = await supabase.from('offers').delete().eq('id', id).eq('client_id', clientId);
    if (error) throw error;
    showNotification('Offer deleted successfully!', 'success');
    // --- FIX: Manually trigger a refetch for immediate UI update ---
    await fetchOffersAndProducts();
  };

  return { offers, products, loading, error, addOffer, updateOffer, deleteOffer, refetch: fetchOffersAndProducts };
}
