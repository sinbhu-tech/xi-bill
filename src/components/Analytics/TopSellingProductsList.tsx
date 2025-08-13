import React from 'react';
import { TopSellingProduct } from '../../hooks/analytics/useAnalytics';
import { TrendingUp } from 'lucide-react';

interface TopSellingProductsListProps {
  products: TopSellingProduct[];
}

const TopSellingProductsList: React.FC<TopSellingProductsListProps> = ({ products }) => {
  if (products.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <TrendingUp className="h-12 w-12 mx-auto mb-4" />
        <p>No sales data to determine top selling products.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Variant</th>
            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Qty Sold</th>
            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {products.map((product, index) => (
            <tr key={index}> {/* Using index as key for simplicity, ideally a unique ID */}
              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                {product.product_name}
              </td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">
                {product.variant_size} / {product.variant_color}
              </td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-gray-800">
                {product.total_quantity_sold}
              </td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                ₹{product.total_revenue.toLocaleString('en-IN')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TopSellingProductsList;