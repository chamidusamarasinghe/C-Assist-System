import React from 'react';

const AttendanceSummary = () => (
  <div className="bg-blue-50 border border-blue-200 rounded p-4 mt-4">
    <h3 className="font-semibold text-blue-800 mb-2">📝 Attendance Tips</h3>
    <ul className="text-sm text-blue-700 space-y-1">
      <li>• Excel upload is recommended for classes with 20+ students</li>
      <li>• Download template first to ensure correct format</li>
      <li>• Manual entry is better for small classes or quick corrections</li>
      <li>• All submissions are timestamped and stored permanently</li>
    </ul>
  </div>
);

export default AttendanceSummary;
