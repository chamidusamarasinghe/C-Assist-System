import React from 'react';

const ScheduleList = ({ schedule = [] }) => {
  if (!schedule || schedule.length === 0) {
    return (
      <div className="bg-white p-4 lg:p-6 rounded shadow">
        <h2 className="text-base lg:text-lg font-semibold mb-4 text-gray-800">Today's Schedule</h2>
        <p className="text-sm text-gray-500">No classes scheduled today</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 lg:p-6 rounded shadow">
      <h2 className="text-base lg:text-lg font-semibold mb-4 text-gray-800">Today's Schedule</h2>
      <ul className="space-y-3 lg:space-y-4 text-xs lg:text-sm text-gray-700">
        {schedule.slice(0, 5).map((s, i) => (
          <li key={i} className="border-b pb-2">
            <div className="font-bold text-sm lg:text-base">{s.startTime} - {s.endTime}</div>
            <p className="truncate">{s.course} — {s.lecturer?.name || 'Instructor'}</p>
            <p className="text-gray-500 text-xs truncate">📍 Code: {s.code || 'N/A'}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ScheduleList;
