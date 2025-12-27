import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
import SummaryBox from '../../components/Dashboard/lecturer/SummaryBox';
import SearchBar from '../../components/Dashboard/lecturer/SearchBar';
import CourseCard from '../../components/Dashboard/lecturer/CourseCard';
import HeaderLanding from '../../pages/Lecturer/Header';
import AddCourseForm from '../../components/Dashboard/lecturer/AddCourseForm';
import EditCourseForm from '../../components/Dashboard/lecturer/EditCourseForm';

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({ activeCourses: 0, enrolledStudents: 0, todayClasses: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
    fetchStats();
    // eslint-disable-next-line
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  const fetchCourses = async (q = '') => {
    setLoading(true);
    try {
      const url = q ? `/api/courses/search?q=${encodeURIComponent(q)}` : '/api/courses';
      const res = await fetch(url, {
        credentials: 'include',
        headers: getAuthHeaders()
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        // server returned an error object
        setError(data?.message || 'Failed to fetch courses');
        setCourses([]);
      } else {
        // ensure we only set an array
        setCourses(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      setError('Failed to fetch courses');
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/courses/stats', {
        credentials: 'include',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      setStats(data);
    } catch (err) {
      setError('Failed to fetch stats');
    }
  };

  const handleSearch = (q) => {
    setSearch(q);
    fetchCourses(q);
  };
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const handleAddCourse = () => {
    setShowAddModal(true);
  };

  const onCourseCreated = (course) => {
    fetchCourses();
    fetchStats();
  };

  const handleEditCourse = async (id) => {
    // open edit modal for course student management
    const c = courses.find(cc => cc._id === id);
    if (!c) return alert('Course not found');
    setEditingCourse(c);
    setShowEditModal(true);
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      const res = await fetch(`/api/courses/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: getAuthHeaders()
      });
      if (res.ok) fetchCourses();
      else alert('Failed to delete course');
    } catch (err) {
      alert('Failed to delete course');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-6">
        <HeaderLanding />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <SummaryBox label="Active Courses" value={stats.activeCourses} />
          <SummaryBox label="Enrolled Students" value={stats.enrolledStudents} />
          <SummaryBox label="Classes Today" value={stats.todayClasses} />
        </div>

        <SearchBar value={search} onSearch={handleSearch} />

        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {Array.isArray(courses) ? (
              courses.map((course) => (
                <CourseCard
                  key={course._id}
                  course={course}
                  onEdit={() => handleEditCourse(course._id)}
                  onDelete={() => handleDeleteCourse(course._id)}
                />
              ))
            ) : (
              <div>No courses to display</div>
            )}
          </div>
        )}

        <div className="mt-6">
          <button className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700" onClick={handleAddCourse}>
            + Add New Course
          </button>
        </div>

        {showAddModal && (
          <AddCourseForm onClose={() => setShowAddModal(false)} onCreated={onCourseCreated} />
        )}
        {showEditModal && editingCourse && (
          <EditCourseForm
            course={editingCourse}
            onClose={() => { setShowEditModal(false); setEditingCourse(null); fetchCourses(); fetchStats(); }}
            onUpdated={() => { fetchCourses(); fetchStats(); }}
          />
        )}
      </main>
    </div>
  );
};

export default CourseManagement;
