// src/hooks/returns/useReturns.ts
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { useUser } from '../../context/UserContext';

interface ReturnItem {
  bill_item_id: string;
  quantity: number;
}

interface ProcessReturnArgs {
  billId: string;
  returnItems: ReturnItem[];
  returnType: 'REFUND' | 'STORE_CREDIT';
  totalRefundAmount: number;
}

export function useReturns() {
  const { user } = useUser();
  const { showNotification } = useNotification();
  const [isProcessing, setIsProcessing] = useState(false);

  const processReturn = async ({
    billId,
    returnItems,
    returnType,
    totalRefundAmount,
  }: ProcessReturnArgs) => {
    if (!user?.client_id) {
      showNotification('Client not identified.', 'error');
      return null;
    }
    if (returnItems.length === 0) {
      showNotification('No items selected for return.', 'error');
      return null;
    }

    setIsProcessing(true);
    try {
      const { data, error } = await supabase.rpc('process_return', {
        p_client_id: user.client_id,
        p_bill_id: billId,
        p_return_items: returnItems,
        p_return_type: returnType,
        p_total_refund_amount: totalRefundAmount,
      });

      if (error) throw error;

      showNotification('Return processed successfully!', 'success');
      return data;
    } catch (err: any) {
      console.error('Error processing return:', err);
      showNotification(`Error: ${err.message}`, 'error');
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  return { processReturn, isProcessing };
}
