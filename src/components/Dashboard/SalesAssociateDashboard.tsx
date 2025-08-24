import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Link } from 'react-router-dom';

const SalesAssociateDashboard = ({ stats }: { stats: any }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader><CardTitle>Your Sales Today</CardTitle></CardHeader>
          <CardContent>
            {/* This requires a per-employee SQL function */}
            <p className="text-2xl font-bold text-gray-400">Coming Soon</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>New Customers (Today)</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.newCustomersToday ?? 0}</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader><CardTitle>Active Offers</CardTitle></CardHeader>
          <CardContent>
            {/* This requires a new metric in the SQL function */}
            <p className="text-2xl font-bold text-gray-400">Coming Soon</p>
          </CardContent>
        </Card>
      </div>
      <Card className="text-center">
        <CardHeader><CardTitle>Ready to make a sale?</CardTitle></CardHeader>
        <CardContent>
          <Button asChild size="lg">
            <Link to="/pos">Go to Point of Sale</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesAssociateDashboard;