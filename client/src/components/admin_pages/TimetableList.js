import React, { useState, useEffect } from 'react';
import { FaDownload, FaTrash } from 'react-icons/fa';
import axios from 'axios';

const TimetableList = ({ refreshTrigger }) => {
  const [timetables, setTimetables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchTimetables();
  }, [refreshTrigger]);

  const fetchTimetables = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/timetables`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTimetables(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load timetables');
      console.error('Error fetching timetables:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (id, fileName) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/timetables/download/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download file');
      console.error('Download error:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this timetable?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/timetables/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTimetables();
    } catch (err) {
      alert('Failed to delete timetable');
      console.error('Delete error:', err);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const formatFileSize = (bytes) => {
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  if (loading) {
    return (
      <div className="bg-white p-6 shadow rounded">
        <p className="text-center text-gray-600">Loading timetables...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 shadow rounded">
        <p className="text-center text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 shadow rounded overflow-x-auto">
      <h2 className="text-lg font-semibold mb-4">📄 Uploaded Timetables</h2>
      
      {timetables.length === 0 ? (
        <p className="text-center text-gray-600 py-4">No timetables uploaded yet</p>
      ) : (
        <table className="w-full text-sm text-left">
          <thead className="border-b text-gray-700">
            <tr>
              <th className="pb-2">Title</th>
              <th className="pb-2">Department</th>
              <th className="pb-2">Semester</th>
              <th className="pb-2">Year</th>
              <th className="pb-2">Uploaded By</th>
              <th className="pb-2">Date</th>
              <th className="pb-2">File</th>
              <th className="pb-2">Size</th>
              <th className="pb-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {timetables.map((t) => (
              <tr key={t._id} className="border-b hover:bg-gray-50">
                <td className="py-2">{t.title}</td>
                <td className="py-2">{t.department}</td>
                <td className="py-2">Semester {t.semester}</td>
                <td className="py-2">{t.year}</td>
                <td className="py-2">{t.uploadedBy?.name || 'Unknown'}</td>
                <td className="py-2">{formatDate(t.uploadedAt)}</td>
                <td className="py-2">{t.fileName}</td>
                <td className="py-2">{formatFileSize(t.fileSize)}</td>
                <td className="py-2">
                  <div className="flex gap-2 text-gray-500">
                    <FaDownload
                      className="cursor-pointer hover:text-blue-600"
                      onClick={() => handleDownload(t._id, t.fileName)}
                      title="Download"
                    />
                    <FaTrash
                      className="cursor-pointer hover:text-red-600"
                      onClick={() => handleDelete(t._id)}
                      title="Delete"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default TimetableList;
