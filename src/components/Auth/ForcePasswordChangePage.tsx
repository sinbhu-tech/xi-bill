import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';
import Input from '../ui/Input';
import Button from '../ui/Button';

const ForcePasswordChangePage: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showNotification('Password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showNotification('Passwords do not match.', 'error');
      return;
    }

    setLoading(true);
    try {
      // --- FIX APPLIED HERE ---
      // We now call the secure Edge Function to perform the update.
      const { error } = await supabase.functions.invoke('set-password-and-flag', {
        body: { newPassword }
      });
      
      if (error) throw error;
      
      showNotification('Password updated! Please log in with your new password.', 'success');
      
      //await supabase.auth.signOut();
      navigate('/login');

    } catch (err: any) {
      showNotification(`Error: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="p-8 bg-white rounded-lg shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Create New Password</h2>
        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <p className="text-sm text-center text-gray-600">For your security, please create a new password to continue.</p>
          <Input id="new-password" label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <Input id="confirm-password" label="Confirm New Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
          <Button type="submit" disabled={loading} className="w-full">{loading ? 'Saving...' : 'Set Password and Continue'}</Button>
        </form>
      </div>
    </div>
  );
};

export default ForcePasswordChangePage;