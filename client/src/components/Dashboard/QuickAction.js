import React from 'react';

const QuickAction = ({ label }) => {
  return (
    <div className="bg-white shadow-sm p-4 rounded-md flex items-center justify-between">
      <span className="font-semibold text-gray-700">{label}</span>
      {/* TODO: Add icon or click handler */}
      <button className="bg-blue-500 text-white px-3 py-1 rounded text-sm">Go</button>
    </div>
  );
};

export default QuickAction;
