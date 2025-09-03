import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';

const InventoryManagerDashboard = ({ stats }: { stats: any }) => {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader><CardTitle>Items Low on Stock</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.lowStockItemsCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Pending Purchase Orders</CardTitle></CardHeader>
          <CardContent>
            {/* This requires a new metric in the SQL function */}
            <p className="text-2xl font-bold text-gray-400">Coming Soon</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total Inventory Value</CardTitle></CardHeader>
          <CardContent>
            {/* This requires a new metric in the SQL function */}
            <p className="text-2xl font-bold text-gray-400">Coming Soon</p>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Item List */}
      <Card>
        <CardHeader><CardTitle>Low Stock Items Details</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Product</TableHead><TableHead>Variant</TableHead><TableHead className="text-right">Stock Left</TableHead></TableRow></TableHeader>
            <TableBody>
               {stats.lowStockItemList?.length > 0 ? (
                stats.lowStockItemList.map((p: any, i: number) => (
                  <TableRow key={i}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{p.size} / {p.color}</TableCell>
                    <TableCell className="text-right font-bold text-red-600">{p.stock}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={3} className="text-center">No items are low on stock.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default InventoryManagerDashboard;