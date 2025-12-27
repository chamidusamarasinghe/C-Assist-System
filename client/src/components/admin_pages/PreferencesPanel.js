import React, { useState } from 'react';

const PreferencesPanel = () => {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushNotif, setPushNotif] = useState(false);

  return (
    <div className="bg-white p-6 rounded shadow space-y-4">
      <h2 className="text-lg font-semibold">Preferences</h2>
      <div className="space-y-3 text-sm">
        <label className="block">Theme:
          <select className="border p-2 rounded ml-2">
            <option>Light</option>
            <option>Dark</option>
            <option>System</option>
          </select>
        </label>
        <label className="flex justify-between items-center">
          Email Alerts
          <input type="checkbox" checked={emailAlerts} onChange={() => setEmailAlerts(!emailAlerts)} />
        </label>
        <label className="flex justify-between items-center">
          Push Notifications
          <input type="checkbox" checked={pushNotif} onChange={() => setPushNotif(!pushNotif)} />
        </label>
      </div>
    </div>
  );
};

export default PreferencesPanel;
