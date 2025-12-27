import React from 'react';
import Sidebar from '../../components/Dashboard/admin/Sidebar';
import Header from '../../components/Dashboard/admin/Header';
import AdminAttendanceTable from '../../components/admin_pages/AdminAttendanceTable';
import AttendanceSummary from '../../components/Dashboard/lecturer/AttendanceSummary';
import AttendanceViewer from '../../components/Dashboard/lecturer/AttendanceViewer';

const AdminAttendance = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-6 space-y-6">
        <Header />
        <AdminAttendanceTable />
        <AttendanceViewer />
        <AttendanceSummary />
      </main>
    </div>
  );
};

export default AdminAttendance;
