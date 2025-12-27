import React, { useState } from 'react';
import Sidebar from '../../components/Dashboard/admin/Sidebar';
import Header from '../../components/Dashboard/admin/Header';
import CourseForm from '../../components/admin_pages/CourseForm';
import CourseTable from '../../components/admin_pages/CourseTable';

const ManageCourses = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleCourseAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <Header />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">🎓 Manage Courses</h1>
          <p className="text-sm text-gray-600">Create, assign and maintain academic offerings.</p>
        </div>
        <CourseForm onCourseAdded={handleCourseAdded} />
        <CourseTable refreshTrigger={refreshTrigger} />
      </main>
    </div>
  );
};

export default ManageCourses;
