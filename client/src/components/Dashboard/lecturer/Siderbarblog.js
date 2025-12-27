import React from 'react';

const categories = [
  { name: 'Academic Papers', count: 12 },
  { name: 'Course Materials', count: 8 },
  { name: 'Research Updates', count: 9 },
  { name: 'Student Resources', count: 10 },
  { name: 'Teaching Tips', count: 8 },
];

const Sidebar = () => (
  <aside className="w-64 bg-white p-6 border-r shadow-sm">
    <h2 className="text-lg font-bold mb-4">Categories</h2>
    <ul className="space-y-2 text-sm text-gray-700">
      {categories.map((c, i) => (
        <li key={i} className="flex justify-between">
          <span>{c.name}</span>
          <span className="text-gray-400">{c.count}</span>
        </li>
      ))}
    </ul>
  </aside>
);

export default Sidebar;
