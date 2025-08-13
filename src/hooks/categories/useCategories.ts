import { useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { useNotification } from '../../context/NotificationContext';
import { Category } from '../../types/common'; // This import will now work correctly
import { useSupabaseQuery } from '../common/useSupabaseQuery';

export const useCategories = () => {
  const { user } = useUser();
  const { showNotification } = useNotification();

  const { 
    data: categories, 
    loading, 
    error, 
    refetch 
  } = useSupabaseQuery('categories', {
    enabled: !!user?.client_id,
    filter: { column: 'client_id', value: user?.client_id || '', operator: 'eq' },
    orderBy: { column: 'name', ascending: true },
  });

  useEffect(() => {
    if (!user?.client_id) return;

    const channel = supabase
      .channel(`public:categories:${user.client_id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'categories',
          filter: `client_id=eq.${user.client_id}`,
        },
        () => refetch()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, refetch]);

  const addCategory = useCallback(async (categoryData: Omit<Category, 'id' | 'client_id' | 'created_at' | 'updated_at'>) => {
    if (!user) throw new Error("User not found.");
    const { error } = await supabase
      .from('categories')
      .insert({ ...categoryData, client_id: user.client_id });
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    showNotification('Category added successfully!', 'success');
  }, [user, showNotification]);

  const updateCategory = useCallback(async (id: string, updatedData: Partial<Omit<Category, 'id' | 'client_id' | 'created_at' | 'updated_at'>>) => {
    const { error } = await supabase
      .from('categories')
      .update(updatedData)
      .eq('id', id);
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    showNotification('Category updated successfully!', 'success');
  }, [showNotification]);

  const deleteCategory = useCallback(async (id: string) => {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);
    if (error) { showNotification(`Error: ${error.message}`, 'error'); throw error; }
    showNotification('Category deleted successfully!', 'success');
  }, [showNotification]);

  return { categories: (categories as Category[]) || [], loading: loading || !user, error, addCategory, updateCategory, deleteCategory };
};