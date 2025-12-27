import React from 'react';
import { FaFileExcel, FaFileCsv } from 'react-icons/fa';

const PaymentFilters = ({ filters, onChange, onExportCSV, onExportExcel }) => (
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
    <input
      type="text"
      placeholder="Search by name or email"
      className="border p-2 rounded w-full md:w-1/3 text-sm"
      value={filters.search}
      onChange={(e) => onChange({ ...filters, search: e.target.value })}
    />
    <div className="flex gap-4 w-full md:w-auto">
      <select
        className="border p-2 rounded text-sm"
        value={filters.role}
        onChange={(e) => onChange({ ...filters, role: e.target.value })}
      >
        <option value="">All Roles</option>
        <option value="Student">Student</option>
        <option value="Lecturer">Lecturer</option>
      </select>
      <select
        className="border p-2 rounded text-sm"
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
      >
        <option value="">All Statuses</option>
        <option value="Paid">Paid</option>
        <option value="Pending">Pending</option>
        <option value="Failed">Failed</option>
      </select>
      <select
        className="border p-2 rounded text-sm"
        value={filters.feeType}
        onChange={(e) => onChange({ ...filters, feeType: e.target.value })}
      >
        <option value="">All Fee Types</option>
        <option value="Annual">Annual</option>
        <option value="Resit">Resit</option>
        <option value="Medical">Medical</option>
      </select>
    </div>
    <div className="flex gap-2">
      <button 
        className="bg-green-600 text-white px-4 py-2 rounded text-sm flex items-center gap-2 hover:bg-green-700" 
        onClick={onExportExcel}
      >
        <FaFileExcel /> Excel
      </button>
      <button 
        className="bg-indigo-600 text-white px-4 py-2 rounded text-sm flex items-center gap-2 hover:bg-indigo-700" 
        onClick={onExportCSV}
      >
        <FaFileCsv /> CSV
      </button>
    </div>
  </div>
);

export default PaymentFilters;
