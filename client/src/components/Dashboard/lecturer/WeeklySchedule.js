import React from 'react';

const schedule = [
  { day: 'Monday', time: '10:00 AM', course: 'Computer Science 101', room: 'Room 301', students: 45 },
  { day: 'Wednesday', time: '09:00 AM', course: 'Programming Lab', room: 'Lab 102', students: 25 },
  { day: 'Thursday', time: '12:00 PM', course: 'Software Engineering', room: 'Room 401', students: 30 },
  { day: 'Friday', time: '02:00 PM', course: 'Data Structures', room: 'Room 205', students: 35 },
];

const WeeklySchedule = () => (
  <div className="bg-white p-6 shadow rounded">
    <h2 className="text-xl font-bold mb-4">Weekly Schedule</h2>
    <ul className="space-y-4">
      {schedule.map((cls, i) => (
        <li key={i} className="border-b pb-2">
          <div className="font-semibold">{cls.day}</div>
          <p className="text-sm text-gray-600">{cls.time} – {cls.course}</p>
          <p className="text-sm text-gray-500">📍 {cls.room} • 👥 {cls.students} students</p>
        </li>
      ))}
    </ul>
  </div>
);

export default WeeklySchedule;
