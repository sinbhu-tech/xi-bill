import React, { useState, useMemo } from 'react';
import { useInventory } from '../../hooks/inventory/useInventory';
import { useReorder } from '../../context/ReorderContext';
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';
import Input from '../ui/Input'; // NEW: Import Input
import { ListPlus, PackageSearch, CheckCircle2, Clock, Barcode as BarcodeIcon, Search } from 'lucide-react'; // NEW: Import Search

const LowStockReport: React.FC = () => {
  const { products, loading, error, markVariantAsOrdered } = useInventory();
  const { addItem, isInList } = useReorder();
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'ordered'>('all');
  const [searchTerm, setSearchTerm] = useState(''); // NEW: State for search term

  const lowStockVariants = useMemo(() => {
    return products.flatMap(p =>
      p.variants.filter(v => v.is_active && v.stock <= v.low_stock_threshold)
    );
  }, [products]);

  // NEW: Memoized hook for search filtering
  const searchedItems = useMemo(() => {
    if (!searchTerm) {
      return lowStockVariants;
    }
    const term = searchTerm.toLowerCase();
    return lowStockVariants.filter(variant => {
      const product = products.find(p => p.id === variant.product_id);
      return (
        product?.name.toLowerCase().includes(term) ||
        variant.sku?.toLowerCase().includes(term) ||
        variant.barcode?.toLowerCase().includes(term)
      );
    });
  }, [lowStockVariants, searchTerm, products]);

  // MODIFIED: This now filters the result of the search
  const filteredItems = useMemo(() => {
    if (filterStatus === 'all') {
      return searchedItems;
    }
    return searchedItems.filter(variant => {
      const isOrdered = !!(variant as any).last_ordered_at;
      if (filterStatus === 'ordered') return isOrdered;
      if (filterStatus === 'pending') return !isOrdered;
      return false;
    });
  }, [searchedItems, filterStatus]);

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
          <Button variant={filterStatus === 'all' ? 'primary' : 'outline'} onClick={() => setFilterStatus('all')} size="sm">All ({searchedItems.length})</Button>
          <Button variant={filterStatus === 'pending' ? 'primary' : 'outline'} onClick={() => setFilterStatus('pending')} size="sm">Pending ({searchedItems.filter(v => !(v as any).last_ordered_at).length})</Button>
          <Button variant={filterStatus === 'ordered' ? 'primary' : 'outline'} onClick={() => setFilterStatus('ordered')} size="sm">Ordered ({searchedItems.filter(v => (v as any).last_ordered_at).length})</Button>
        </div>
      </div>
      
      {/* NEW: Search bar */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <Input
          id="low-stock-search"
          placeholder="Search by Product Name, SKU, or Barcode..."
          icon={<Search size={16} className="text-gray-400" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="space-y-4">
        {filteredItems.length > 0 ? (
          filteredItems.map(variant => {
            const product = products.find(p => p.id === variant.product_id);
            const isOrdered = !!(variant as any).last_ordered_at;
            return (
              <div key={variant.id} className="bg-white rounded-lg shadow-md border border-gray-200 hover:border-purple-400 transition-all duration-300 p-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-4">
                    <p className="font-bold text-lg text-gray-800">{product?.name || 'N/A'}</p>
                    <p className="text-sm text-gray-600">{variant.size} / {variant.color}</p>
                  </div>
                  <div className="md:col-span-3 space-y-1 text-sm">
                     <div className="flex items-center text-gray-700">
                        <p className="font-mono bg-gray-100 px-2 py-0.5 rounded">{variant.sku || 'N/A'}</p>
                     </div>
                     <div className="flex items-center text-gray-500">
                        <BarcodeIcon className="h-4 w-4 mr-2" />
                        <p>{variant.barcode || 'N/A'}</p>
                     </div>
                  </div>
                  <div className="md:col-span-2 text-center">
                    <p className="text-sm text-gray-500">Stock</p>
                    <p className="text-2xl font-bold text-red-600">{variant.stock}
                      <span className="text-lg text-gray-400 font-medium"> / {variant.low_stock_threshold}</span>
                    </p>
                  </div>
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
            <p className="text-xl font-semibold">No Items Found</p>
            <p className="text-gray-600">Try adjusting your search or filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LowStockReport;