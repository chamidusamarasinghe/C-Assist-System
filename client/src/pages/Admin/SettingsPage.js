import React from 'react';
import Sidebar from '../../components/Dashboard/admin/Sidebar';
import Header from '../../components/Dashboard/admin/Header';
import ProfileSettings from '../../components/settings/ProfileSettings';

const SettingsPage = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <Header />
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <ProfileSettings heading="Admin Profile" />
      </main>
    </div>
  );
};

export default SettingsPage;
