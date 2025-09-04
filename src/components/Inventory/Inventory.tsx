import React, { useState, useMemo } from 'react';
import { Download, Plus, Package as PackageIcon, RefreshCw, Upload } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import Input from '../ui/Input';
import { useInventory, ProductFormData, ProductWithVariants, ProductSortConfig } from '../../hooks/inventory/useInventory';
import ProductList from './ProductList';
import ProductFormModal from './ProductFormModal';
import ProductDetail from './ProductDetail';
import BulkUpdateModal from './BulkUpdateModal';
import BulkImportModal from './BulkImportModal';
import { exportToCsv } from '../../utils/exportToCsv';
import Papa from 'papaparse';
import { usePermissions } from '../../hooks/auth/usePermissions';
import { Product } from '../../types/common';

const Inventory: React.FC = () => {
  const { showNotification } = useNotification();
  const { hasPermission } = usePermissions();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('active');
  const [sortConfig, setSortConfig] = useState<ProductSortConfig>({ key: 'created_at', direction: 'descending' });
  const [showProductFormModal, setShowProductFormModal] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [showBulkUpdateModal, setShowBulkUpdateModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);

  const {
    products,
    loading,
    error,
    addProduct,
    deactivateProductVariants,
    refetch,
  } = useInventory({ filterStatus, sortConfig });

  const filteredProducts = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return products;
    return products.filter(p => 
      p.name.toLowerCase().includes(term) ||
      p.variants.some(v => 
        v.sku?.toLowerCase().includes(term) ||
        v.barcode?.toLowerCase().includes(term)
      )
    );
  }, [products, searchTerm]);

  const requestSort = (key: keyof Product) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const handleBackFromDetail = () => {
    refetch();
    setSelectedProductId(null);
  };

  const handleDownloadTemplate = () => {
    const templateData = [ { sku: 'TSHIRT-M-RED', adjustment_quantity: 10, cost_price: 450.00, retail_price: 999.00, wholesale_price: 750.00, rack: 'Aisle 3, Shelf B', notes: 'Received new shipment' }, { sku: 'JEANS-L-BLUE', adjustment_quantity: -2, cost_price: '', retail_price: '', wholesale_price: '', rack: 'Aisle 1, Shelf C', notes: 'Damaged goods return' } ];
    const csv = Papa.unparse(templateData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) { URL.revokeObjectURL(link.href); }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'inventory_update_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleExport = () => {
    if (products.length === 0) {
      showNotification('There is no data to export.', 'info');
      return;
    }
    const dataToExport = products.flatMap(p => 
      p.variants.map(v => ({
        ProductName: p.name, Category: (p as any).categories?.name || 'N/A', SKU: v.sku, Size: v.size, Color: v.color, Stock: v.stock, IsActive: v.is_active, RetailPrice: (p as any).price, CostPrice: (p as any).cost_price, WholesalePrice: (p as any).wholesale_price, Barcode: v.barcode, RackLocation: (p as any).rack,
      }))
    );
    exportToCsv({ filename: `inventory-export-${new Date().toISOString().split('T')[0]}`, data: dataToExport });
    showNotification('Export started successfully!', 'success');
  };

  const handleAddProductSubmit = async (formData: ProductFormData) => {
    try {
      const newProductId = await addProduct(formData);
      setShowProductFormModal(false);
      refetch().then(() => {
        setSelectedProductId(newProductId);
      });
    } catch (err) {
       console.error(err);
       showNotification('Failed to add product.', 'error');
    }
  };

  const handleDeactivateProduct = async (productId: string, productName: string) => {
    if (window.confirm(`Are you sure you want to deactivate all variants for "${productName}"? This will hide them from sale.`)) {
      try {
        await deactivateProductVariants(productId);
      } catch (err) {
        console.error(err);
        showNotification('Failed to deactivate variants.', 'error');
      }
    }
  };

  if (loading && !selectedProductId) {
    return <div className="p-4 md:p-6 flex justify-center"><LoadingSpinner /></div>;
  }
  if (error) {
    return <div className="p-4 md:p-6 text-center text-red-600"><p>Error: {error}</p></div>;
  }
  
  if (selectedProductId) {
    return <ProductDetail productId={selectedProductId} onBack={handleBackFromDetail} />;
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* MODIFIED: Added responsive flex classes */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Inventory Management</h1>
        {/* MODIFIED: Added flex-wrap for smaller screens */}
        <div className="flex items-center gap-2 flex-wrap">
           {/* <Button onClick={() => refetch()} variant="outline" size="icon" title="Refresh Data"><RefreshCw className="h-4 w-4" /></Button> */}
           <Button onClick={() => refetch()} icon={<RefreshCw size={16} />}>
                               Refresh</Button>
           <Button onClick={handleExport} variant="outline" size="sm" icon={<Download className="h-4 w-4"/>}>Export</Button>
           {hasPermission('inventory:bulk_update') && (<Button onClick={() => setShowBulkUpdateModal(true)} variant="secondary" size="sm">Bulk Update</Button>)}
           {hasPermission('inventory:bulk_import') && (<Button onClick={() => setShowBulkImportModal(true)} variant="secondary" size="sm" icon={<Upload className="h-4 w-4" />}>Import</Button>)}
           {hasPermission('product:create') && (<Button onClick={() => setShowProductFormModal(true)} size="sm" icon={<Plus className="h-4 w-4" />}>Add Product</Button>)}
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-grow">
            <PackageIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input id="product-search-inventory" type="text" placeholder="Search products, SKUs..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10"/>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
             <span className="text-sm font-medium text-gray-600">Show:</span>
             <div className="flex items-center gap-1">
                <Button variant={filterStatus === 'all' ? 'primary' : 'outline'} onClick={() => setFilterStatus('all')} size="sm">All</Button>
                <Button variant={filterStatus === 'active' ? 'primary' : 'outline'} onClick={() => setFilterStatus('active')} size="sm">Active</Button>
                <Button variant={filterStatus === 'inactive' ? 'primary' : 'outline'} onClick={() => setFilterStatus('inactive')} size="sm">Inactive</Button>
             </div>
          </div>
        </div>
      </div>
      <ProductList 
        products={filteredProducts}
        onEditProduct={setSelectedProductId} 
        onDeactivateProduct={handleDeactivateProduct}
        sortConfig={sortConfig}
        requestSort={requestSort}
        filterStatus={filterStatus}
        searchTerm={searchTerm}
      />
      {showProductFormModal && (<ProductFormModal isOpen={showProductFormModal} onClose={() => setShowProductFormModal(false)} initialData={null} onSubmit={handleAddProductSubmit} />)}
      {showBulkUpdateModal && (<BulkUpdateModal isOpen={showBulkUpdateModal} onClose={() => setShowBulkUpdateModal(false)} onDownloadTemplate={handleDownloadTemplate} />)}
      {showBulkImportModal && (<BulkImportModal isOpen={showBulkImportModal} onClose={() => setShowBulkImportModal(false)} />)}
    </div>
  );
};

export default Inventory;