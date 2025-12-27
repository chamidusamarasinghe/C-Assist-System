import React from 'react';

const QuickAction = ({ label }) => {
  return (
    <div className="bg-white p-4 shadow-md rounded flex items-center justify-between">
      <span className="font-medium text-gray-700">{label}</span>
      <button className="bg-indigo-600 text-white px-3 py-1 rounded text-sm">Go</button>
    </div>
  );
};

export default QuickAction;
