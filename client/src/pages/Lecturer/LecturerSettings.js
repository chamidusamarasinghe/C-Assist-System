import React from 'react';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
import Header from '../../components/Dashboard/lecturer/Header';
import ProfileSettings from '../../components/settings/ProfileSettings';

const LecturerSettings = () => (
  <div className="flex min-h-screen bg-gray-50">
    <Sidebar />
    <div className="flex-1">
      <Header />
      <main className="p-6 space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <ProfileSettings heading="Lecturer Profile" />
      </main>
    </div>
  </div>
);

export default LecturerSettings;
