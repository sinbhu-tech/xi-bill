import React, { useState } from 'react';
import { Package as PackageIcon, Edit, Trash2, ChevronDown, ChevronUp, ListPlus } from 'lucide-react';
import { ProductWithVariants } from '../../hooks/inventory/useInventory';
import Button from '../ui/Button';
import { useReorder } from '../../context/ReorderContext';
import { usePermissions } from '../../hooks/auth/usePermissions';

interface ProductListProps {
  products: ProductWithVariants[];
  // --- FIX: The handler now expects a product ID (string) ---
  onEditProduct: (productId: string) => void;
  onDeactivateProduct: (productId: string, productName: string) => void;
}

const formatDateTime = (isoString: string | null) => {
  if (!isoString) return 'N/A';
  try {
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}-${month}-${year} ${hours}:${minutes}`;
  } catch (e) {
    return 'Invalid Date';
  }
};

const ProductList: React.FC<ProductListProps> = ({ products, onEditProduct, onDeactivateProduct }) => {
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());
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
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-purple-300">
          <tr>
            <th className="px-6 py-3 text-left text-s font-large text-black bold uppercase">Product</th>
            <th className="px-6 py-3 text-left text-s font-large text-black bold uppercase">Selling Price</th>
            <th className="px-6 py-3 text-left text-s font-large text-black bold uppercase">Rack</th>
            <th className="px-6 py-3 text-left text-s font-large text-black bold uppercase">Variants</th>
            <th className="px-6 py-3 text-right text-s font-large text-black bold uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {products.map((product) => (
            <React.Fragment key={product.id}>
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{product.name}</div>
                  <div className="text-sm text-gray-500">{(product as any).categories?.name || 'N/A'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{product.price.toLocaleString('en-IN')}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.rack || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button onClick={() => toggleExpand(product.id)} className="inline-flex items-center text-purple-600 hover:text-purple-800">
                    {product.variants.length} Variants {expandedProducts.has(product.id) ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {hasPermission('product:edit') && (
                    // --- FIX: Pass the product.id to the handler ---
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
              {expandedProducts.has(product.id) && product.variants.length > 0 && (
                <tr>
                  <td colSpan={5} className="p-0">
                    <div className="bg-gray-50 p-4 border-l-4 border-purple-200">
                      <table className="min-w-full text-sm">
                        <thead className="bg-gray-200 text-xs uppercase">
                          <tr>
                            <th className="p-2 text-left">Size / Color</th>
                            <th className="p-2 text-left">SKU</th>
                            <th className="p-2 text-left">Stock</th>
                            <th className="p-2 text-left">Status</th>
                            <th className="p-2 text-left">Last Updated</th>
                            <th className="p-2 text-right">Add to List</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {product.variants.map(variant => (
                            <tr key={variant.id} className={!variant.is_active ? 'bg-gray-100 text-gray-400' : ''}>
                              <td className="p-2">{variant.size} / {variant.color}</td>
                              <td className="p-2">{variant.sku || 'N/A'}</td>
                              <td className="p-2 font-medium">{variant.stock}</td>
                              <td className="p-2">
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${variant.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                  {variant.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="p-2 text-gray-500">{formatDateTime(variant.updated_at)}</td>
                              <td className="p-2 text-right">
                                {hasPermission('variant:edit') && (
                                  <Button variant="ghost" size="icon" onClick={() => addItem(variant)} disabled={isInList(variant.id)} title="Add to Reorder List">
                                    <ListPlus className="h-4 w-4 text-purple-600" />
                                  </Button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductList;
