import React from 'react';

const AttendanceStats = ({ stats }) => {
  const items = [
    { label: 'Overall Attendance', value: stats?.overallPercentage != null ? `${stats.overallPercentage}%` : '--', color: 'text-blue-600' },
    { label: 'Active Courses', value: stats?.activeCourses ?? '--', color: 'text-green-600' },
    { label: 'Classes This Week', value: stats?.classesThisWeek ?? '--', color: 'text-yellow-500' },
    { label: 'Perfect Attendance', value: stats?.perfectAttendance != null ? `${stats.perfectAttendance} Courses` : '--', color: 'text-purple-600' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {items.map((stat, i) => (
        <div key={i} className="bg-white shadow rounded p-4 text-center">
          <p className="text-sm text-gray-500">{stat.label}</p>
          <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
        </div>
      ))}
    </div>
  );
};

export default AttendanceStats;
