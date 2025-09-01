import React, { useState, useMemo } from 'react';
import { useInventory } from '../../hooks/inventory/useInventory';
import { useReorder } from '../../context/ReorderContext';
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';
import { ListPlus, PackageSearch, CheckCircle2, Clock, Barcode as BarcodeIcon } from 'lucide-react';

const LowStockReport: React.FC = () => {
  const { products, loading, error, markVariantAsOrdered } = useInventory();
  const { addItem, isInList } = useReorder();
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'ordered'>('all');

  const lowStockVariants = useMemo(() => {
    return products.flatMap(p =>
      p.variants.filter(v => v.is_active && v.stock <= v.low_stock_threshold)
    );
  }, [products]);

  const filteredItems = useMemo(() => {
    if (filterStatus === 'all') {
      return lowStockVariants;
    }
    return lowStockVariants.filter(variant => {
      const isOrdered = !!(variant as any).last_ordered_at;
      if (filterStatus === 'ordered') return isOrdered;
      if (filterStatus === 'pending') return !isOrdered;
      return false;
    });
  }, [lowStockVariants, filterStatus]);

  const formatDate = (isoString: string | null) => {
    if (!isoString) return '';
    return new Date(isoString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return <div className="p-6 flex justify-center"><LoadingSpinner /></div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">Error loading low stock items: {error}</div>;
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Low Stock Report</h1>
          <p className="text-gray-600">Monitor and manage items that need reordering.</p>
        </div>
        <div className="flex items-center space-x-2 bg-white p-1.5 rounded-lg shadow-sm border">
          <Button variant={filterStatus === 'all' ? 'primary' : 'outline'} onClick={() => setFilterStatus('all')} size="sm">All ({lowStockVariants.length})</Button>
          <Button variant={filterStatus === 'pending' ? 'primary' : 'outline'} onClick={() => setFilterStatus('pending')} size="sm">Pending ({lowStockVariants.filter(v => !(v as any).last_ordered_at).length})</Button>
          <Button variant={filterStatus === 'ordered' ? 'primary' : 'outline'} onClick={() => setFilterStatus('ordered')} size="sm">Ordered ({lowStockVariants.filter(v => (v as any).last_ordered_at).length})</Button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredItems.length > 0 ? (
          filteredItems.map(variant => {
            const product = products.find(p => p.id === variant.product_id);
            const isOrdered = !!(variant as any).last_ordered_at;
            return (
              <div key={variant.id} className="bg-white rounded-lg shadow-md border border-gray-200 hover:border-purple-400 transition-all duration-300 p-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  
                  {/* Product Info */}
                  <div className="md:col-span-4">
                    <p className="font-bold text-lg text-gray-800">{product?.name || 'N/A'}</p>
                    <p className="text-sm text-gray-600">{variant.size} / {variant.color}</p>
                  </div>

                  {/* Identifiers */}
                  <div className="md:col-span-3 space-y-1 text-sm">
                     <div className="flex items-center text-gray-700">
                        <p className="font-mono bg-gray-100 px-2 py-0.5 rounded">{variant.sku || 'N/A'}</p>
                     </div>
                     <div className="flex items-center text-gray-500">
                        <BarcodeIcon className="h-4 w-4 mr-2" />
                        <p>{variant.barcode || 'N/A'}</p>
                     </div>
                  </div>

                  {/* Stock Level */}
                  <div className="md:col-span-2 text-center">
                    <p className="text-sm text-gray-500">Stock</p>
                    <p className="text-2xl font-bold text-red-600">{variant.stock}
                      <span className="text-lg text-gray-400 font-medium"> / {variant.low_stock_threshold}</span>
                    </p>
                  </div>
                  
                  {/* Order Status */}
                  <div className="md:col-span-3 flex flex-col items-end space-y-2">
                    {isOrdered ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                        <CheckCircle2 className="h-4 w-4 mr-1.5" />
                        Ordered on {formatDate((variant as any).last_ordered_at)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-yellow-100 text-yellow-800">
                        <Clock className="h-4 w-4 mr-1.5" />
                        Pending Order
                      </span>
                    )}

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      {!isOrdered && (
                        <Button size="sm" variant="secondary" onClick={() => markVariantAsOrdered(variant.id)}>
                          Mark Ordered
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => addItem(variant)} disabled={isInList(variant.id)} icon={<ListPlus className="h-4 w-4" />}>
                        Add to List
                      </Button>
                    </div>
                  </div>

                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center text-gray-500 py-20 bg-white rounded-lg shadow-sm border">
            <PackageSearch className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <p className="text-xl font-semibold">All Clear!</p>
            <p className="text-gray-600">There are no items matching your filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LowStockReport;