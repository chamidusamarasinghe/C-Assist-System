import React, { useState } from 'react';
import Sidebar from '../../components/Dashboard/admin/Sidebar';
import Header from '../../components/Dashboard/admin/Header';
import TimetableUpload from '../../components/admin_pages/TimetableUpload';
import TimetableList from '../../components/admin_pages/TimetableList';

const ManageTimetables = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <Header />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">🗓 Manage Timetables</h1>
          <p className="text-sm text-gray-600">View, upload and manage your departmental schedules.</p>
        </div>
        <TimetableUpload onUploadSuccess={handleUploadSuccess} />
        <TimetableList refreshTrigger={refreshTrigger} />
      </main>
    </div>
  );
};

export default ManageTimetables;
