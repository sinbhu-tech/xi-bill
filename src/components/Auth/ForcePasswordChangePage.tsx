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
  const [updateSuccess, setUpdateSuccess] = useState(false);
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
      const { error } = await supabase.functions.invoke('set-password-and-flag', {
        body: { newPassword }
      });
      
      if (error) throw error;
      
      setUpdateSuccess(true); 

    } catch (err: any) {
      showNotification(`Error: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // FIX: This function now uses a multi-step, aggressive client-side clearing strategy
  // to directly address the consequences of the global session invalidation.
  const handleLoginRedirect = async () => {
    // Step 1: Tell the Supabase client library to clear its current session from memory.
    // This is the official method for client-side logout without a server call.
    await supabase.auth.setSession({ access_token: '', refresh_token: '' });

    // Step 2 (Failsafe): Manually purge any Supabase auth tokens from the browser's localStorage.
    // This provides a second layer of cleaning to ensure no stale data persists.
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('sb-') && key.includes('-auth-token')) {
        localStorage.removeItem(key);
      }
    });

    // Step 3: Perform a hard browser redirect. This forces a full page reload,
    // clearing any in-memory React state and ensuring a fresh start from the login page.
    window.location.href = '/login';
  };

  if (updateSuccess) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="p-8 bg-white rounded-lg shadow-md w-full max-w-sm text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Success!</h2>
          <p className="text-gray-600 mb-6">Your password has been updated. Please log in again with your new credentials.</p>
          <Button onClick={handleLoginRedirect} className="w-full">
            Proceed to Login
          </Button>
        </div>
      </div>
    );
  }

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
