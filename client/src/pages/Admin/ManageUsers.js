import React, { useState } from 'react';
import Sidebar from '../../components/Dashboard/admin/Sidebar';
import Header from '../../components/Dashboard/admin/Header';
import UserTabs from '../../components/admin_pages/UserTabs';
import SearchBar from '../../components/admin_pages/SearchBar';
import UserTable from '../../components/admin_pages/UserTable';
import Pagination from '../../components/admin_pages/Pagination';
import AddUserModal from '../../components/admin_pages/AddUserModal';
import BulkUploadModal from '../../components/admin_pages/BulkUploadModal';

const ManageUsers = () => {
  const [activeTab, setActiveTab] = useState('Students');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUserAdded = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <Header />
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manage Users</h1>
            <p className="text-sm text-gray-600">View, add, and manage students and lecturers</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowBulkModal(true)}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded shadow text-sm hover:bg-green-700 transition"
            >
              📊 Bulk Upload
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded shadow text-sm hover:bg-blue-700 transition"
            >
              + Add User
            </button>
          </div>
        </div>

        <UserTabs active={activeTab} onChange={setActiveTab} />
        <SearchBar value={searchTerm} onChange={setSearchTerm} />
        <UserTable tab={activeTab} search={searchTerm} refreshTrigger={refreshTrigger} />
        <Pagination />
      </main>

      {/* Modals */}
      <AddUserModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onUserAdded={handleUserAdded}
      />
      <BulkUploadModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onUploadComplete={handleUserAdded}
      />
    </div>
  );
};

export default ManageUsers;
