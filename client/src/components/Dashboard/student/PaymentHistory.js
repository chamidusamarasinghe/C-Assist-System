import React from 'react';
import { FaFileInvoiceDollar } from 'react-icons/fa';

const PaymentHistory = ({ items, onReceipt }) => (
  <div className="bg-white p-6 rounded shadow overflow-x-auto">
    <h2 className="text-lg font-semibold text-gray-800 mb-4">Payment History</h2>
    <table className="w-full text-sm text-left">
      <thead className="border-b text-gray-700">
        <tr>
          <th>Date</th>
          <th>Description</th>
          <th>Fee Type</th>
          <th>Amount</th>
          <th>Method</th>
          <th>Status</th>
          <th>Receipt</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item._id} className="border-b">
            <td>{item.paidAt ? new Date(item.paidAt).toLocaleDateString() : new Date(item.createdAt).toLocaleDateString()}</td>
            <td>{item.description || '-'}</td>
            <td>{item.feeType}</td>
            <td>${item.amount?.toLocaleString()}</td>
            <td>{item.method}</td>
            <td className={item.status === 'Paid' ? 'text-green-600' : 'text-yellow-600'}>{item.status}</td>
            <td>
              {item.receiptFile?.path ? (
                <FaFileInvoiceDollar
                  className="text-blue-600 hover:text-blue-800 cursor-pointer"
                  onClick={() => onReceipt && onReceipt(item)}
                  title="Download receipt"
                />
              ) : (
                <span className="text-gray-400">—</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default PaymentHistory;
