import React, { useState, useEffect, useCallback } from 'react';

const AdminAttendanceTable = () => {
  const [data, setData] = useState([]);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [excelFile, setExcelFile] = useState(null);
  const [uploadMethod, setUploadMethod] = useState('excel'); // 'excel' or 'manual'

  // Fetch departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/courses/departments', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setDepartments(data);
        }
      } catch (err) {
        console.error('Failed to load departments', err);
      }
    };
    fetchDepartments();
  }, []);

  // Fetch all courses (admin can see all)
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setMessage('Please log in to continue');
          return;
        }
        
        let url = 'http://localhost:5000/api/courses/all';
        const params = new URLSearchParams();
        if (selectedDepartment) params.append('department', selectedDepartment);
        if (selectedYear) params.append('year', selectedYear);
        if (selectedSemester) params.append('semester', selectedSemester);
        
        if (params.toString()) url += '?' + params.toString();
        
        const res = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
          const coursesData = await res.json();
          setCourses(coursesData);
          if (coursesData.length === 0) {
            setMessage('No courses found for selected filters.');
          } else {
            setMessage('');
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
  }, [selectedDepartment, selectedYear, selectedSemester]);

  const fetchStudentsByCourse = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/attendance/students/${selectedCourse}`, {
        headers: { 'Authorization': `Bearer ${token}` }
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
  }, [selectedCourse]);

  // Fetch students when course is selected
  useEffect(() => {
    if (selectedCourse && uploadMethod === 'manual') {
      fetchStudentsByCourse();
    }
  }, [selectedCourse, uploadMethod, fetchStudentsByCourse]);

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
        ? `http://localhost:5000/api/attendance/template/${selectedCourse}`
        : 'http://localhost:5000/api/attendance/template';
      
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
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
      const res = await fetch('http://localhost:5000/api/attendance/upload-excel', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        const result = await res.json();
        setMessage(`✅ ${result.message || 'Attendance uploaded successfully'}`);
        setExcelFile(null);
        document.getElementById('excelFileInput').value = '';
      } else {
        const error = await res.json();
        setMessage(`❌ ${error.message || 'Upload failed'}`);
      }
    } catch (err) {
      console.error('Upload error:', err);
      setMessage('❌ Error uploading file');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async () => {
    if (!selectedCourse) {
      setMessage('Please select a course');
      return;
    }
    if (data.length === 0) {
      setMessage('No students loaded');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const attendanceRecords = data.map(student => ({
        studentId: student._id,
        status: student.status || 'Absent'
      }));

      const res = await fetch('http://localhost:5000/api/attendance', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          courseId: selectedCourse,
          date: selectedDate,
          attendance: attendanceRecords
        })
      });

      if (res.ok) {
        const result = await res.json();
        setMessage(`✅ ${result.message || 'Attendance saved successfully'}`);
        setData([]);
        setSelectedCourse('');
      } else {
        const error = await res.json();
        setMessage(`❌ ${error.message || 'Save failed'}`);
      }
    } catch (err) {
      console.error('Submit error:', err);
      setMessage('❌ Error saving attendance');
    } finally {
      setLoading(false);
    }
  };

  const toggleAttendance = (index) => {
    const newData = [...data];
    const currentStatus = newData[index].status || 'Absent';
    newData[index].status = currentStatus === 'Present' ? 'Absent' : 'Present';
    setData(newData);
  };

  return (
    <div className="bg-white shadow rounded p-6">
      <h2 className="text-xl font-semibold mb-4">Attendance Management</h2>

      {/* Filter Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded">
        <div>
          <label className="block text-sm font-medium mb-1">Department</label>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="w-full border p-2 rounded text-sm"
          >
            <option value="">All Departments</option>
            {departments.map((dept, idx) => (
              <option key={idx} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Year</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-full border p-2 rounded text-sm"
          >
            <option value="">All Years</option>
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Semester</label>
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="w-full border p-2 rounded text-sm"
          >
            <option value="">All Semesters</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full border p-2 rounded text-sm"
          />
        </div>
      </div>

      {/* Upload Method Toggle */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Upload Method</label>
        <div className="flex gap-4">
          <button
            onClick={() => setUploadMethod('excel')}
            className={`px-4 py-2 rounded text-sm ${
              uploadMethod === 'excel' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            📊 Excel Upload
          </button>
          <button
            onClick={() => setUploadMethod('manual')}
            className={`px-4 py-2 rounded text-sm ${
              uploadMethod === 'manual' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            ✍️ Manual Entry
          </button>
        </div>
      </div>

      {/* Course Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Select Course *</label>
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="w-full border p-2 rounded text-sm"
          disabled={loading}
        >
          <option value="">-- Select a Course --</option>
          {courses.map((course) => (
            <option key={course._id} value={course._id}>
              {course.code} - {course.name} ({course.department})
            </option>
          ))}
        </select>
      </div>

      {/* Excel Upload Section */}
      {uploadMethod === 'excel' && (
        <div className="border rounded p-4 mb-4 bg-blue-50">
          <h3 className="font-semibold mb-3">Excel Upload</h3>
          
          <div className="mb-3">
            <button
              onClick={downloadTemplate}
              className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700"
              disabled={loading}
            >
              📥 Download Template
            </button>
            {selectedCourse && (
              <span className="ml-2 text-sm text-gray-600">
                (Template includes enrolled students for selected course)
              </span>
            )}
          </div>

          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Upload Excel File</label>
            <input
              type="file"
              id="excelFileInput"
              accept=".xlsx,.xls"
              onChange={handleExcelFileChange}
              className="w-full border p-2 rounded text-sm"
              disabled={loading}
            />
          </div>

          <button
            onClick={handleExcelUpload}
            disabled={!excelFile || !selectedCourse || loading}
            className="bg-blue-600 text-white px-6 py-2 rounded text-sm hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Uploading...' : '📤 Upload Attendance'}
          </button>
        </div>
      )}

      {/* Manual Entry Section */}
      {uploadMethod === 'manual' && (
        <div className="border rounded p-4 mb-4">
          <h3 className="font-semibold mb-3">Manual Entry</h3>
          
          {selectedCourse && data.length > 0 ? (
            <>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 sticky top-0">
                    <tr>
                      <th className="p-2 text-left">Reg Number</th>
                      <th className="p-2 text-left">Student Name</th>
                      <th className="p-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((student, index) => (
                      <tr key={student._id} className="border-b hover:bg-gray-50">
                        <td className="p-2">{student.regNumber}</td>
                        <td className="p-2">{student.name}</td>
                        <td className="p-2 text-center">
                          <button
                            onClick={() => toggleAttendance(index)}
                            className={`px-3 py-1 rounded text-xs font-medium ${
                              student.status === 'Present'
                                ? 'bg-green-500 text-white'
                                : 'bg-red-500 text-white'
                            }`}
                          >
                            {student.status || 'Absent'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <button
                onClick={handleManualSubmit}
                disabled={loading}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded text-sm hover:bg-blue-700 disabled:bg-gray-400"
              >
                {loading ? 'Saving...' : '💾 Save Attendance'}
              </button>
            </>
          ) : (
            <p className="text-gray-500 text-sm">
              {selectedCourse ? 'Loading students...' : 'Please select a course to load students'}
            </p>
          )}
        </div>
      )}

      {/* Message Display */}
      {message && (
        <div className={`mt-4 p-3 rounded text-sm ${
          message.includes('✅') || message.includes('successfully') 
            ? 'bg-green-100 text-green-800' 
            : message.includes('❌') || message.includes('Failed') || message.includes('Error')
            ? 'bg-red-100 text-red-800'
            : 'bg-blue-100 text-blue-800'
        }`}>
          {message}
        </div>
      )}
    </div>
  );
};

export default AdminAttendanceTable;
