import React, { useEffect, useState } from 'react';
import Header from '../../components/Dashboard/student/Header';
import CourseMetrics from '../../components/student_pages/CourseMetrics';
import CourseCard from '../../components/student_pages/CourseCard';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Please log in again.');
          setLoading(false);
          return;
        }

        // Use explicit backend URL in dev to avoid proxy mismatch
        const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

        const res = await fetch(`${apiBase}/api/courses/mine`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to fetch courses');
        setCourses(data || []);
      } catch (err) {
        setError(err.message || 'Failed to load courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-6">
          <h1 className="text-2xl font-bold text-gray-800">My Courses</h1>
          <p className="text-sm text-gray-600">Courses assigned to your account</p>

          <CourseMetrics />

          {loading ? (
            <div>Loading courses...</div>
          ) : error ? (
            <div className="text-red-600">{error}</div>
          ) : courses.length === 0 ? (
            <div>No courses assigned to your account.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {courses.map((course) => (
                <CourseCard
                  key={course._id || course.id}
                  courseId={course._id || course.id}
                  title={course.title}
                  instructor={course.lecturer?.name || course.lecturer?.email || 'Instructor'}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default MyCourses;
