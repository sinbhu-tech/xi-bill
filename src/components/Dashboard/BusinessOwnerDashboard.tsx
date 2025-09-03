import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// This dashboard receives the full 'stats' object and displays its data
const BusinessOwnerDashboard = ({ stats }: { stats: any }) => {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader><CardTitle>Monthly Sales</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{(stats.monthlySales ?? 0).toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Gross Margin (Today)</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{(stats.grossMarginToday ?? 0).toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Avg. Order Value (Today)</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{(stats.averageOrderValueToday ?? 0).toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>New Customers (Today)</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.newCustomersToday ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Sales Trend Chart */}
      <Card>
        <CardHeader><CardTitle>Sales Trend (Last 30 Days)</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.salesTrend30Days}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
              <Legend />
              <Line type="monotone" dataKey="sales" stroke="#8884d8" name="Sales" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Lists for Top Products and Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Top Selling Products (Today)</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Product</TableHead><TableHead className="text-right">Units Sold</TableHead></TableRow></TableHeader>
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
        <Card>
          <CardHeader><CardTitle>Items Low on Stock ({stats.lowStockItemsCount ?? 0})</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Product</TableHead><TableHead className="text-right">Stock Left</TableHead></TableRow></TableHeader>
              <TableBody>
                 {stats.lowStockItemList?.length > 0 ? (
                  stats.lowStockItemList.map((p: any, i: number) => (
                    <TableRow key={i}><TableCell>{p.name} ({p.size}/{p.color})</TableCell><TableCell className="text-right">{p.stock}</TableCell></TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={2} className="text-center">No items are low on stock.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BusinessOwnerDashboard;