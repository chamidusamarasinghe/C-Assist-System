import React from 'react';

const FeeSummary = ({ totals }) => {
  const total = totals?.total || 0;
  const paid = totals?.paid || 0;
  const pending = Math.max(total - paid, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white p-4 shadow rounded text-center">
        <p className="text-sm text-gray-500">Total Fees</p>
        <p className="text-xl font-bold text-blue-600">${total.toLocaleString()}</p>
      </div>
      <div className="bg-white p-4 shadow rounded text-center">
        <p className="text-sm text-gray-500">Paid Amount</p>
        <p className="text-xl font-bold text-green-600">${paid.toLocaleString()}</p>
      </div>
      <div className="bg-white p-4 shadow rounded text-center">
        <p className="text-sm text-gray-500">Pending Amount</p>
        <p className="text-xl font-bold text-yellow-500">${pending.toLocaleString()}</p>
      </div>
    </div>
  );
};

export default FeeSummary;
