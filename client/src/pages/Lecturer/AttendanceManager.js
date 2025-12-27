import React from 'react';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
import AttendanceHeader from '../../components/Dashboard/lecturer/AttendanceHeader';
import AttendanceTable from '../../components/Dashboard/lecturer/AttendanceTable';
import AttendanceSummary from '../../components/Dashboard/lecturer/AttendanceSummary';
import AttendanceViewer from '../../components/Dashboard/lecturer/AttendanceViewer';
import Header from '../../pages/Lecturer/Header';

const AttendanceManager = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-6 space-y-6">
        <Header />
        <AttendanceHeader />
        <AttendanceTable />
        <AttendanceViewer />
        <AttendanceSummary />
      </main>
    </div>
  );
};

export default AttendanceManager;
