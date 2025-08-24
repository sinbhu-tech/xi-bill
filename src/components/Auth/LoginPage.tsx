import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate, useLocation } from 'react-router-dom';
import { useClient } from '../../context/ClientContext';
import { useUser } from '../../context/UserContext';
import { useNotification } from '../../context/NotificationContext';
import Input from '../ui/Input';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';

const LoginPage: React.FC = () => {
  // FIX: State is now for 'username' instead of 'email'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { client, isLoading: isClientLoading } = useClient();
  const { user } = useUser();
  const { showNotification } = useNotification();

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (user) {
      if (user.app_metadata.role === 'super_admin') {
        navigate('/master-admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    }
  }, [user, navigate, from]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // FIX: Check for the client's subdomain before attempting to log in.
      if (!client?.subdomain) {
        throw new Error("Client could not be identified from the URL. Please check the address.");
      }

      // FIX: Construct the full email from the username and subdomain.
      const emailToLogin = `${username}@${client.subdomain}.local`;

      const { error } = await supabase.auth.signInWithPassword({
        email: emailToLogin,
        password: password
      });
      
      if (error) {
        throw new Error("Invalid username or password.");
      }
    } catch (err: any) {
      showNotification(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (isClientLoading) {
    return <div className="h-screen w-screen flex items-center justify-center"><LoadingSpinner /></div>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="p-8 bg-white rounded-lg shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold text-center">{client?.business_name || 'Welcome'}</h2>
        <p className="text-center text-gray-500 mt-2">Please sign in to continue</p>
        <form onSubmit={handleLogin} className="space-y-4 mt-6">
          
          {/* FIX: This is the new UI for the username input with the subdomain suffix */}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label>
            <div className="mt-1 flex items-center border border-gray-300 rounded-md shadow-sm focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-purple-500">
              <Input 
                id="username" 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                required 
                className="border-none focus:ring-0 w-full"
                placeholder="e.g. jsmith"
              />
              {client?.subdomain && (
                <span className="px-3 text-gray-500 bg-gray-50 self-stretch flex items-center rounded-r-md border-l">
                  @{client.subdomain}.local
                </span>
              )}
            </div>
          </div>

          <Input id="password" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button type="submit" disabled={loading} className="w-full">{loading ? 'Logging in...' : 'Sign In'}</Button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;