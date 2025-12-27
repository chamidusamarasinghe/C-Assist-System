import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';

const CourseTable = ({ refreshTrigger }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingCourse, setEditingCourse] = useState(null);
  const [lecturersByDept, setLecturersByDept] = useState({});
  const [selectedDept, setSelectedDept] = useState('');
  const [editForm, setEditForm] = useState({ title: '', lecturer: '' });

  useEffect(() => {
    fetchCourses();
    fetchLecturers();
  }, [refreshTrigger]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/courses/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setCourses(Array.isArray(data) ? data : []);
      setError('');
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Error loading courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchLecturers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/courses/lecturers/by-department', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setLecturersByDept(data);
    } catch (error) {
      console.error('Error fetching lecturers:', error);
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setEditForm({ title: course.title, lecturer: course.lecturer?._id || course.lecturer });
    setSelectedDept('');
  };

  const handleSaveEdit = async () => {
    if (!editForm.title || !editForm.lecturer) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/courses/${editingCourse._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editForm.title,
          lecturer: editForm.lecturer
        })
      });

      if (response.ok) {
        setEditingCourse(null);
        fetchCourses();
      } else {
        alert('Error updating course');
      }
    } catch (error) {
      console.error('Error updating course:', error);
    }
  };

  const handleDelete = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/courses/${courseId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          fetchCourses();
        }
      } catch (error) {
        console.error('Error deleting course:', error);
      }
    }
  };

  if (loading) return <div className="bg-white p-6 rounded shadow">Loading courses...</div>;
  if (error) return <div className="bg-white p-6 rounded shadow text-red-600">{error}</div>;

  const currentLecturers = selectedDept ? (lecturersByDept[selectedDept] || []) : [];

  return (
    <>
      <div className="bg-white p-6 rounded shadow overflow-x-auto">
        <h2 className="text-lg font-semibold mb-4">📘 Course List</h2>
        <table className="w-full text-sm text-left">
          <thead className="border-b text-gray-700">
            <tr>
              <th className="pb-3">Code</th>
              <th className="pb-3">Name</th>
              <th className="pb-3">Lecturer</th>
              <th className="pb-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length > 0 ? (
              courses.map((course) => (
                <tr key={course._id || course.id} className="border-b hover:bg-gray-50">
                  <td className="py-3">{course.code}</td>
                  <td className="py-3">{course.title}</td>
                  <td className="py-3">
                    {course.lecturer?.name || course.lecturer || 'Unassigned'}
                  </td>
                  <td className="flex gap-2 text-gray-500 py-3">
                    <FaEdit
                      className="hover:text-blue-600 cursor-pointer"
                      onClick={() => handleEdit(course)}
                      title="Edit"
                    />
                    <FaTrash
                      className="hover:text-red-600 cursor-pointer"
                      onClick={() => handleDelete(course._id || course.id)}
                      title="Delete"
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="py-4 text-center text-gray-500">
                  No courses found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96 space-y-4">
            <h2 className="text-lg font-semibold">Edit Course</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course Name
              </label>
              <input
                type="text"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="border p-2 rounded text-sm w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department
              </label>
              <select
                value={selectedDept}
                onChange={(e) => {
                  setSelectedDept(e.target.value);
                  setEditForm({ ...editForm, lecturer: '' });
                }}
                className="border p-2 rounded text-sm w-full bg-white"
              >
                <option value="">Select Department</option>
                {Object.keys(lecturersByDept).sort().map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assigned Lecturer
              </label>
              <select
                value={editForm.lecturer}
                onChange={(e) => setEditForm({ ...editForm, lecturer: e.target.value })}
                disabled={!selectedDept || currentLecturers.length === 0}
                className="border p-2 rounded text-sm w-full bg-white disabled:bg-gray-100"
              >
                <option value="">
                  {!selectedDept ? 'Select Department First' : currentLecturers.length === 0 ? 'No Lecturers' : 'Select Lecturer'}
                </option>
                {currentLecturers.map((lecturer) => (
                  <option key={lecturer._id} value={lecturer._id}>
                    {lecturer.name} - {lecturer.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setEditingCourse(null)}
                className="flex-1 bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CourseTable;
