import React from 'react';

const StatCard = ({ title, value, icon }) => {
  return (
    <div className="bg-white shadow-md rounded-md p-4 flex items-center justify-between">
      <div>
        <h3 className="text-sm font-semibold text-gray-600">{title}</h3>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
      {/* Optional icon */}
      {icon && (
        <div className="text-3xl text-blue-500">
          {icon}
        </div>
      )}
    </div>
  );
};

export default StatCard;
