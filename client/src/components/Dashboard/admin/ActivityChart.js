import React from 'react';

const ActivityChart = () => {
  return (
    <div className="bg-white p-4 shadow rounded h-64">
      <h3 className="text-lg font-semibold mb-2">Weekly Activity Chart</h3>
      {/* TODO: Integrate chart library (e.g. Chart.js, Recharts) */}
      <div className="flex items-center justify-center h-full text-gray-400">
        Chart goes here
      </div>
    </div>
  );
};

export default ActivityChart;
