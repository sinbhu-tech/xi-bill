// This is the full code for ProductDetail.tsx - only the `product.name` prop on VariantFormModal is new
import React, { useState, useEffect, useMemo } from 'react';
import { ProductWithVariants } from '../../hooks/inventory/useInventory';
import { ProductVariant } from '../../types/common';
import Button from '../ui/Button';
import { ArrowLeft, Edit, Plus, Trash2, RefreshCw, ArrowDown, ArrowUp, ArrowUpDown, Tag, Box, IndianRupee, ClipboardList, Printer } from 'lucide-react'; // NEW: Added Printer Icon
import { useInventory } from '../../hooks/inventory/useInventory';
import { useCategories } from '../../hooks/categories/useCategories';
import { usePermissions } from '../../hooks/auth/usePermissions';
import { useNotification } from '../../context/NotificationContext';
import VariantFormModal from './VariantFormModal';
import BarcodePrintModal from './BarcodePrintModal'; // NEW: Import the print modal
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import LoadingSpinner from '../ui/LoadingSpinner';
import ProductInfoPopover from './ProductInfoPopover';

interface ProductDetailProps {
  productId: string;
  onBack: () => void;
}

type SortConfig = {
  key: keyof ProductVariant;
  direction: 'ascending' | 'descending';
} | null;

const formatDateTime = (isoString: string | null) => {
  if (!isoString) return 'N/A';
  try {
    const date = new Date(isoString);
    return date.toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return 'Invalid Date';
  }
};

const ProductDetail: React.FC<ProductDetailProps> = ({ productId, onBack }) => {
  const { hasPermission } = usePermissions();
  const [isEditing, setIsEditing] = useState(false);
  const { showNotification } = useNotification();
  
  const { 
    products, loading, updateProduct, addVariant, 
    updateVariant, deactivateVariant, reactivateVariant 
  } = useInventory();

  const product = products.find(p => p.id === productId);

  const [editedProduct, setEditedProduct] = useState(product);
  const [showVariantModal, setShowVariantModal] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [variantToPrint, setVariantToPrint] = useState<ProductVariant | null>(null); // NEW: State for the print modal
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);

  const { categories } = useCategories();
  
  useEffect(() => { 
    setEditedProduct(product); 
  }, [product]);


  const sortedVariants = useMemo(() => {
    if (!product?.variants) return [];
    let sortableItems = [...product.variants];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [product?.variants, sortConfig]);

  const requestSort = (key: keyof ProductVariant) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const SortIcon = ({ columnKey }: { columnKey: keyof ProductVariant }) => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="h-4 w-4 ml-2 inline text-gray-400" />;
    }
    if (sortConfig.direction === 'ascending') {
      return <ArrowUp className="h-4 w-4 ml-2 inline" />;
    }
    return <ArrowDown className="h-4 w-4 ml-2 inline" />;
  };

  if (loading) {
    return <div className="p-6 flex justify-center"><LoadingSpinner /></div>;
  }

  if (!product || !editedProduct) {
    return <div className="p-6 text-center">Product not found. <Button onClick={onBack}>Go Back</Button></div>;
  }

  const handleProductFieldChange = (field: string, value: any) => {
    setEditedProduct(prev => prev ? ({ ...prev, [field]: value as any }) : null);
  };

  const handleProductUpdateSave = async () => {
    if (!editedProduct) return;
    await updateProduct(editedProduct.id, {
      name: editedProduct.name,
      description: editedProduct.description,
      category_id: editedProduct.category_id,
      price: Number(editedProduct.price),
      cost_price: Number((editedProduct as any).cost_price),
      wholesale_price: Number((editedProduct as any).wholesale_price),
      rack: (editedProduct as any).rack,
      is_active: editedProduct.is_active,
    });
    setIsEditing(false);
  };

  const handleVariantSubmit = async (formData: any) => {
    try {
      if (editingVariant) {
        await updateVariant(editingVariant.id, formData);
      } else {
        await addVariant(product.id, formData);
      }
      setShowVariantModal(false);
      setEditingVariant(null);
    } catch (error: any) {
      if (error.code === '23505') {
        if (error.message.includes('product_variants_sku_key')) {
          showNotification('Error: A variant with this SKU already exists.', 'error');
        } else if (error.message.includes('product_variants_barcode_key')) {
          showNotification('Error: A variant with this barcode already exists.', 'error');
        } else if (error.message.includes('unique_product_variant')) {
          showNotification('Error: A variant with this size and color already exists for this product.', 'error');
        } else {
          showNotification('Error: This item already exists.', 'error');
        }
      } else {
        showNotification('An unexpected error occurred. Please try again.', 'error');
      }
      console.error("Failed to submit variant:", error);
    }
  };

  const handleDeactivateVariant = async (variantId: string) => {
    if (window.confirm('Are you sure you want to deactivate this variant? It will be hidden from sale.')) {
      await deactivateVariant(variantId);
    }
  };
  
  const handleReactivateVariant = async (variantId: string) => {
    await reactivateVariant(variantId);
  };
  
  const renderDisplayView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
        <div className="flex items-start space-x-3">
          <Tag className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />
          <div>
            <strong className="block text-gray-500">Name</strong>
            <span className="text-gray-800">{product.name}</span>
          </div>
        </div>
        <div className="flex items-start space-x-3">
          <Box className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />
          <div>
            <strong className="block text-gray-500">Category</strong>
            <span className="text-gray-800">{(product as any).categories?.name || 'N/A'}</span>
          </div>
        </div>
        <div className="flex items-start space-x-3">
          <IndianRupee className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />
          <div>
            <strong className="block text-gray-500">Retail Price</strong>
            <span className="text-gray-800 font-semibold">{`₹${Number(product.price).toFixed(2)}`}</span>
          </div>
        </div>
        {hasPermission('product:view_cost_price') && (
          <div className="flex items-start space-x-3">
            <IndianRupee className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />
            <div>
              <strong className="block text-gray-500">Cost Price</strong>
              <span className="text-gray-800">{(product as any).cost_price ? `₹${Number((product as any).cost_price).toFixed(2)}` : 'N/A'}</span>
            </div>
          </div>
        )}
        {hasPermission('product:view_wholesale_price') && (
          <div className="flex items-start space-x-3">
            <IndianRupee className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />
            <div>
              <strong className="block text-gray-500">Wholesale Price</strong>
              <span className="text-gray-800">{(product as any).wholesale_price ? `₹${Number((product as any).wholesale_price).toFixed(2)}` : 'N/A'}</span>
            </div>
          </div>
        )}
        <div className="flex items-start space-x-3">
          <ClipboardList className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />
          <div>
            <strong className="block text-gray-500">Rack Location</strong>
            <span className="text-gray-800">{(product as any).rack || 'N/A'}</span>
          </div>
        </div>
        <div className="md:col-span-2 flex items-start space-x-3">
          <ClipboardList className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />
          <div>
            <strong className="block text-gray-500">Description</strong>
            <p className="text-gray-800">{product.description || 'N/A'}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEditingView = () => (
    <div className="space-y-4">
      <Input id="product-name" label="Product Name" value={editedProduct.name} onChange={e => handleProductFieldChange('name', e.target.value)} />
      <Textarea id="product-description" label="Description" value={editedProduct.description || ''} onChange={e => handleProductFieldChange('description', e.target.value)} />
      <div>
        <label htmlFor="product-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <select id="product-category" value={editedProduct.category_id || ''} onChange={e => handleProductFieldChange('category_id', e.target.value)} className="w-full p-2 border rounded-md">
          <option value="">Select a category</option>
          {categories.map(cat => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input id="product-price" label="Retail Price" type="number" value={editedProduct.price} onChange={e => handleProductFieldChange('price', e.target.value)} />
        {hasPermission('product:view_cost_price') && (
          <Input id="product-cost-price" label="Cost Price" type="number" value={(editedProduct as any).cost_price || ''} onChange={e => handleProductFieldChange('cost_price', e.target.value)} />
        )}
        {hasPermission('product:view_wholesale_price') && (
          <Input id="product-wholesale-price" label="Wholesale Price" type="number" value={(editedProduct as any).wholesale_price || ''} onChange={e => handleProductFieldChange('wholesale_price', e.target.value)} />
        )}
      </div>
      <Input id="product-rack" label="Rack Location" value={(editedProduct as any).rack || ''} onChange={e => handleProductFieldChange('rack', e.target.value)} />
      <div className="flex items-center space-x-2">
        <input id="product-is-active" type="checkbox" checked={editedProduct.is_active} onChange={e => handleProductFieldChange('is_active', e.target.checked)} className="h-4 w-4 rounded" />
        <label htmlFor="product-is-active" className="text-sm font-medium">Product is Active</label>
      </div>
      <div className="flex justify-end"><Button onClick={handleProductUpdateSave}>Save Changes</Button></div>
    </div>
  );

   return (
    <div className="p-6 space-y-6">
      <Button variant="outline" onClick={onBack} icon={<ArrowLeft className="h-4 w-4" />}>Back to Inventory</Button>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center"><h2 className="text-xl font-bold text-gray-800">{product.name}</h2><ProductInfoPopover product={product} /></div>
          {hasPermission('product:edit') && (<Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)} icon={<Edit className="h-4 w-4" />}>{isEditing ? 'Cancel' : 'Edit Details'}</Button>)}
        </div>
        {isEditing && hasPermission('product:edit') ? renderEditingView() : renderDisplayView()}
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Product Variants</h2>
          {hasPermission('variant:create') && (<Button onClick={() => { setEditingVariant(null); setShowVariantModal(true); }} icon={<Plus className="h-4 w-4" />}>Add Variant</Button>)}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left"><button onClick={() => requestSort('size')} className="font-medium text-gray-500 uppercase flex items-center">Size / Color<SortIcon columnKey="size" /></button></th>
                <th className="px-4 py-2 text-left"><button onClick={() => requestSort('sku')} className="font-medium text-gray-500 uppercase flex items-center">SKU<SortIcon columnKey="sku" /></button></th>
                <th className="px-4 py-2 text-left"><button onClick={() => requestSort('barcode')} className="font-medium text-gray-500 uppercase flex items-center">Barcode<SortIcon columnKey="barcode" /></button></th>
                <th className="px-4 py-2 text-left"><button onClick={() => requestSort('stock')} className="font-medium text-gray-500 uppercase flex items-center">Stock<SortIcon columnKey="stock" /></button></th>
                <th className="px-4 py-2 text-left"><button onClick={() => requestSort('low_stock_threshold')} className="font-medium text-gray-500 uppercase flex items-center">Threshold<SortIcon columnKey="low_stock_threshold" /></button></th>
                <th className="px-4 py-2 text-left"><button onClick={() => requestSort('is_active')} className="font-medium text-gray-500 uppercase flex items-center">Status<SortIcon columnKey="is_active" /></button></th>
                <th className="px-4 py-2 text-left"><button onClick={() => requestSort('updated_at')} className="font-medium text-gray-500 uppercase flex items-center">Last Updated<SortIcon columnKey="updated_at" /></button></th>
                <th className="px-4 py-2 text-right font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedVariants.map(variant => (
                <tr key={variant.id} className={!variant.is_active ? 'bg-gray-50 text-gray-500' : ''}>
                  <td className="px-4 py-2">{variant.size} / {variant.color}</td>
                  <td className="px-4 py-2">{variant.sku || 'N/A'}</td>
                  <td className="px-4 py-2">{variant.barcode || 'N/A'}</td>
                  <td className={`px-4 py-2 font-medium ${variant.is_active && variant.stock <= variant.low_stock_threshold ? 'text-red-600' : ''}`}>{variant.stock}</td>
                  <td className="px-4 py-2">{variant.low_stock_threshold}</td>
                  <td className="px-4 py-2"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${variant.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{variant.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td className="px-4 py-2">{formatDateTime(variant.updated_at)}</td>
                  <td className="px-4 py-2 text-right">
                    {variant.is_active ? (
                      <>
                        {hasPermission('variant:edit') && (
                          <Button variant="ghost" size="icon" title="Edit Variant" onClick={() => { setEditingVariant(variant); setShowVariantModal(true); }}><Edit className="h-4 w-4" /></Button>
                        )}
                        {/* NEW: Add Print Barcode button */}
                        {variant.barcode && hasPermission('inventory:read') && (
                           <Button variant="ghost" size="icon" title="Print Barcode" onClick={() => setVariantToPrint(variant)}><Printer className="h-4 w-4" /></Button>
                        )}
                        {hasPermission('product:delete') && (
                          <Button variant="ghost" size="icon" title="Deactivate Variant" onClick={() => handleDeactivateVariant(variant.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                        )}
                      </>
                    ) : (
                      <>
                        {hasPermission('product:delete') && (
                           <Button variant="ghost" size="icon" title="Reactivate Variant" onClick={() => handleReactivateVariant(variant.id)}><RefreshCw className="h-4 w-4 text-green-600" /></Button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showVariantModal && (
        <VariantFormModal 
          isOpen={showVariantModal}
          onClose={() => setShowVariantModal(false)}
          initialData={editingVariant}
          onSubmit={handleVariantSubmit}
          productName={product.name}
        />
      )}
      
      {/* NEW: Render the print modal */}
      {variantToPrint && product && (
        <BarcodePrintModal
          isOpen={!!variantToPrint}
          onClose={() => setVariantToPrint(null)}
          product={product}
          variant={variantToPrint}
        />
      )}
    </div>
  );
};

export default ProductDetail;