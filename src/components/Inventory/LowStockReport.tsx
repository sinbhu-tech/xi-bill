import React from 'react';
import { useInventory } from '../../hooks/inventory/useInventory';
import { useClientData } from '../../hooks/common/useClientData';
import { useReorder } from '../../context/ReorderContext';
import { ProductVariant } from '../../types/common';
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';
import { ListPlus } from 'lucide-react';

const LowStockReport: React.FC = () => {
  const { clientId } = useClientData();
  const { products, loading, error } = useInventory({ clientId });
  const { addItem, isInList } = useReorder();

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600 p-4">Error loading low stock items: {error}</div>;

  const lowStockVariants = products.flatMap(p => p.variants.filter(v => v.stock <= v.low_stock_threshold));

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Low Stock Report</h1>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-purple-300">
            <tr>
              <th className="p-3 text-left uppercase">Product</th>
              <th className="p-3 text-left uppercase">SKU</th>
              <th className="p-3 text-left uppercase">Size / Color</th>
              <th className="p-3 text-left uppercase">Stock / Threshold</th>
              <th className="p-3 text-right uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {lowStockVariants.map(variant => {
              const product = products.find(p => p.id === variant.product_id);
              return (
                <tr key={variant.id}>
                  <td className="p-3 font-medium">{product?.name || 'N/A'}</td>
                  <td className="p-3">{variant.sku}</td>
                  <td className="p-3">{variant.size} / {variant.color}</td>
                  <td className="p-3">
                    <span className="font-bold text-red-600">{variant.stock}</span> / {variant.low_stock_threshold}
                  </td>
                  <td className="p-3 text-right">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => addItem(variant)}
                      disabled={isInList(variant.id)}
                      icon={<ListPlus className="h-4 w-4"/>}
                    >
                      Add to List
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {lowStockVariants.length === 0 && (
          <p className="text-center text-gray-500 py-8">No items are currently low on stock. Well done!</p>
        )}
      </div>
    </div>
  );
};

export default LowStockReport;