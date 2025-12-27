import React from 'react';
import Header from '../../components/Dashboard/student/Header';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';
import ProfileSettings from '../../components/settings/ProfileSettings';

const StudentSettings = () => (
  <div className="flex min-h-screen bg-gray-50">
    <StudentSidebar />
    <div className="flex-1">
      <Header />
      <main className="p-6 space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <ProfileSettings heading="Account Settings" />
      </main>
    </div>
  </div>
);

export default StudentSettings;
