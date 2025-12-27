import React, { useEffect, useState } from 'react';

const statusColor = {
  good: 'text-green-600',
  warning: 'text-yellow-600',
  danger: 'text-red-600'
};

const AttendanceViewer = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    const fetchUserAndCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Fetch user role first
        const userRes = await fetch('/api/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (userRes.ok) {
          const userData = await userRes.json();
          setUserRole(userData.role);
          
          // Fetch courses based on role
          let coursesEndpoint = '/api/lecturer-courses/my-courses'; // default for lecturer
          
          if (userData.role === 'Admin') {
            coursesEndpoint = '/api/courses/all';
          } else if (userData.role === 'Student') {
            coursesEndpoint = '/api/courses/mine';
          }
          
          const res = await fetch(coursesEndpoint, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (!res.ok) {
            setMessage('Unable to load courses');
            return;
          }
          
          const data = await res.json();
          setCourses(data);
          if (data.length > 0) {
            const firstId = data[0]._id || data[0].id;
            setSelectedCourse(firstId || '');
          }
        }
      } catch (err) {
        setMessage('Error loading courses');
      }
    };
    fetchUserAndCourses();
  }, []);

  useEffect(() => {
    const fetchSummary = async () => {
      if (!selectedCourse) {
        setStudents([]);
        return;
      }
      try {
        setLoading(true);
        setMessage('');
        const token = localStorage.getItem('token');
        console.log('Fetching attendance for course:', selectedCourse);
        const res = await fetch(`/api/attendance/lecturer/summary/${selectedCourse}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        console.log('Response status:', res.status);
        if (!res.ok) {
          const text = await res.text();
          console.error('API error:', text);
          throw new Error(text || 'Failed to load attendance');
        }
        const data = await res.json();
        console.log('Attendance data:', data);
        const course = (data.courses || []).find(c => c.courseId === selectedCourse) || (data.courses || [])[0];
        setStudents(course ? course.students || [] : []);
      } catch (err) {
        console.error('Error fetching summary:', err);
        setMessage('Unable to load attendance summary: ' + err.message);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [selectedCourse]);

  return (
    <div className="bg-white shadow rounded p-6 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">View Student Attendance</h2>
          <p className="text-sm text-gray-600">Select a course to see per-student attendance</p>
        </div>
        <div className="min-w-[220px]">
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full border rounded p-2"
          >
            <option value="">-- Choose Course --</option>
            {courses.map(c => {
              const id = c.id || c._id;
              return (
                <option key={id} value={id}>
                  {(c.title || c.name || 'Course') + (c.code ? ` (${c.code})` : '')}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {message && (
        <div className="p-3 rounded bg-red-100 text-red-700">{message}</div>
      )}

      {loading ? (
        <div className="text-center text-gray-500">Loading attendance...</div>
      ) : students.length === 0 ? (
        <div className="text-center text-gray-500">No attendance records for this course yet</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b text-gray-700">
              <tr>
                <th>Student</th>
                <th>Reg Number</th>
                <th>Attended</th>
                <th>Total Classes</th>
                <th>Attendance %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.studentId} className="border-b">
                  <td>{s.name}</td>
                  <td>{s.regNumber}</td>
                  <td>{s.attended}</td>
                  <td>{s.totalClasses}</td>
                  <td>{s.percent}%</td>
                  <td className={statusColor[s.status] || 'text-gray-600'}>{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceViewer;
