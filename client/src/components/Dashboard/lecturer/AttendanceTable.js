
import React, { useState, useEffect } from 'react';

const AttendanceTable = ({ onSubmit, onSaveDraft, status }) => {
  const [data, setData] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [excelFile, setExcelFile] = useState(null);
  const [uploadMethod, setUploadMethod] = useState('excel'); // 'excel' or 'manual'

  // Fetch lecturer's courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setMessage('Please log in to continue');
          return;
        }
        
        const res = await fetch('/api/lecturer-courses/my-courses', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (res.status === 401) {
          setMessage('Session expired. Please log out and log back in.');
          return;
        }
        
        if (res.ok) {
          const coursesData = await res.json();
          console.log('Loaded courses:', coursesData);
          setCourses(coursesData);
          if (coursesData.length === 0) {
            setMessage('No courses found. Please create a course first.');
          }
        } else {
          const error = await res.json();
          setMessage(`Failed to load courses: ${error.message || res.statusText}`);
        }
      } catch (err) {
        console.error('Failed to load courses', err);
        setMessage('Error loading courses. Please refresh the page.');
      }
    };
    fetchCourses();
  }, []);

  // Fetch students when course is selected
  useEffect(() => {
    if (selectedCourse && uploadMethod === 'manual') {
      fetchStudentsByCourse();
    }
  }, [selectedCourse, uploadMethod]);

  const fetchStudentsByCourse = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/attendance/students/${selectedCourse}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const result = await res.json();
        setData(result.students || []);
        setMessage(`Loaded ${result.totalStudents} students`);
      } else {
        setMessage('Failed to load students');
      }
    } catch (err) {
      setMessage('Error loading students');
    } finally {
      setLoading(false);
    }
  };

  const handleExcelFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setExcelFile(file);
      setMessage(`Selected: ${file.name}`);
    }
  };

  const downloadTemplate = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = selectedCourse 
        ? `/api/attendance/template/${selectedCourse}`
        : '/api/attendance/template';
      
      const res = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        const blob = await res.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = 'attendance_template.xlsx';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setMessage('Template downloaded successfully');
      } else {
        const errorData = await res.text();
        console.error('Download failed:', res.status, errorData);
        setMessage(`Failed to download template: ${res.status} ${res.statusText}`);
      }
    } catch (err) {
      console.error('Download error:', err);
      setMessage('Error downloading template');
    }
  };

  const handleExcelUpload = async () => {
    if (!excelFile) {
      setMessage('Please select an Excel file');
      return;
    }
    if (!selectedCourse) {
      setMessage('Please select a course');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const formData = new FormData();
      formData.append('file', excelFile);
      formData.append('courseId', selectedCourse);
      formData.append('date', selectedDate);

      const token = localStorage.getItem('token');
      const res = await fetch('/api/attendance/upload-excel', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (res.ok) {
        const result = await res.json();
        setMessage(`✅ Success! Attendance uploaded for ${result.totalStudents} students`);
        setExcelFile(null);
        document.getElementById('excelInput').value = '';
      } else {
        const error = await res.json();
        setMessage(`❌ ${error.message || 'Failed to upload attendance'}`);
      }
    } catch (err) {
      setMessage('❌ Server error uploading attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (index, value) => {
    const copy = [...data];
    copy[index].status = value;
    setData(copy);
  };

  const handleRemarkChange = (index, value) => {
    const copy = [...data];
    copy[index].remark = value;
    setData(copy);
  };

  const handleManualSubmit = async () => {
    if (!selectedCourse) {
      setMessage('Please select a course');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const token = localStorage.getItem('token');
      const payload = {
        course: selectedCourse,
        date: selectedDate,
        students: data.map(s => ({
          id: s.id,
          status: s.status,
          remark: s.remark
        })),
      };

      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setMessage('✅ Attendance submitted successfully!');
        setData([]);
      } else {
        setMessage('❌ Failed to submit attendance');
      }
    } catch (err) {
      setMessage('❌ Server error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow rounded p-6 space-y-4">
      {/* Course and Date Selection */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Select Course</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full border rounded p-2"
          >
            <option value="">-- Choose Course --</option>
            {courses.map(course => {
              // Mongoose transforms _id to id in toJSON, so support both
              const courseId = course.id || course._id || course.code;
              return (
                <option key={courseId} value={courseId}>
                  {(course.name || course.title) + (course.code ? ` (${course.code})` : '')}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full border rounded p-2"
          />
        </div>
      </div>

      {/* Upload Method Selection */}
      <div className="flex gap-4 border-b pb-3">
        <button
          onClick={() => setUploadMethod('excel')}
          className={`px-4 py-2 rounded font-medium ${
            uploadMethod === 'excel' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700'
          }`}
        >
          📊 Upload Excel File
        </button>
        <button
          onClick={() => setUploadMethod('manual')}
          className={`px-4 py-2 rounded font-medium ${
            uploadMethod === 'manual' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700'
          }`}
        >
          ✏️ Manual Entry
        </button>
      </div>

      {/* Excel Upload Section */}
      {uploadMethod === 'excel' && (
        <div className="border rounded p-4 bg-gray-50 space-y-3">
          <h3 className="font-semibold text-lg">Excel Upload Instructions</h3>
          <ol className="list-decimal list-inside text-sm space-y-1 text-gray-700">
            <li>Download the Excel template with student list</li>
            <li>Fill in the "Status" column (Present/Absent)</li>
            <li>Add remarks if needed</li>
            <li>Upload the completed Excel file</li>
          </ol>

          <div className="flex gap-2">
            <button
              onClick={downloadTemplate}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              📥 Download Template
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Upload Excel File</label>
            <input
              id="excelInput"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleExcelFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <button
            onClick={handleExcelUpload}
            disabled={loading || !excelFile || !selectedCourse}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Uploading...' : '🚀 Upload Attendance'}
          </button>
        </div>
      )}

      {/* Manual Entry Section */}
      {uploadMethod === 'manual' && (
        <div className="space-y-3">
          {!selectedCourse && (
            <div className="text-center text-gray-500 py-8">
              Please select a course to load students
            </div>
          )}

          {selectedCourse && data.length === 0 && !loading && (
            <div className="text-center text-gray-500 py-8">
              No students enrolled in this course
            </div>
          )}

          {data.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b bg-gray-100">
                    <tr>
                      <th className="p-2">Student ID</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Status</th>
                      <th className="p-2">Remark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((s, i) => (
                      <tr key={s.id} className="border-b hover:bg-gray-50">
                        <td className="p-2">{s.id}</td>
                        <td className="p-2">{s.name}</td>
                        <td className="p-2">
                          <select
                            value={s.status}
                            onChange={(e) => handleStatusChange(i, e.target.value)}
                            className="border rounded p-1 w-full"
                          >
                            <option>Present</option>
                            <option>Absent</option>
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={s.remark}
                            onChange={(e) => handleRemarkChange(i, e.target.value)}
                            className="border rounded p-1 w-full"
                            placeholder="Optional"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleManualSubmit}
                  disabled={loading}
                  className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                >
                  {loading ? 'Submitting...' : 'Submit Attendance'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Message Display */}
      {message && (
        <div className={`mt-4 p-3 rounded text-center font-medium ${
          message.includes('✅') ? 'bg-green-100 text-green-800' : 
          message.includes('❌') ? 'bg-red-100 text-red-800' : 
          'bg-blue-100 text-blue-800'
        }`}>
          {message}
        </div>
      )}
    </div>
  );
};

export default AttendanceTable;
