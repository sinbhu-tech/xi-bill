import React, { useState } from 'react';
import { useMasterClients } from '../../hooks/admin/useMasterClients';
import { Link } from 'react-router-dom'; // Import Link
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import { Plus } from 'lucide-react';
import CreateClientModal from './CreateClientModal';

const ClientDashboard: React.FC = () => {
  const { clients, loading, refetch } = useMasterClients();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <>
      <div className="bg-white p-6 rounded-lg shadow space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Client Management</h2>
          <div className="flex items-center gap-4">
              <Button onClick={() => refetch()}>Refresh</Button>
              <Button icon={<Plus size={16} />} onClick={() => setIsModalOpen(true)}>
                Create New Client
              </Button>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business Name</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>User Count</TableHead>
                <TableHead>Joined On</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500">
                    No clients found.
                  </TableCell>
                </TableRow>
              ) : (
                clients.map(client => (
                  <TableRow key={client.id}>
                    <TableCell className="font-medium">{client.business_name}</TableCell>
                    <TableCell>{client.subscription_plan}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          client.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {client.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>{client.user_count}</TableCell>
                    <TableCell>
                      {new Date(client.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {/* FIX: Replaced the <Button asChild> with a styled <Link> */}
                      <Link
                        to={`/clients/${client.id}`}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium h-9 px-3 border border-gray-200 bg-transparent shadow-sm hover:bg-gray-100"
                      >
                        View Details
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      
      <CreateClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          refetch();
        }}
      />
    </>
  );
};

export default ClientDashboard;