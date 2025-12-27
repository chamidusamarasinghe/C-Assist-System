import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../../components/Dashboard/student/Header';
import AttendanceStats from '../../components/student_pages/AttendanceStats';
import AttendanceTable from '../../components/student_pages/AttendanceTable';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';

const StudentAttendance = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const courseIdFilter = searchParams.get('courseId');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('token');
        const res = await fetch('/api/attendance/student/summary', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || 'Failed to load attendance');
        }
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error('Attendance summary error:', err);
        setError('Unable to load attendance. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Attendance Overview</h1>
            <p className="text-sm text-gray-600">Track your attendance and participation across courses</p>
          </div>

          {error && (
            <div className="p-3 rounded bg-red-100 text-red-700">{error}</div>
          )}

          <AttendanceStats stats={summary} />
          <AttendanceTable 
            courses={courseIdFilter 
              ? (summary?.courses || []).filter(c => c.courseId === courseIdFilter) 
              : (summary?.courses || [])} 
            loading={loading} 
          />
        </main>
      </div>
    </div>
  );
};

export default StudentAttendance;
