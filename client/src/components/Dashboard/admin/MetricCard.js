import React from 'react';

const MetricCard = ({ title, value, change }) => {
  const positive = !change?.includes('-');
  return (
    <div className="bg-white p-4 shadow rounded flex flex-col justify-between">
      <h3 className="text-sm text-gray-500">{title}</h3>
      <p className="text-xl font-bold text-gray-800">{value}</p>
      <p className={`text-sm ${positive ? 'text-green-600' : 'text-red-600'}`}>{change}</p>
    </div>
  );
};

export default MetricCard;
