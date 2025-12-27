import React from 'react';
import { FaEye, FaDownload, FaTrash } from 'react-icons/fa';

const PaymentTable = ({ items, loading, onView, onDelete }) => (
  <div className="bg-white p-6 rounded shadow overflow-x-auto">
    {loading ? (
      <p className="text-center text-gray-500">Loading payments...</p>
    ) : items.length === 0 ? (
      <p className="text-center text-gray-500">No payments found</p>
    ) : (
      <table className="w-full text-sm text-left">
        <thead className="border-b text-gray-700">
          <tr>
            <th className="pb-2">User Name</th>
            <th className="pb-2">Email</th>
            <th className="pb-2">Role</th>
            <th className="pb-2">Fee Type</th>
            <th className="pb-2">Amount</th>
            <th className="pb-2">Method</th>
            <th className="pb-2">Date</th>
            <th className="pb-2">Status</th>
            <th className="pb-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p._id} className="border-b hover:bg-gray-50">
              <td className="py-2">{p.user?.name || '-'}</td>
              <td className="py-2">{p.user?.email || '-'}</td>
              <td className="py-2">{p.role}</td>
              <td className="py-2">{p.feeType}</td>
              <td className="py-2">${p.amount?.toLocaleString()}</td>
              <td className="py-2">{p.method}</td>
              <td className="py-2">{new Date(p.createdAt).toLocaleDateString()}</td>
              <td className="py-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  p.status === 'Paid' ? 'bg-green-100 text-green-700' : 
                  p.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                  'bg-red-100 text-red-700'
                }`}>
                  {p.status}
                </span>
              </td>
              <td className="py-2">
                <div className="flex gap-2 text-gray-500">
                  <FaEye
                    className="cursor-pointer hover:text-blue-600"
                    onClick={() => onView && onView(p)}
                    title="View details"
                  />
                  {p.receiptFile?.path && (
                    <a href={p.receiptFile.path} target="_blank" rel="noreferrer">
                      <FaDownload className="cursor-pointer hover:text-green-600" title="Download receipt" />
                    </a>
                  )}
                  <FaTrash
                    className="cursor-pointer hover:text-red-600"
                    onClick={() => onDelete && onDelete(p._id)}
                    title="Delete payment"
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);

export default PaymentTable;
