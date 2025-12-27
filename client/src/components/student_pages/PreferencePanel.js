import React, { useState } from 'react';

const PreferencePanel = () => {
  const [theme, setTheme] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [appNotif, setAppNotif] = useState(true);

  return (
    <div className="bg-white p-6 rounded shadow space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Preferences</h2>
      <div className="space-y-3 text-sm">
        <label className="flex justify-between items-center">
          Theme Mode
          <input type="checkbox" checked={theme} onChange={() => setTheme(!theme)} />
        </label>
        <label className="flex justify-between items-center">
          Email Notifications
          <input type="checkbox" checked={emailAlerts} onChange={() => setEmailAlerts(!emailAlerts)} />
        </label>
        <label className="flex justify-between items-center">
          App Notifications
          <input type="checkbox" checked={appNotif} onChange={() => setAppNotif(!appNotif)} />
        </label>
      </div>
    </div>
  );
};

export default PreferencePanel;
