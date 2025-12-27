import React, { useState } from 'react';

const CurrentDueCard = ({ nextDue, onPay }) => {
  const [method, setMethod] = useState('Card');

  if (!nextDue) return null;

  const { description, amount, dueDate, status, feeType } = nextDue;
  const statusColor = status === 'Paid' ? 'text-green-600' : status === 'Pending' ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="bg-white p-6 rounded shadow space-y-3">
      <h2 className="text-lg font-semibold text-gray-800">Current Payment Due</h2>
      <p className="text-sm text-gray-600">{feeType} Fee</p>
      <p className="text-sm text-gray-500">{description}</p>
      <p className="text-sm text-gray-500">Due by {dueDate ? new Date(dueDate).toLocaleDateString() : 'N/A'}</p>
      <p className="text-2xl font-bold text-red-600">${amount?.toLocaleString()}</p>
      <span className={`text-sm px-2 py-1 bg-yellow-100 rounded ${statusColor}`}>{status}</span>

      <div className="flex items-center gap-3 text-sm">
        <label className="text-gray-700">Method</label>
        <select className="border p-2 rounded" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="Card">Card</option>
          <option value="Bank">Bank</option>
          <option value="UPI">UPI</option>
          <option value="Cash">Cash</option>
        </select>
      </div>

      <button
        className="bg-indigo-600 text-white px-4 py-2 rounded text-sm mt-2"
        onClick={() => onPay && onPay({ method, feeType, amount, description })}
      >
        Pay Now
      </button>
    </div>
  );
};

export default CurrentDueCard;
