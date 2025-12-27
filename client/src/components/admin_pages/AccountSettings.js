import React from 'react';

const AccountSettings = () => (
  <div className="bg-white p-6 rounded shadow space-y-4">
    <h2 className="text-lg font-semibold">Account Settings</h2>
    <div className="grid md:grid-cols-2 gap-4 text-sm">
      <input type="text" value="Sarah Wilson" readOnly className="border p-2 rounded" />
      <input type="email" value="sarah.wilson@university.edu" readOnly className="border p-2 rounded" />
      <input type="tel" value="+1 (555) 123-4567" readOnly className="border p-2 rounded" />
    </div>
    <button className="bg-indigo-600 text-white px-4 py-2 rounded text-sm">Change Password</button>
  </div>
);

export default AccountSettings;
