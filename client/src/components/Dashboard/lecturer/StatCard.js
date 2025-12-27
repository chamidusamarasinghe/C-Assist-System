import React from 'react';

const StatCard = ({ title, value }) => {
  return (
    <div className="bg-white shadow-md rounded-md p-4 flex flex-col justify-center">
      <h3 className="text-sm font-semibold text-gray-600">{title}</h3>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
};

export default StatCard;
