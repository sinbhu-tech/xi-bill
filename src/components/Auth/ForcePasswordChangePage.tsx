import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import Input from '../ui/Input';
import Button from '../ui/Button';

const ForcePasswordChangePage: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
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
        body: { newPassword },
      });
      if (error) throw error;
      setUpdateSuccess(true);
    } catch (err: any) {
      showNotification(`Error: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (updateSuccess) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="p-8 bg-white rounded-lg shadow-md w-full max-w-sm text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">✅ Success!</h2>
          <p className="text-gray-600 mb-6">
            Your password has been updated. For security, please close this window and log in again in a new tab.
          </p>
          {/* This is now a link that opens in a new tab, styled to look like your Button component */}
          <a
            href="/login"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block w-full px-4 py-2 text-base font-medium text-center text-white bg-purple-600 border border-transparent rounded-md shadow-sm hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            Open Login Page
          </a>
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