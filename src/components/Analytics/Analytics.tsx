// src/components/Analytics.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { useAnalyticsData } from '../../hooks/analytics/useAnalyticsData';
import { subDays, startOfDay, endOfDay, format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import Button from '../ui/Button';
import Input from '../ui/Input'; // Assuming your Input component supports 'label' prop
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
  const [customStart, setCustomStart] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [customEnd, setCustomEnd] = useState(format(new Date(), 'yyyy-MM-dd'));

  // THE PROBLEMATIC useEffect HOOK HAS BEEN REMOVED TO PREVENT THE INFINITE LOOP.
  // The parent Analytics component already sets the initial state correctly.

  const handleSelectChange = (value: string) => {
    setRange(value);
    if (value !== 'custom') {
      let startDate = startOfDay(new Date());
      let endDate = endOfDay(new Date());
      if (value === 'last7') startDate = subDays(startOfDay(new Date()), 6);
      else if (value === 'last30') startDate = subDays(startOfDay(new Date()), 29);
      onChange({ startDate, endDate });
    }
  };
  
  const handleApplyCustomRange = () => {
    const startDate = startOfDay(new Date(customStart));
    const endDate = endOfDay(new Date(customEnd));
    onChange({ startDate, endDate });
  };

  return (
    <div className="flex flex-wrap items-end gap-2"> {/* Changed to flex-wrap for better responsiveness */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Date Range:</span>
        <Select onValueChange={handleSelectChange} value={range}>
          {/* MODIFIED: Added explicit bg-white for dropdown */}
          <SelectTrigger className="w-[150px] bg-white"><SelectValue placeholder="Select a range" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="last7">Last 7 Days</SelectItem>
            <SelectItem value="last30">Last 30 Days</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {range === 'custom' && (
        // MODIFIED: Improved alignment and spacing for custom date inputs
        <div className="flex items-end gap-2">
          <Input id="start_date" label="Start" type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="w-[140px]" />
          <Input id="end_date" label="End" type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="w-[140px]" />
          <Button onClick={handleApplyCustomRange} size="sm" className="h-9 px-4 py-2">Apply</Button> {/* Added height and padding */}
        </div>
      )}
    </div>
  );
};

export default function Analytics() {
  const [selectedType, setSelectedType] = useState<'all' | 'regular' | 'reseller'>('all');
  
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: subDays(startOfDay(new Date()), 6),
    endDate: endOfDay(new Date()),
  });
  
  const handleSetDateRange = useCallback((newRange: DateRange) => {
    setDateRange(newRange);
  }, []);

  const { data, loading, error, refetch } = useAnalyticsData(dateRange);

  const salesData = selectedType === 'all' ? data?.allSales : selectedType === 'regular' ? data?.regularSales : data?.resellerSales;
  // topSellingData might not be directly used, but keeping it for context
  const topSellingData = selectedType === 'reseller' ? data?.topSellingProductsReseller : data?.topSellingProductsRegular;

  if (loading) return <div className="p-6 text-center">Loading analytics data...</div>;
  if (error) return ( <div className="p-6 text-center text-red-500"><p>{error}</p><Button onClick={() => refetch()} className="mt-4">Retry</Button></div> );
  if (!data) return <p className="p-6 text-center text-gray-500">No data available for the selected period.</p>;
  
  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8"> {/* Added bottom margin */}
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex flex-col lg:flex-row items-center gap-4"> {/* Adjusted for better alignment */}
          <DateRangePicker onChange={handleSetDateRange} defaultRange="last7" />
          <div className="flex items-center gap-2"> {/* Used gap for spacing */}
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Customer Type:</span>
            {/* MODIFIED: Added explicit bg-white for dropdown */}
            <Select onValueChange={(value: 'all' | 'regular' | 'reseller') => setSelectedType(value)} value={selectedType}>
              <SelectTrigger className="w-[150px] bg-white"><SelectValue placeholder="All Customers" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Customers</SelectItem>
                <SelectItem value="regular">Regular</SelectItem>
                <SelectItem value="reseller">Resellers</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => refetch()} icon={<RefreshCw size={16} />} className="min-w-[100px]">Refresh</Button> {/* Added min-width */}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardHeader><CardTitle>Total Revenue</CardTitle></CardHeader><CardContent><p className="text-2xl font-semibold">₹{salesData?.totalRevenue?.toLocaleString('en-IN', {minimumFractionDigits: 2}) ?? '0.00'}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Gross Margin</CardTitle></CardHeader><CardContent><p className="text-2xl font-semibold">₹{salesData?.grossMargin?.toLocaleString('en-IN', {minimumFractionDigits: 2}) ?? '0.00'}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Total Orders</CardTitle></CardHeader><CardContent><p className="text-2xl font-semibold">{salesData?.totalOrders ?? 0}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Average Order Value</CardTitle></CardHeader><CardContent><p className="text-2xl font-semibold">₹{salesData?.averageOrderValue?.toLocaleString('en-IN', {minimumFractionDigits: 2}) ?? '0.00'}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card><CardHeader><CardTitle>Revenue Trend</CardTitle></CardHeader><CardContent><ResponsiveContainer width="100%" height={300}><LineChart data={data.dailySales}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="regular" stroke="#8884d8" name="Regular" /><Line type="monotone" dataKey="reseller" stroke="#82ca9d" name="Reseller" /><Line type="monotone" dataKey="uncategorized" stroke="#ffc658" name="Uncategorized" /></LineChart></ResponsiveContainer></CardContent></Card>
        <Card><CardHeader><CardTitle>Top Selling Products</CardTitle></CardHeader><CardContent><ResponsiveContainer width="100%" height={300}><BarChart data={data.fastMovingProducts} layout="vertical"><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" /><YAxis dataKey="product_name" type="category" width={150} interval={0} /><Tooltip /><Legend /><Bar dataKey="unitsSold" fill="#8884d8" name="Units Sold" /></BarChart></ResponsiveContainer></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card><CardHeader><CardTitle>Top Spending Customers</CardTitle></CardHeader><CardContent><Table><TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Customer</TableHead><TableHead>Total Spend</TableHead></TableRow></TableHeader><TableBody>{data.topSpendingCustomers.map((c: any, i: number) => (<TableRow key={`cust-${c.id}-${i}`}><TableCell>{c.name}</TableCell><TableCell>₹{(c.totalSpend ?? 0).toLocaleString('en-IN')}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
        <Card><CardHeader><CardTitle>Top Spending Resellers</CardTitle></CardHeader><CardContent><Table><TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Reseller</TableHead><TableHead>Total Spend</TableHead></TableRow></TableHeader><TableBody>{data.topSpendingResellers.map((r: any, i: number) => (<TableRow key={`res-${r.id}-${i}`}><TableCell>{r.name}</TableCell><TableCell>₹{(r.totalSpend ?? 0).toLocaleString('en-IN')}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card><CardHeader><CardTitle>Fast Moving Products</CardTitle></CardHeader><CardContent><Table><TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Product</TableHead><TableHead>Units Sold</TableHead></TableRow></TableHeader><TableBody>{data.fastMovingProducts.map((p: any, i: number) => (<TableRow key={`fast-${p.product_id}-${i}`}><TableCell>{p.product_name}</TableCell><TableCell>{p.unitsSold}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
        <Card><CardHeader><CardTitle>Slow Moving Products</CardTitle></CardHeader><CardContent><Table><TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Product</TableHead><TableHead>Units Sold</TableHead></TableRow></TableHeader><TableBody>{data.slowMovingProducts.map((p: any, i: number) => (<TableRow key={`slow-${p.product_id}-${i}`}><TableCell>{p.product_name}</TableCell><TableCell>{p.unitsSold}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card><CardHeader><CardTitle>Fast Moving Sizes</CardTitle></CardHeader><CardContent><Table><TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Size</TableHead><TableHead>Units Sold</TableHead></TableRow></TableHeader><TableBody>{data.fastMovingSizes.map((s: any, i: number) => (<TableRow key={`fast-size-${s.size}-${i}`}><TableCell>{s.size}</TableCell><TableCell>{s.unitsSold}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
        <Card><CardHeader><CardTitle>Slow Moving Sizes</CardTitle></CardHeader><CardContent><Table><TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Size</TableHead><TableHead>Units Sold</TableHead></TableRow></TableHeader><TableBody>{data.slowMovingSizes.map((s: any, i: number) => (<TableRow key={`slow-size-${s.size}-${i}`}><TableCell>{s.size}</TableCell><TableCell>{s.unitsSold}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card><CardHeader><CardTitle>Fast Moving Colors</CardTitle></CardHeader><CardContent><Table><TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Color</TableHead><TableHead>Units Sold</TableHead></TableRow></TableHeader><TableBody>{data.fastMovingColors.map((c: any, i: number) => (<TableRow key={`fast-color-${c.color}-${i}`}><TableCell>{c.color}</TableCell><TableCell>{c.unitsSold}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
        <Card><CardHeader><CardTitle>Slow Moving Colors</CardTitle></CardHeader><CardContent><Table><TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Color</TableHead><TableHead>Units Sold</TableHead></TableRow></TableHeader><TableBody>{data.slowMovingColors.map((c: any, i: number) => (<TableRow key={`slow-color-${c.color}-${i}`}><TableCell>{c.color}</TableCell><TableCell>{c.unitsSold}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
      </div>
      
      <div className="grid grid-cols-1">
        <Card>
          <CardHeader><CardTitle>Most Returned Products</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader className="table-header-gradient text-white"><TableRow><TableHead>Product</TableHead><TableHead>Units Returned</TableHead></TableRow></TableHeader>
              <TableBody>{data.mostReturnedProducts.map((p: any, i: number) => (<TableRow key={`returned-${p.product_id}-${i}`}><TableCell>{p.product_name}</TableCell><TableCell>{p.returnedCount}</TableCell></TableRow>))}</TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}