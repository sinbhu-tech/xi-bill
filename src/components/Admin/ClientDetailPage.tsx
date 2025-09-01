import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMasterClientDetails } from '../../hooks/admin/useMasterClientDetails';
import { useMasterEmployees } from '../../hooks/admin/useMasterEmployees';
import LoadingSpinner from '../ui/LoadingSpinner';
import { ArrowLeft, User, Settings, CreditCard, BarChart2, Plus } from 'lucide-react';
import Button from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import CreateEmployeeModal from './CreateEmployeeModal';
import DisplayPasswordModal from '../Employees/DisplayPasswordModal';
import RoleManager from './RoleManager';
import BarcodeSettings from './BarcodeSettings'; // Import the new component

type AdminClientTab = 'overview' | 'users' | 'settings' | 'billing';

const ClientDetailPage: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  
  const { client, stats, loading: clientLoading } = useMasterClientDetails(clientId);
  const { employees, loading: employeesLoading, createEmployee, enableLogin } = useMasterEmployees(clientId);
  
  const [activeTab, setActiveTab] = useState<AdminClientTab>('users');
  const [isCreateEmployeeModalOpen, setIsCreateEmployeeModalOpen] = useState(false);
  const [passwordInfo, setPasswordInfo] = useState<{username: string, tempPassword?: string} | null>(null);

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart2 },
    { id: 'users', name: 'Users & Roles', icon: User },
    { id: 'settings', name: 'Settings', icon: Settings },
    { id: 'billing', name: 'Subscription & Billing', icon: CreditCard },
  ];

  const handleEnableLogin = async (employee: any) => {
    if (window.confirm(`Are you sure you want to enable login for ${employee.name}?`)) {
      try {
        const result = await enableLogin(employee);
        if (result) {
          setPasswordInfo({ username: result.username, tempPassword: result.tempPassword });
        }
      } catch (error) {
        console.error("Failed to enable login:", error);
      }
    }
  };

  const loading = clientLoading || employeesLoading;

  if (loading) {
    return <div className="flex justify-center items-center p-8"><LoadingSpinner /></div>;
  }

  if (!client) {
    return (
      <div className="text-center p-8">
        <h2 className="text-xl text-red-500">Client not found.</h2>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/master-admin')}>
          <ArrowLeft size={16} className="mr-2" />Back to Client List
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/master-admin')}>
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{client.business_name}</h1>
            <p className="text-sm text-gray-500">Client ID: {client.id}</p>
          </div>
        </div>
        
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-6" aria-label="Tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminClientTab)}
                className={`flex items-center gap-2 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon size={16} />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div>
          {activeTab === 'overview' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader><CardTitle>Client Information</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><strong>Subdomain:</strong> {client.subdomain}</div>
                      <div><strong>Email:</strong> {client.email}</div>
                      <div><strong>Plan:</strong> {client.subscription_plan}</div>
                      <div><strong>Status:</strong> {client.is_active ? 'Active' : 'Inactive'}</div>
                      <div className="col-span-2"><strong>Joined:</strong> {new Date(client.created_at).toLocaleString()}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="space-y-6">
                <Card>
                  <CardHeader><CardTitle>Quick Stats</CardTitle></CardHeader>
                  <CardContent><p className="text-2xl font-bold">{stats?.total_users ?? 0}</p><p className="text-sm text-gray-500">Total Users</p></CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Employees</CardTitle>
                    <Button icon={<Plus size={16} />} onClick={() => setIsCreateEmployeeModalOpen(true)}>
                      Create New Employee
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Phone</TableHead><TableHead>Role</TableHead><TableHead>Login Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {employees.map((employee: any) => (
                        <TableRow key={employee.id}>
                          <TableCell>{employee.name}</TableCell>
                          <TableCell>{employee.phone}</TableCell>
                          <TableCell>{employee.roles?.name || 'N/A'}</TableCell>
                          <TableCell>
                            {employee.user_id ? (<span className="text-green-600 font-medium">Enabled</span>) : (<span className="text-gray-500">Not Enabled</span>)}
                          </TableCell>
                          <TableCell className="space-x-2">
                            {!employee.user_id && (<Button variant="outline" size="sm" onClick={() => handleEnableLogin(employee)}>Enable Login</Button>)}
                            <Button variant="outline" size="sm">Manage</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              <RoleManager />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <BarcodeSettings client={client} />
              {/* You can add other settings components here */}
            </div>
          )}

        </div>
      </div>
      
      <CreateEmployeeModal
        isOpen={isCreateEmployeeModalOpen}
        onClose={() => setIsCreateEmployeeModalOpen(false)}
        onSubmit={createEmployee}
      />
      
      {passwordInfo && (
        <DisplayPasswordModal
          isOpen={!!passwordInfo}
          onClose={() => setPasswordInfo(null)}
          username={passwordInfo.username}
          tempPassword={passwordInfo.tempPassword}
        />
      )}
    </>
  );
};

export default ClientDetailPage;