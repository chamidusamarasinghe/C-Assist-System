import React, { useState } from 'react';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
import NoticeTable from '../../components/Dashboard/lecturer/NoticeTable';
import NoticeForm from '../../components/Dashboard/lecturer/NoticeForm';
import Header from '../../pages/Lecturer/Header';

const ManageNotices = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNoticeCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <Header />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">📢 Manage Announcements</h1>
          <p className="text-sm text-gray-600">Create and publish announcements for students and lecturers. Announcements are stored in database and visible to respective audiences.</p>
        </div>
        <NoticeForm onNoticeCreated={handleNoticeCreated} />
        <NoticeTable refreshTrigger={refreshKey} />
      </main>
    </div>
  );
};

export default ManageNotices;
