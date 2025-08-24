import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { useNotification } from '../../context/NotificationContext';
import Input from '../ui/Input';
import Button from '../ui/Button';

const MasterAdminLoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { user } = useUser();
  const { showNotification } = useNotification();

  // If a super admin is already logged in, redirect to the dashboard
  useEffect(() => {
    if (user?.app_metadata?.role === 'super_admin') {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
      });
      
      if (error) throw new Error("Invalid email or password.");

      // After successful sign-in, check if the user is a super admin
      if (data.user?.app_metadata?.role !== 'super_admin') {
        // If not, sign them out immediately and show an error
        await supabase.auth.signOut();
        throw new Error("Access Denied: This login is for Master Admins only.");
      }
      
      // On success, the useEffect hook will handle the redirect.
    } catch (err: any) {
      showNotification(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-800 text-white">
      <div className="p-8 bg-gray-900 rounded-lg shadow-xl w-full max-w-sm border border-gray-700">
        <h2 className="text-2xl font-bold text-center">Master Admin Login</h2>
        <p className="text-center text-gray-400 mt-2">SaaS Management Panel</p>
        <form onSubmit={handleLogin} className="space-y-6 mt-8">
          <Input 
            id="email" 
            label="Email"
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            placeholder="superadmin@example.com"
            // Basic styling for dark mode
            className="bg-gray-800 border-gray-600 text-white focus:ring-purple-500"
          />
          <Input 
            id="password" 
            label="Password" 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            className="bg-gray-800 border-gray-600 text-white focus:ring-purple-500"
          />
          <Button type="submit" disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700">
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default MasterAdminLoginPage;