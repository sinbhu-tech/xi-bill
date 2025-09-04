// src/components/Analytics.tsx
import React, { useState, useCallback } from 'react';
import { useAnalyticsData } from '../../hooks/analytics/useAnalyticsData';
import { subDays, startOfDay, endOfDay } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import Button from '../ui/Button';
import { RefreshCw } from 'lucide-react';

interface DateRange {
  startDate: Date;
  endDate: Date;
}

interface DateRangePickerProps {
  onChange: (range: DateRange) => void;
  defaultRange: string;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({ onChange, defaultRange }) => {
  const [range, setRange] = useState(defaultRange);

  const handleSelectChange = (value: string) => {
    setRange(value);
    let startDate = startOfDay(new Date());
    let endDate = endOfDay(new Date());
    if (value === 'last7') {
      startDate = subDays(startOfDay(new Date()), 7);
    } else if (value === 'last30') {
      startDate = subDays(startOfDay(new Date()), 30);
    }
    onChange({ startDate, endDate });
  };

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium">Date Range:</span>
      <Select onValuechange={handleSelectChange} value={range}>
        <SelectTrigger className="w-[180px]"><SelectValue placeholder="Select a range" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="last7">Last 7 Days</SelectItem>
          <SelectItem value="last30">Last 30 Days</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default function Analytics() {
  const [selectedType, setSelectedType] = useState<'all' | 'regular' | 'reseller'>('all');
  
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: subDays(startOfDay(new Date()), 7),
    endDate: endOfDay(new Date()),
  });
  
  const handleSetDateRange = useCallback((newRange: DateRange) => {
    setDateRange(newRange);
  }, []);

  const { data, loading, error, refetch } = useAnalyticsData(dateRange);

  const salesData = selectedType === 'all' ? data?.allSales : selectedType === 'regular' ? data?.regularSales : data?.resellerSales;
  const topSellingData = selectedType === 'reseller' ? data?.topSellingProductsReseller : data?.topSellingProductsRegular;

  if (loading) {
    return <div className="p-6 text-center">Loading analytics data...</div>;
  }
  if (error) {
    return (
      <div className="p-6 text-center text-red-500">
        <p>{error}</p>
        <Button onClick={refetch} className="mt-4">Retry</Button>
      </div>
    );
  }
  if (!data) {
    return <p className="p-6 text-center text-gray-500">No data available for the selected period.</p>;
  }
  
  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        <div className="flex items-center space-x-4">
          <DateRangePicker onChange={handleSetDateRange} defaultRange="last7" />
          <Select onValueChange={(value: 'all' | 'regular' | 'reseller') => setSelectedType(value)} value={selectedType}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="All Customers" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Customers</SelectItem>
              <SelectItem value="regular">Regular</SelectItem>
              <SelectItem value="reseller">Resellers</SelectItem>
            </SelectContent>
          </Select>
          {/* <Button onClick={refetch}>Refresh</Button> */}
          <Button onClick={() => refetch()} icon={<RefreshCw size={16} />}>
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader><CardTitle>Total Revenue</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold">₹{salesData?.totalRevenue?.toLocaleString('en-IN', {minimumFractionDigits: 2}) ?? '0.00'}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Gross Margin</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold">₹{salesData?.grossMargin?.toLocaleString('en-IN', {minimumFractionDigits: 2}) ?? '0.00'}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total Orders</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold">{salesData?.totalOrders ?? 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Average Order Value</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-semibold">₹{salesData?.averageOrderValue?.toLocaleString('en-IN', {minimumFractionDigits: 2}) ?? '0.00'}</p></CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader><CardTitle>Revenue Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.dailySales}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="regular" stroke="#8884d8" name="Regular" /><Line type="monotone" dataKey="reseller" stroke="#82ca9d" name="Reseller" /><Line type="monotone" dataKey="uncategorized" stroke="#ffc658" name="Uncategorized" /></LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top Selling Products ({selectedType === 'reseller' ? 'Reseller' : 'Regular'})</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topSellingData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" angle={-45} textAnchor="end" height={100} interval={0} /><YAxis /><Tooltip /><Legend /><Bar dataKey="unitsSold" fill="#8884d8" name="Units Sold" /></BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader><CardTitle>Top Spending Customers</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Customer</TableHead><TableHead>Total Spend</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.topSpendingCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>{customer.name}</TableCell>
                    {/* FIX: Use nullish coalescing operator (??) to provide a default value of 0 */}
                    <TableCell>₹{(customer.totalSpend ?? 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top Spending Resellers</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Reseller</TableHead><TableHead>Total Spend</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.topSpendingResellers.map((reseller) => (
                  <TableRow key={reseller.id}>
                    <TableCell>{reseller.name}</TableCell>
                     {/* FIX: Use nullish coalescing operator (??) to provide a default value of 0 */}
                    <TableCell>₹{(reseller.totalSpend ?? 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader><CardTitle>Fast Moving Products</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead>Units Sold</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.fastMovingProducts.map((product) => (
                  <TableRow key={product.id}><TableCell>{product.name}</TableCell><TableCell>{product.sku}</TableCell><TableCell>{product.unitsSold}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Slow Moving Products</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead>Units Sold</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.slowMovingProducts.map((product) => (
                  <TableRow key={product.id}><TableCell>{product.name}</TableCell><TableCell>{product.sku}</TableCell><TableCell>{product.unitsSold}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}