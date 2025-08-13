import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useSupabaseQuery } from '../common/useSupabaseQuery';
import { useNotification } from '../../context/NotificationContext';
import { Offer } from '../../types/common';

export type OfferFormData = Omit<Offer, 'id' | 'client_id' | 'created_at' | 'updated_at'>;
export type OfferUpdateData = Partial<OfferFormData>;

// The hook is now self-sufficient and takes its own options
interface UseOffersOptions {
  searchTerm?: string;
}

export function useOffers({ searchTerm = '' }: UseOffersOptions = {}) {
  const { user } = useUser();
  const clientId = user?.client_id ?? null;
  const { showNotification } = useNotification();

  const {
    data: allOffers,
    loading,
    error,
    refetch,
  } = useSupabaseQuery('offers', {
    enabled: !!clientId,
    filter: { column: 'client_id', value: clientId, operator: 'eq' },
    orderBy: { column: 'created_at', ascending: false },
  });

  const filteredOffers = useMemo(() => {
    if (!allOffers) return [];
    const lowercasedTerm = searchTerm.toLowerCase();
    if (!lowercasedTerm) return allOffers as Offer[];

    return (allOffers as Offer[]).filter((offer) =>
      offer.name.toLowerCase().includes(lowercasedTerm) ||
      (offer.description && offer.description.toLowerCase().includes(lowercasedTerm)) ||
      offer.type.toLowerCase().includes(lowercasedTerm)
    );
  }, [allOffers, searchTerm]);

  const addOffer = useCallback(async (newOfferData: OfferFormData) => {
    if (!clientId) throw new Error('Client ID not available.');
    const { data, error: insertError } = await supabase.from('offers').insert({
      ...newOfferData,
      client_id: clientId,
    }).select().single();

    if (insertError) {
      showNotification(`Error adding offer: ${insertError.message}`, 'error');
      throw insertError;
    }
    showNotification('Offer added successfully!', 'success');
    return data;
  }, [clientId, showNotification]);

  const updateOffer = useCallback(async (id: string, updatedOfferData: OfferUpdateData) => {
    const { data, error: updateError } = await supabase.from('offers')
      .update(updatedOfferData)
      .eq('id', id)
      .eq('client_id', clientId) // Ensure user can only update their own offers
      .select().single();

    if (updateError) {
      showNotification(`Error updating offer: ${updateError.message}`, 'error');
      throw updateError;
    }
    showNotification('Offer updated successfully!', 'success');
    return data;
  }, [clientId, showNotification]);

  const deleteOffer = useCallback(async (id: string) => {
    const { error: deleteError } = await supabase.from('offers')
      .delete()
      .eq('id', id)
      .eq('client_id', clientId); // Ensure user can only delete their own offers
      
    if (deleteError) {
      showNotification(`Error deleting offer: ${deleteError.message}`, 'error');
      throw deleteError;
    }
    showNotification('Offer deleted successfully!', 'success');
  }, [clientId, showNotification]);

  return {
    offers: filteredOffers,
    loading: loading || !user,
    error,
    addOffer,
    updateOffer,
    deleteOffer,
    refetch,
  };
}