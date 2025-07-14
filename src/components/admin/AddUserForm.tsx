'use client';

import { useState } from 'react';

interface User {
  email: string;
  name: string;
  role: string;
}

interface AddUserFormProps {
  onUserAdded: () => void;
  onCancel: () => void;
}

export default function AddUserForm({ onUserAdded, onCancel }: AddUserFormProps) {
  const [newUser, setNewUser] = useState<User>({ email: '', name: '', role: 'user' });
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setError('');

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create user');
      }

      setNewUser({ email: '', name: '', role: 'user' });
      onUserAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
    } finally {
      setAdding(false);
    }
  };

  const handleCancel = () => {
    setNewUser({ email: '', name: '', role: 'user' });
    setError('');
    onCancel();
  };

  return (
    <div className="mb-8 bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-bold text-black mb-6">Add New User</h2>
      
      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-800 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="user-email" className="block text-sm font-medium text-gray-700 mb-2">
            Email address
          </label>
          <input
            id="user-email"
            type="email"
            required
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            className="block w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
            placeholder="user@example.com"
          />
        </div>
        
        <div>
          <label htmlFor="user-name" className="block text-sm font-medium text-gray-700 mb-2">
            Full name (optional)
          </label>
          <input
            id="user-name"
            type="text"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            className="block w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
            placeholder="John Doe"
          />
        </div>
        
        <div>
          <label htmlFor="user-role" className="block text-sm font-medium text-gray-700 mb-2">
            Role
          </label>
          <select
            id="user-role"
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            className="block w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            type="submit"
            disabled={adding}
            className="w-full sm:w-auto py-2 px-4 bg-black text-white rounded hover:bg-gray-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {adding ? 'Adding user...' : 'Add User'}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="w-full sm:w-auto px-4 py-2 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}