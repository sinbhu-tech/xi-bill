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
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  // --- FIX: The login logic is now much simpler ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!client?.subdomain) {
        throw new Error("Could not identify the client's subdomain. Please check the URL.");
      }

      // 1. Construct the full email address from the username input and client subdomain.
      const emailToLogin = `${username}@${client.subdomain}.local`;

      // 2. Attempt to sign in with the constructed email.
      const { error } = await supabase.auth.signInWithPassword({
        email: emailToLogin,
        password: password
      });
      
      if (error) {
        // Provide a generic error to avoid telling attackers if a username is valid.
        throw new Error("Invalid username or password.");
      }
      
      // On success, the useEffect hook above will handle the redirect.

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
        <h2 className="text-2xl font-bold text-center">{client?.business_name || 'ApparelBiz ERP'} Login</h2>
        <form onSubmit={handleLogin} className="space-y-4 mt-6">
          
          {/* --- FIX: Updated UI for username input --- */}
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
                <span className="px-3 text-gray-500 bg-gray-50 rounded-r-md">@{client.subdomain}.local</span>
              )}
            </div>
          </div>

          <Input id="password" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button type="submit" disabled={loading} className="w-full">{loading ? 'Logging in...' : 'Login'}</Button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;