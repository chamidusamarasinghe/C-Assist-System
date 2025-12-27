import React from 'react';

const PaymentSummary = ({ stats }) => {
  const total = stats?.totalAmount || 0;
  const paid = stats?.paidCount || 0;
  const pending = stats?.pendingCount || 0;
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white shadow p-4 rounded text-center">
        <h3 className="text-sm text-gray-500">Total Payments</h3>
        <p className="text-xl font-bold text-green-700">${total.toLocaleString()}</p>
      </div>
      <div className="bg-white shadow p-4 rounded text-center">
        <h3 className="text-sm text-gray-500">Paid Transactions</h3>
        <p className="text-xl font-bold text-blue-700">{paid}</p>
      </div>
      <div className="bg-white shadow p-4 rounded text-center">
        <h3 className="text-sm text-gray-500">Pending Transactions</h3>
        <p className="text-xl font-bold text-yellow-500">{pending}</p>
      </div>
    </div>
  );
};

export default PaymentSummary;
