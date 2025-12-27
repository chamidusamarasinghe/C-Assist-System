import React from 'react';

const colorMap = {
  blue: 'text-blue-600',
  green: 'text-green-600',
  yellow: 'text-yellow-500',
  purple: 'text-purple-600'
};

const MetricCard = ({ title, value, color }) => (
  <div className="bg-white p-3 lg:p-4 rounded shadow text-center">
    <h3 className="text-xs lg:text-sm text-gray-600 truncate">{title}</h3>
    <p className={`text-lg lg:text-xl font-bold ${colorMap[color]}`}>{value}</p>
  </div>
);

export default MetricCard;
