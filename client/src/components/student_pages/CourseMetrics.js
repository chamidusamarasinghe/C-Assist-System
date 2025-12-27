import React from 'react';

const metrics = [
  { label: 'In Progress', value: 3, color: 'text-blue-600' },
  { label: 'Completed', value: 12, color: 'text-green-600' },
  { label: 'Hours This Week', value: '6.5h', color: 'text-purple-600' },
];

const CourseMetrics = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {metrics.map((m, i) => (
      <div key={i} className="bg-white shadow p-4 rounded text-center">
        <p className="text-sm text-gray-500">{m.label}</p>
        <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
      </div>
    ))}
  </div>
);

export default CourseMetrics;
