import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { ProductVariant } from '../types/common';
import { useNotification } from './NotificationContext';

interface ReorderContextType {
  reorderList: ProductVariant[];
  addItem: (item: ProductVariant) => void;
  removeItem: (itemId: string) => void;
  clearList: () => void;
  isInList: (itemId: string) => boolean;
}

const ReorderContext = createContext<ReorderContextType | undefined>(undefined);

const REORDER_LIST_STORAGE_KEY = 'apparel-biz-reorder-list';

export const ReorderProvider = ({ children }: { children: ReactNode }) => {
  const [reorderList, setReorderList] = useState<ProductVariant[]>([]);
  const { showNotification } = useNotification();

  // Load the list from localStorage on initial render
  useEffect(() => {
    try {
      const storedList = localStorage.getItem(REORDER_LIST_STORAGE_KEY);
      if (storedList) {
        setReorderList(JSON.parse(storedList));
      }
    } catch (error) {
      console.error("Failed to load reorder list from storage:", error);
    }
  }, []);

  // Save the list to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(REORDER_LIST_STORAGE_KEY, JSON.stringify(reorderList));
    } catch (error) {
      console.error("Failed to save reorder list to storage:", error);
    }
  }, [reorderList]);

  const isInList = (itemId: string) => {
    return reorderList.some(item => item.id === itemId);
  };

  const addItem = (item: ProductVariant) => {
    if (isInList(item.id)) {
      showNotification('Item is already in the reorder list.', 'info');
      return;
    }
    setReorderList(prevList => [...prevList, item]);
    showNotification(`${item.sku || 'Item'} added to reorder list.`, 'success');
  };

  const removeItem = (itemId: string) => {
    setReorderList(prevList => prevList.filter(item => item.id !== itemId));
    showNotification('Item removed from reorder list.', 'success');
  };

  const clearList = () => {
    setReorderList([]);
    showNotification('Reorder list cleared.', 'success');
  };

  const value = { reorderList, addItem, removeItem, clearList, isInList };

  return (
    <ReorderContext.Provider value={value}>
      {children}
    </ReorderContext.Provider>
  );
};

export const useReorder = () => {
  const context = useContext(ReorderContext);
  if (context === undefined) {
    throw new Error('useReorder must be used within a ReorderProvider');
  }
  return context;
};