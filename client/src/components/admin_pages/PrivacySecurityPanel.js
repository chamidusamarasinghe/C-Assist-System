import React, { useState } from 'react';
import { FaTrash } from 'react-icons/fa';

const PrivacySecurityPanel = () => {
  const [twoFactor, setTwoFactor] = useState(false);

  const sessions = [
    { device: 'MacBook Pro', location: 'San Francisco', status: 'Active now' },
    { device: 'iPhone 13', location: 'San Francisco', status: '2 hours ago' },
    { device: 'iPad Pro', location: 'San Francisco', status: 'Yesterday' },
  ];

  return (
    <div className="bg-white p-6 rounded shadow space-y-6">
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Privacy & Security</h2>
        <label className="flex justify-between items-center text-sm">
          Two-Factor Authentication
          <input type="checkbox" checked={twoFactor} onChange={() => setTwoFactor(!twoFactor)} />
        </label>
      </div>

      <div>
        <h3 className="text-md font-medium mb-2">Active Sessions</h3>
        <ul className="text-sm text-gray-700 space-y-2">
          {sessions.map((s, i) => (
            <li key={i}>
              💻 {s.device} — {s.location} • {s.status}
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t pt-4">
        <h3 className="text-md font-medium mb-2 text-red-600">Delete Account</h3>
        <p className="text-sm text-gray-600 mb-2">
          Once you delete your account, there is no going back. Please be certain.
        </p>
        <button className="bg-red-600 text-white px-4 py-2 rounded flex items-center gap-2 text-sm">
          <FaTrash /> Delete Account
        </button>
      </div>
    </div>
  );
};

export default PrivacySecurityPanel;
