import React from 'react';

const statusColor = {
  good: 'text-green-600',
  warning: 'text-yellow-500',
  danger: 'text-red-600'
};

const AttendanceTable = ({ courses, loading }) => (
  <div className="bg-white p-6 rounded shadow overflow-x-auto">
    <h2 className="text-lg font-semibold text-gray-800 mb-4">Course Attendance</h2>
    {loading ? (
      <div className="text-center text-gray-500">Loading attendance...</div>
    ) : !courses || courses.length === 0 ? (
      <div className="text-center text-gray-500">No attendance records yet</div>
    ) : (
      <table className="w-full text-sm text-left">
        <thead className="border-b text-gray-700">
          <tr>
            <th>Course</th>
            <th>Total Classes</th>
            <th>Attended</th>
            <th>Attendance %</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {courses.map(course => (
            <tr key={course.courseId} className="border-b">
              <td>{course.courseTitle}{course.courseCode ? ` (${course.courseCode})` : ''}</td>
              <td>{course.totalClasses}</td>
              <td>{course.attended}</td>
              <td>{course.percent}%</td>
              <td className={statusColor[course.status] || 'text-gray-600'}>{course.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);

export default AttendanceTable;
