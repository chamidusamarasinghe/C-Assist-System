import React from 'react';

const AttendanceHeader = () => (
  <div className="bg-white shadow rounded p-6">
    <h1 className="text-2xl font-bold mb-2">Upload Attendance</h1>
    <p className="text-gray-600">
      Select a course and upload attendance via Excel file or enter manually
    </p>
    <div className="mt-3 text-sm text-gray-500">
      💡 <b>Tip:</b> Download the Excel template with enrolled students, mark attendance, and upload
    </div>
  </div>
);

export default AttendanceHeader;
