import React from 'react';

const contributors = [
  { name: 'Prof. Sarah Wilson', posts: 15 },
  { name: 'Dr. Michael Brown', posts: 12 },
  { name: 'James Chen', posts: 8 }
];

const TopContributors = () => (
  <div className="bg-white p-4 rounded shadow">
    <h3 className="font-semibold text-gray-700 mb-3 text-sm">Top Contributors</h3>
    <ul className="space-y-2 text-sm text-gray-600">
      {contributors.map((c, i) => (
        <li key={i} className="flex justify-between">
          <span>{c.name}</span>
          <span>{c.posts} posts</span>
        </li>
      ))}
    </ul>
  </div>
);

export default TopContributors;
