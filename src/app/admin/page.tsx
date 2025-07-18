'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import AddUserForm from '@/components/admin/AddUserForm';
import UserTable from '@/components/admin/UserTable';

interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
  _count: {
    files: number;
  };
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (user.role !== 'admin') {
        router.push('/dashboard');
      } else {
        fetchUsers();
      }
    }
  }, [user, authLoading, router]);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      setUsers(data.users);
    } catch {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleUserAdded = async () => {
    setShowAddUser(false);
    await fetchUsers();
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete user');
      await fetchUsers();
    } catch {
      setError('Failed to delete user');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-black">[Your App Name] - Admin</h1>
            <div className="flex gap-2">
              <button
                onClick={() => router.push('/welcome')}
                className="px-4 py-2 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
              >
                Welcome
              </button>
              <button
                onClick={logout}
                className="px-4 py-2 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      <div className="max-w-6xl mx-auto px-6 py-8">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-black">User Management</h2>
          <button
            onClick={() => setShowAddUser(true)}
            className="py-2 px-4 bg-black text-white rounded hover:bg-gray-800 font-medium transition-all"
          >
            + Add User
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-800 rounded">
            {error}
          </div>
        )}

        {showAddUser && (
          <AddUserForm
            onUserAdded={handleUserAdded}
            onCancel={() => setShowAddUser(false)}
          />
        )}

        <UserTable
          users={users}
          currentUserId={user.id}
          onDeleteUser={handleDeleteUser}
        />
      </div>
    </div>
  );
}