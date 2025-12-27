import React from 'react';

const Pagination = () => (
  <div className="flex justify-between items-center text-sm text-gray-600 mt-4">
    <span>Showing 1–10 of 2,456 entries</span>
    <div className="flex gap-2">
      <button className="border px-2 py-1 rounded hover:bg-gray-100">«</button>
      <button className="border px-2 py-1 rounded bg-blue-600 text-white">1</button>
      <button className="border px-2 py-1 rounded hover:bg-gray-100">2</button>
      <button className="border px-2 py-1 rounded hover:bg-gray-100">»</button>
    </div>
  </div>
);

export default Pagination;
