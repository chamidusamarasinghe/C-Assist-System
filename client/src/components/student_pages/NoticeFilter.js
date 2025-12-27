import React from 'react';

const NoticeFilter = () => (
  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
    <input
      type="text"
      placeholder="Search notices..."
      className="border p-2 rounded text-sm w-full md:w-1/2"
    />
    <div className="flex gap-4 w-full md:w-auto">
      <select className="border p-2 rounded text-sm">
        <option>All Categories</option>
        <option>Security</option>
        <option>Academic</option>
        <option>Events</option>
        <option>Technical</option>
      </select>
      <select className="border p-2 rounded text-sm">
        <option>Sort by: Date</option>
        <option>Sort by: Priority</option>
      </select>
    </div>
  </div>
);

export default NoticeFilter;
