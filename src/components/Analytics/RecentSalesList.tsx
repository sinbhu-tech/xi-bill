import React from 'react';
import { SaleItemWithDetails } from '../../hooks/analytics/useAnalytics';
import { ShoppingCart } from 'lucide-react';

interface RecentSalesListProps {
  sales: SaleItemWithDetails[];
}

const RecentSalesList: React.FC<RecentSalesListProps> = ({ sales }) => {
  if (sales.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <ShoppingCart className="h-12 w-12 mx-auto mb-4" />
        <p>No recent sales data available.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Variant</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sales.slice(0, 10).map((item) => ( // Show last 10 sales
            <tr key={item.id}>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">
                {new Date(item.sales.sale_date).toLocaleDateString()}
              </td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">
                {item.product_variants.products.name}
              </td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">
                {item.product_variants.size} / {item.product_variants.color}
              </td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">{item.quantity}</td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-gray-800">
                ₹{item.price_at_sale.toLocaleString('en-IN')}
              </td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                ₹{item.total_price.toLocaleString('en-IN')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentSalesList;