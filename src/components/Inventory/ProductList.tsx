import React, { useState } from 'react';
import { Package as PackageIcon, Edit, Trash2, ChevronDown, ChevronUp, ListPlus, ArrowDown, ArrowUp, ArrowUpDown, AlertTriangle, Printer } from 'lucide-react';
import { ProductWithVariants, ProductSortConfig } from '../../hooks/inventory/useInventory';
import { Product, ProductVariant } from '../../types/common';
import Button from '../ui/Button';
import { useReorder } from '../../context/ReorderContext';
import { usePermissions } from '../../hooks/auth/usePermissions';
import ProductInfoPopover from './ProductInfoPopover';
import BarcodePrintModal from './BarcodePrintModal';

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
    if (!sortConfig || sortConfig.key !== columnKey) return <ArrowUpDown className="h-4 w-4 ml-2 inline text-gray-400" />;
    if (sortConfig.direction === 'ascending') return <ArrowUp className="h-4 w-4 ml-2 inline" />;
    return <ArrowDown className="h-4 w-4 ml-2 inline" />;
  };

  const TableHeader = () => (
    <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3 table-header-gradient text-white rounded-t-lg">
        <div className="md:col-span-3"><button onClick={() => requestSort('name')} className="flex items-center w-full uppercase font-bold text-xs">Product<SortIcon columnKey="name" /></button></div>
        <div className="md:col-span-2"><button onClick={() => requestSort('price')} className="flex items-center w-full uppercase font-bold text-xs">Retail Price<SortIcon columnKey="price" /></button></div>
        {hasPermission('product:view_wholesale_price') && <div className="md:col-span-2"><button onClick={() => requestSort('wholesale_price' as keyof Product)} className="flex items-center w-full uppercase font-bold text-xs">Wholesale<SortIcon columnKey={'wholesale_price' as keyof Product} /></button></div>}
        <div className="md:col-span-1"><button onClick={() => requestSort('rack')} className="flex items-center w-full uppercase font-bold text-xs">Rack<SortIcon columnKey="rack" /></button></div>
        <div className="md:col-span-1 uppercase font-bold text-xs">Variants</div>
        <div className="md:col-span-1 text-center uppercase font-bold text-xs">Low Stock</div>
        <div className="md:col-span-1 text-right uppercase font-bold text-xs">Actions</div>
    </div>
  );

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
      <div className="bg-white rounded-lg shadow-md">
        <TableHeader />
        <div className="divide-y divide-gray-200">
          {products.map((product) => {
            const hasLowStockVariants = product.variants.some(v => v.is_active && v.stock <= v.low_stock_threshold);
            const filteredVariants = product.variants.filter(variant => {
              if (filterStatus === 'all') return true;
              return variant.is_active === (filterStatus === 'active');
            });
            const isExpanded = expandedProducts.has(product.id);

            return (
              <div key={product.id} className="md:grid md:grid-cols-12 md:gap-4 items-center px-6 py-4 hover:bg-gray-50">
                {/* --- Mobile View: Card Layout --- */}
                <div className="md:hidden space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-gray-900">{product.name}</span>
                      <div className="text-sm text-gray-500">{(product as any).categories?.name || 'N/A'}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      {hasPermission('product:edit') && <Button variant="ghost" size="icon" title="View & Edit Product" onClick={() => onEditProduct(product.id)}><Edit className="h-4 w-4" /></Button>}
                      {hasPermission('product:delete') && <Button variant="ghost" size="icon" title="Deactivate all variants" onClick={() => onDeactivateProduct(product.id, product.name)}><Trash2 className="h-4 w-4 text-red-600" /></Button>}
                    </div>
                  </div>
                  <div className="text-sm grid grid-cols-2 gap-2 border-t pt-2">
                    <div className="responsive-cell" data-label="Retail:">₹{product.price.toLocaleString('en-IN')}</div>
                    {hasPermission('product:view_wholesale_price') && <div className="responsive-cell" data-label="Wholesale:">₹{product.wholesale_price?.toLocaleString('en-IN') || 'N/A'}</div>}
                    <div className="responsive-cell" data-label="Rack:">{product.rack || 'N/A'}</div>
                    <div className="flex items-center gap-1">
                      {hasLowStockVariants && <AlertTriangle className="h-5 w-5 text-yellow-500" title="Low stock variants" />}
                      <button onClick={() => toggleExpand(product.id)} className="font-medium text-purple-600" disabled={filteredVariants.length === 0}>{filteredVariants.length} Variants {isExpanded ? <ChevronUp className="inline h-4 w-4"/> : <ChevronDown className="inline h-4 w-4"/>}</button>
                    </div>
                  </div>
                </div>

                {/* --- Desktop View: Table Row Layout --- */}
                <div className="hidden md:col-span-3 md:flex items-center">
                    <span className="font-medium text-gray-900">{product.name}</span>
                    <ProductInfoPopover product={product} />
                </div>
                <div className="hidden md:col-span-2 md:block responsive-cell" data-label="Retail Price:">₹{product.price.toLocaleString('en-IN')}</div>
                {hasPermission('product:view_wholesale_price') && <div className="hidden md:col-span-2 md:block responsive-cell" data-label="Wholesale:">₹{product.wholesale_price?.toLocaleString('en-IN') || 'N/A'}</div>}
                <div className="hidden md:col-span-1 md:block responsive-cell" data-label="Rack:">{product.rack || 'N/A'}</div>
                <div className="hidden md:col-span-1 md:block"><button onClick={() => toggleExpand(product.id)} className="font-medium text-purple-600" disabled={filteredVariants.length === 0}>{filteredVariants.length} {isExpanded ? <ChevronUp className="inline h-4 w-4"/> : <ChevronDown className="inline h-4 w-4"/>}</button></div>
                <div className="hidden md:col-span-1 md:flex justify-center">{hasLowStockVariants && <AlertTriangle className="h-5 w-5 text-yellow-500" />}</div>
                <div className="hidden md:col-span-1 md:flex justify-end gap-1">
                    {hasPermission('product:edit') && <Button variant="ghost" size="icon" title="View & Edit Product" onClick={() => onEditProduct(product.id)}><Edit className="h-4 w-4" /></Button>}
                    {hasPermission('product:delete') && <Button variant="ghost" size="icon" title="Deactivate all variants" onClick={() => onDeactivateProduct(product.id, product.name)}><Trash2 className="h-4 w-4 text-red-600" /></Button>}
                </div>

                {/* --- Expanded Variants Section (visible on all screen sizes when expanded) --- */}
                {isExpanded && filteredVariants.length > 0 && (
                  <div className="col-span-full mt-4">
                    <div className="bg-gray-50 p-2 md:p-4 rounded-md border-l-4 border-purple-200">
                        <div className="hidden md:grid grid-cols-8 gap-4 text-xs font-bold uppercase text-gray-600 px-2 py-1">
                            <div className="col-span-2">Size / Color</div><div>SKU</div><div>Barcode</div><div>Stock</div><div>Threshold</div><div>Status</div><div className="text-right">Actions</div>
                        </div>
                        <div className="space-y-2 md:space-y-0 md:divide-y">
                        {filteredVariants.map(variant => {
                            const term = searchTerm.toLowerCase();
                            const isHighlighted = term && (variant.sku?.toLowerCase().includes(term) || variant.barcode?.toLowerCase().includes(term));
                            return (
                            <div key={variant.id} className={`p-2 rounded md:grid grid-cols-8 gap-4 items-center text-sm ${isHighlighted ? 'bg-yellow-100 ring-1 ring-yellow-400' : ''} ${!variant.is_active ? 'text-gray-400' : ''}`}>
                                <div className="md:col-span-2 responsive-cell font-medium" data-label="Variant:">{variant.size} / {variant.color}</div>
                                <div className="responsive-cell" data-label="SKU:">{variant.sku || 'N/A'}</div>
                                <div className="responsive-cell" data-label="Barcode:">{variant.barcode || 'N/A'}</div>
                                <div className={`font-medium responsive-cell ${variant.is_active && variant.stock <= variant.low_stock_threshold ? 'text-red-600' : ''}`} data-label="Stock:">{variant.stock}</div>
                                <div className="responsive-cell" data-label="Threshold:">{variant.low_stock_threshold}</div>
                                <div className="responsive-cell" data-label="Status:"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${variant.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{variant.is_active ? 'Active' : 'Inactive'}</span></div>
                                <div className="flex justify-end items-center gap-1">
                                    {variant.barcode && hasPermission('inventory:create') && <Button variant="ghost" size="icon" onClick={() => { setVariantToPrint(variant); setProductForPrint(product); }} title="Print Barcode"><Printer className="h-4 w-4 text-gray-600" /></Button>}
                                    {hasPermission('variant:edit') && <Button variant="ghost" size="icon" onClick={() => addItem(variant)} disabled={isInList(variant.id)} title="Add to Reorder List"><ListPlus className="h-4 w-4 text-purple-600" /></Button>}
                                </div>
                            </div>
                            );
                        })}
                        </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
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