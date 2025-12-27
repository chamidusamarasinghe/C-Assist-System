import React from 'react';
import { FaSignOutAlt } from 'react-icons/fa';

const sessions = [
  { device: 'MacBook Pro • Chrome', location: 'San Francisco, US', status: 'Current Session' },
  { device: 'iPhone 13 • Safari', location: 'San Francisco, US', status: '2 hours ago' },
];

const SessionList = () => (
  <div className="bg-white p-6 rounded shadow space-y-4">
    <h2 className="text-lg font-semibold text-gray-800">Active Sessions</h2>
    <ul className="space-y-2 text-sm text-gray-600">
      {sessions.map((s, i) => (
        <li key={i} className="flex justify-between items-center">
          <span>{s.device} ({s.location}) • {s.status}</span>
          {s.status !== 'Current Session' && (
            <button className="text-red-600 hover:underline text-sm flex items-center gap-1">
              <FaSignOutAlt /> Logout
            </button>
          )}
        </li>
      ))}
    </ul>
    <div className="border-t pt-4 mt-4">
      <h3 className="text-md font-medium text-red-600">Delete Account</h3>
      <p className="text-sm text-gray-600 mb-2">This action cannot be undone. All your data will be permanently deleted.</p>
      <button className="bg-red-600 text-white px-4 py-2 rounded text-sm">Delete Account</button>
    </div>
  </div>
);

export default SessionList;
