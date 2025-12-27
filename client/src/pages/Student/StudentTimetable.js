import React, { useEffect, useState } from 'react';
import Header from '../../components/Dashboard/student/Header';
import TimetableGrid from '../../components/student_pages/TimetableGrid';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';

const StudentTimetable = () => {
  const [weekInfo, setWeekInfo] = useState(null);

  useEffect(() => {
    const fetchWeekInfo = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/courses/schedule', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setWeekInfo(data.weekInfo);
        }
      } catch (err) {
        console.error('Error fetching week info:', err);
      }
    };
    fetchWeekInfo();
  }, []);

  const formatDateRange = () => {
    if (!weekInfo || !weekInfo.start || !weekInfo.end) {
      return 'Loading...';
    }
    const start = new Date(weekInfo.start);
    const end = new Date(weekInfo.end);
    return `Schedule for ${start.toLocaleDateString()} – ${end.toLocaleDateString()}`;
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-6">
          <h1 className="text-2xl font-bold text-gray-800">Weekly Timetable</h1>
          <p className="text-sm text-gray-600">{formatDateRange()}</p>
          <TimetableGrid />
        </main>
      </div>
    </div>
  );
};

export default StudentTimetable;
