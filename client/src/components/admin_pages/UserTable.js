import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaSpinner } from 'react-icons/fa';
import EditUserModal from './EditUserModal';

const UserTable = ({ tab, search, refreshTrigger }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const role = tab.slice(0, -1); // "Students" → "Student"
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/users?role=${role}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        }
      });

      if (response.status === 401) {
        setError('Session expired. Please login again.');
        localStorage.removeItem('token');
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
        return;
      }

      if (!response.ok) throw new Error('Failed to fetch users');

      const data = await response.json();
      setUsers(Array.isArray(data.users) ? data.users : []);
      setError('');
    } catch (err) {
      setError(err.message);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, refreshTrigger]);

  const filtered = users
    .filter((u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.regNumber?.toLowerCase().includes(search.toLowerCase())
    )
    .slice(0, 10);

  const getRoleColor = (role) => {
    switch (role) {
      case 'Student':
        return 'bg-blue-100 text-blue-800';
      case 'Lecturer':
        return 'bg-green-100 text-green-800';
      case 'Admin':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Not authenticated. Please login again.');
        window.location.href = '/login';
        return;
      }

      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
      }

      if (!response.ok) throw new Error('Failed to delete user');

      setUsers(users.filter((u) => u._id !== userId));
    } catch (err) {
      alert('Error deleting user: ' + err.message);
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const handleUserUpdated = () => {
    fetchUsers(); // Refresh the list
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded shadow text-center">
        <FaSpinner className="inline animate-spin text-blue-600 mr-2" />
        Loading users...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded shadow border border-red-200">
        <p className="text-red-600">Error: {error}</p>
        <button
          onClick={fetchUsers}
          className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded shadow overflow-x-auto">
      {filtered.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No {tab.toLowerCase()} found{search ? ' matching "' + search + '"' : ''}
        </p>
      ) : (
        <>
          <table className="w-full text-sm text-left">
            <thead className="border-b text-gray-700 bg-gray-50">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Reg Number</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user._id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium">{user.name}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">{user.regNumber}</td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleColor(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">{user.phone || '-'}</td>
                  <td className="px-4 py-3 flex gap-3 text-gray-500">
                    <button
                      className="hover:text-blue-600 transition"
                      title="Edit"
                      onClick={() => handleEdit(user)}
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="hover:text-red-600 transition"
                      title="Delete"
                      onClick={() => handleDelete(user._id)}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-gray-500 mt-3">
            Showing {filtered.length} of {users.length} {tab.toLowerCase()}
          </p>
        </>
      )}

      <EditUserModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onUserUpdated={handleUserUpdated}
        user={selectedUser}
      />
    </div>
  );
};

export default UserTable;
