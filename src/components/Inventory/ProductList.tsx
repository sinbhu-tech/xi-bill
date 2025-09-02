import React, { useState } from 'react';
// NEW: Added Printer icon
import { Package as PackageIcon, Edit, Trash2, ChevronDown, ChevronUp, ListPlus, ArrowDown, ArrowUp, ArrowUpDown, AlertTriangle, Printer } from 'lucide-react';
import { ProductWithVariants, ProductSortConfig } from '../../hooks/inventory/useInventory';
import { Product, ProductVariant } from '../../types/common'; // NEW: Imported ProductVariant
import Button from '../ui/Button';
import { useReorder } from '../../context/ReorderContext';
import { usePermissions } from '../../hooks/auth/usePermissions';
import ProductInfoPopover from './ProductInfoPopover';
import BarcodePrintModal from './BarcodePrintModal'; // NEW: Import the print modal

interface ProductListProps {
  products: ProductWithVariants[];
  onEditProduct: (productId: string) => void;
  onDeactivateProduct: (productId: string, productName: string) => void;
  sortConfig: ProductSortConfig;
  requestSort: (key: keyof Product) => void;
  filterStatus: 'all' | 'active' | 'inactive';
  searchTerm: string;
}

const formatDateTime = (isoString: string | null) => {
  if (!isoString) return 'N/A';
  try {
    const date = new Date(isoString);
    return date.toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return 'Invalid Date';
  }
};

const ProductList: React.FC<ProductListProps> = ({ products, onEditProduct, onDeactivateProduct, sortConfig, requestSort, filterStatus, searchTerm }) => {
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());
  // NEW: State management for the print modal
  const [variantToPrint, setVariantToPrint] = useState<ProductVariant | null>(null);
  const [productForPrint, setProductForPrint] = useState<ProductWithVariants | null>(null);

  const { addItem, isInList } = useReorder();
  const { hasPermission } = usePermissions();

  const toggleExpand = (productId: string) => {
    setExpandedProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) newSet.delete(productId);
      else newSet.add(productId);
      return newSet;
    });
  };

  const SortIcon = ({ columnKey }: { columnKey: keyof Product }) => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="h-4 w-4 ml-2 inline text-gray-400" />;
    }
    if (sortConfig.direction === 'ascending') {
      return <ArrowUp className="h-4 w-4 ml-2 inline" />;
    }
    return <ArrowDown className="h-4 w-4 ml-2 inline" />;
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow-md">
        <PackageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
        <p className="text-gray-600">Try changing your filter or adding a new product.</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs uppercase"><button onClick={() => requestSort('name')} className="font-medium text-gray-500 flex items-center">Product<SortIcon columnKey="name" /></button></th>
              <th className="px-6 py-3 text-left text-xs uppercase"><button onClick={() => requestSort('price')} className="font-medium text-gray-500 flex items-center">Retail Price<SortIcon columnKey="price" /></button></th>
              {hasPermission('product:view_wholesale_price') && (
                <th className="px-6 py-3 text-left text-xs uppercase">
                  <button onClick={() => requestSort('wholesale_price' as keyof Product)} className="font-medium text-gray-500 flex items-center">
                    Wholesale Price<SortIcon columnKey={'wholesale_price' as keyof Product} />
                  </button>
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs uppercase"><button onClick={() => requestSort('rack')} className="font-medium text-gray-500 flex items-center">Rack<SortIcon columnKey="rack" /></button></th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Variants</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Low Stock</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.map((product) => {
              const hasLowStockVariants = product.variants.some(
                v => v.is_active && v.stock <= v.low_stock_threshold
              );

              const filteredVariants = product.variants.filter(variant => {
                if (filterStatus === 'all') return true;
                return variant.is_active === (filterStatus === 'active');
              });

              return (
                <React.Fragment key={product.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="font-medium text-gray-900">{product.name}</span>
                        <ProductInfoPopover product={product} />
                      </div>
                      <div className="text-sm text-gray-500">{(product as any).categories?.name || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{product.price.toLocaleString('en-IN')}</td>
                    {hasPermission('product:view_wholesale_price') && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {product.wholesale_price ? `₹${product.wholesale_price.toLocaleString('en-IN')}` : 'N/A'}
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.rack || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button onClick={() => toggleExpand(product.id)} className="inline-flex items-center text-purple-600 hover:text-purple-800" disabled={filteredVariants.length === 0}>
                        {filteredVariants.length} Variants {expandedProducts.has(product.id) ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {hasLowStockVariants && (
                        <AlertTriangle className="h-5 w-5 text-yellow-500 inline-block" title="This product has low stock variants" />
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {hasPermission('product:edit') && (
                        <Button variant="ghost" size="icon" title="View & Edit Product" onClick={() => onEditProduct(product.id)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                      {hasPermission('product:delete') && (
                        <Button variant="ghost" size="icon" title="Deactivate all variants for this product" onClick={() => onDeactivateProduct(product.id, product.name)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      )}
                    </td>
                  </tr>
                  {expandedProducts.has(product.id) && filteredVariants.length > 0 && (
                    <tr>
                      <td colSpan={6 + (hasPermission('product:view_wholesale_price') ? 1 : 0)} className="p-0">
                        <div className="bg-gray-50 p-4 border-l-4 border-purple-200">
                          <table className="min-w-full text-sm">
                            <thead className="bg-gray-200 text-xs uppercase">
                              <tr>
                                <th className="p-2 text-left">Size / Color</th>
                                <th className="p-2 text-left">SKU</th>
                                <th className="p-2 text-left">Bar Code</th>
                                <th className="p-2 text-left">Stock</th>
                                <th className="p-2 text-left">Threshold</th>
                                <th className="p-2 text-left">Status</th>
                                <th className="p-2 text-left">Last Updated</th>
                                <th className="p-2 text-right">Actions</th> {/* MODIFIED: Renamed from Add to List */}
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {filteredVariants.map(variant => {
                                const term = searchTerm.toLowerCase();
                                const isHighlighted = term && (
                                  variant.sku?.toLowerCase().includes(term) ||
                                  variant.barcode?.toLowerCase().includes(term)
                                );

                                return (
                                  <tr 
                                    key={variant.id} 
                                    className={`${isHighlighted ? 'bg-yellow-100 ring-1 ring-yellow-400' : ''} ${!variant.is_active ? 'bg-gray-100 text-gray-400' : ''}`}
                                  >
                                    <td className="p-2">{variant.size} / {variant.color}</td>
                                    <td className="p-2">{variant.sku || 'N/A'}</td>
                                    <td className="p-2">{variant.barcode || 'N/A'}</td>
                                    <td className={`p-2 font-medium ${variant.is_active && variant.stock <= variant.low_stock_threshold ? 'text-red-600' : ''}`}>
                                      {variant.stock}
                                    </td>
                                    <td className="p-2">{variant.low_stock_threshold}</td>
                                    <td className="p-2"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${variant.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{variant.is_active ? 'Active' : 'Inactive'}</span></td>
                                    <td className="p-2 text-gray-500">{formatDateTime(variant.updated_at)}</td>
                                    {/* MODIFIED: Added Print Button */}
                                    <td className="p-2 text-right">
                                      {variant.barcode && hasPermission('inventory:create') && (
                                        <Button variant="ghost" size="icon" onClick={() => { setVariantToPrint(variant); setProductForPrint(product); }} title="Print Barcode">
                                          <Printer className="h-4 w-4 text-gray-600" />
                                        </Button>
                                      )}
                                      {hasPermission('variant:edit') && (
                                        <Button variant="ghost" size="icon" onClick={() => addItem(variant)} disabled={isInList(variant.id)} title="Add to Reorder List">
                                          <ListPlus className="h-4 w-4 text-purple-600" />
                                        </Button>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {/* NEW: Render the print modal */}
      {variantToPrint && productForPrint && (
        <BarcodePrintModal
          isOpen={!!variantToPrint}
          onClose={() => setVariantToPrint(null)}
          product={productForPrint}
          variant={variantToPrint}
        />
      )}
    </>
  );
};

export default ProductList;