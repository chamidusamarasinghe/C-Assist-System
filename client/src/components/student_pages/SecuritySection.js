import React, { useState } from 'react';

const SecuritySection = () => {
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <div className="bg-white p-6 rounded shadow space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Privacy & Security</h2>
      <label className="flex justify-between items-center text-sm">
        Two-Factor Authentication
        <input type="checkbox" checked={twoFactor} onChange={() => setTwoFactor(!twoFactor)} />
      </label>
    </div>
  );
};

export default SecuritySection;
