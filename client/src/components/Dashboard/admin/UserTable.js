import React from 'react';

const UserTable = ({ users = [] }) => {
  if (!users || users.length === 0) {
    return (
      <div className="bg-white shadow rounded p-4 mt-4">
        <h2 className="text-lg font-semibold mb-3">User Overview</h2>
        <p className="text-gray-500">No users available</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded p-4 mt-4">
      <h2 className="text-lg font-semibold mb-3">User Overview (showing {users.slice(0, 10).length})</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Role</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Reg Number</th>
            </tr>
          </thead>
          <tbody>
            {users.slice(0, 10).map((user) => (
              <tr key={user._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{user.name || user.username}</td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    user.role === 'Student' ? 'bg-blue-100 text-blue-700' :
                    user.role === 'Lecturer' ? 'bg-green-100 text-green-700' :
                    'bg-purple-100 text-purple-700'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-2">{user.email || '-'}</td>
                <td className="px-4 py-2">{user.regNumber || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;
