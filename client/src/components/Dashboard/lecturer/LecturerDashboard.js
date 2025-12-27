import React from 'react';
import Header from '../../components/Landing/Header';
import Sidebar from './Sidebar';
import AddCourseForm from './AddCourseForm';
import CourseTable from './CourseTable';

const LecturerDashboard = () => {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 p-8">
        <Header />
        <AddCourseForm />
        <CourseTable />
      </main>
    </div>
  );
};

export default LecturerDashboard;
