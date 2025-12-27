import React, { useState, useEffect } from 'react';

const CourseForm = ({ onCourseAdded }) => {
  const [form, setForm] = useState({
    title: '',
    code: '',
    lecturer: ''
  });

  const [selectedDept, setSelectedDept] = useState('');
  const [lecturersByDept, setLecturersByDept] = useState({});
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchLecturers();
  }, []);

  const fetchLecturers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/courses/lecturers/by-department', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch lecturers');
      
      const data = await response.json();
      console.log('Lecturers by department:', data);
      setLecturersByDept(data);
      setDepartments(Object.keys(data).sort());
    } catch (error) {
      console.error('Error fetching lecturers:', error);
      setMessage('Error loading lecturers');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleDepartmentChange = (e) => {
    const dept = e.target.value;
    setSelectedDept(dept);
    // Reset lecturer when department changes
    setForm(prev => ({ ...prev, lecturer: '' }));
  };

  const handleLecturerChange = (e) => {
    const { value } = e.target;
    setForm(prev => ({ ...prev, lecturer: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.title || !form.code || !form.lecturer) {
      setMessage('Please fill in all required fields');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title,
          code: form.code,
          lecturer: form.lecturer
        })
      });

      const data = await response.json();
      if (response.ok) {
        setMessage('Course created successfully');
        setForm({ title: '', code: '', lecturer: '' });
        setSelectedDept('');
        if (onCourseAdded) onCourseAdded();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.message || 'Error creating course');
      }
    } catch (error) {
      console.error('Error creating course:', error);
      setMessage('Error creating course');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm({ title: '', code: '', lecturer: '' });
    setSelectedDept('');
    setMessage('');
  };

  const currentLecturers = selectedDept ? (lecturersByDept[selectedDept] || []) : [];

  return (
    <div className="bg-white p-6 shadow rounded space-y-4">
      <h2 className="text-lg font-semibold">➕ Add New Course</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <input
            name="title"
            value={form.title}
            onChange={handleInputChange}
            placeholder="Course Name"
            className="border p-2 rounded text-sm w-full"
            required
          />
          <input
            name="code"
            value={form.code}
            onChange={handleInputChange}
            placeholder="Course Code"
            className="border p-2 rounded text-sm w-full"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <select
              value={selectedDept}
              onChange={handleDepartmentChange}
              className="border p-2 rounded text-sm w-full bg-white"
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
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
              name="lecturer"
              value={form.lecturer}
              onChange={handleLecturerChange}
              disabled={!selectedDept || currentLecturers.length === 0}
              className="border p-2 rounded text-sm w-full bg-white disabled:bg-gray-100"
            >
              <option value="">
                {!selectedDept ? 'Select Department First' : currentLecturers.length === 0 ? 'No Lecturers in Department' : 'Select Lecturer'}
              </option>
              {currentLecturers.map((lecturer) => (
                <option key={lecturer._id} value={lecturer._id}>
                  {lecturer.name} - {lecturer.email}
                </option>
              ))}
            </select>
          </div>
        </div>

        {message && (
          <div className={`p-3 rounded text-sm ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-400"
          >
            {loading ? 'Saving...' : 'Save Course'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseForm;
