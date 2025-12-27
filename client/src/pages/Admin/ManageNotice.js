import React, { useState } from 'react';
import Sidebar from '../../components/Dashboard/admin/Sidebar';
import Header from '../../components/Dashboard/admin/Header';
import NoticeForm from '../../components/admin_pages/NoticeForm';
import NoticeTable from '../../components/admin_pages/NoticeTable';

const ManageNotice = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleNoticeAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <Header />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manage Notices</h1>
          <p className="text-sm text-gray-600">Create and publish announcements for students or staff.</p>
        </div>
        <NoticeForm onSuccess={handleNoticeAdded} />
        <NoticeTable refreshTrigger={refreshTrigger} />
      </main>
    </div>
  );
};

export default ManageNotice;
