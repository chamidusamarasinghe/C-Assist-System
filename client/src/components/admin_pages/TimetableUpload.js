import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TimetableUpload = ({ onUploadSuccess }) => {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [year, setYear] = useState('');
  const [file, setFile] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const API_URL = 'http://localhost:5000/api';

  // Fetch departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_URL}/courses/departments`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Departments fetched:', response.data);
        setDepartments(response.data);
      } catch (err) {
        console.error('Error fetching departments:', err);
        setError('Failed to load departments');
      }
    };
    fetchDepartments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title || !department || !semester || !year || !file) {
      setError('Please fill all fields and select a PDF file');
      return;
    }

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are allowed');
      return;
    }

    const formData = new FormData();
    formData.append('timetable', file);
    formData.append('title', title);
    formData.append('department', department);
    formData.append('semester', semester);
    formData.append('year', year);

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/timetables`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuccess('Timetable uploaded successfully!');
      setTitle('');
      setDepartment('');
      setSemester('');
      setYear('');
      setFile(null);
      
      if (onUploadSuccess) {
        onUploadSuccess();
      }

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload timetable');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setTitle('');
    setDepartment('');
    setSemester('');
    setYear('');
    setFile(null);
    setError('');
    setSuccess('');
  };

  return (
    <div className="bg-white p-6 shadow rounded space-y-4">
      <h2 className="text-lg font-semibold">Upload New Timetable</h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Timetable Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Computer Science Timetable"
            className="border p-2 rounded text-sm w-full"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Department</label>
            <input
              type="text"
              list="departments"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Select or type department name"
              className="border p-2 rounded text-sm w-full"
            />
            <datalist id="departments">
              {departments.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Semester</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="border p-2 rounded text-sm w-full"
            >
              <option value="">Select Semester</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Academic Year</label>
          <input
            type="text"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="e.g., 2024"
            className="border p-2 rounded text-sm w-full"
          />
        </div>

        <div className="border border-dashed border-gray-400 rounded p-6 text-center">
          <p className="text-gray-600 mb-2">📂 Drag and drop a timetable PDF or click to select</p>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="mx-auto"
          />
          {file && <p className="text-sm mt-2 text-gray-700">Selected: {file.name}</p>}
        </div>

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
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
          >
            {loading ? 'Uploading...' : 'Upload Timetable'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TimetableUpload;
