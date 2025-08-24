import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';

const StoreManagerDashboard = ({ stats }: { stats: any }) => {
  return (
    <div className="space-y-6">
      {/* KPI Cards section remains the same */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader><CardTitle>Sales Today</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">₹{(stats.todaySales ?? 0).toLocaleString('en-IN')}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Avg. Order Value (Today)</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">₹{(stats.averageOrderValueToday ?? 0).toLocaleString('en-IN')}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>New Customers (Today)</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{stats.newCustomersToday ?? 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Low Stock Items</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{stats.lowStockItemsCount ?? 0}</p></CardContent>
        </Card>
      </div>

      {/* Lists for Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Recent Sales</CardTitle></CardHeader>
          <CardContent>
            {/* FIX: The table now includes Bill Number and Mobile */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bill No.</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentSales?.length > 0 ? (
                  stats.recentSales.map((sale: any) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-mono">{sale.bill_number}</TableCell>
                      <TableCell>{sale.customer_name || 'Guest'}</TableCell>
                      <TableCell>{sale.customer_mobile || 'N/A'}</TableCell>
                      <TableCell className="text-right font-semibold">₹{sale.final_amount.toLocaleString('en-IN')}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={4} className="text-center">No recent sales found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top Selling Products (Today)</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Product</TableHead><TableHead className="text-right">Units Sold</TableHead></TableRow></TableHeader>
              <TableBody>
                {stats.topSellingProductsToday?.length > 0 ? (
                  stats.topSellingProductsToday.map((p: any, i: number) => (
                    <TableRow key={i}><TableCell>{p.name}</TableCell><TableCell className="text-right">{p.units_sold}</TableCell></TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={2} className="text-center">No sales yet today.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StoreManagerDashboard;