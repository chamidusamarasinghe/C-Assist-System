import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Dashboard/lecturer/Sidebar';
import Topbar from '../components/Dashboard/lecturer/Topbar';
import StatCard from '../components/Dashboard/lecturer/StatCard';
import CourseCard from '../components/Dashboard/lecturer/CourseCard';
import QuickAction from '../components/Dashboard/lecturer/QuickAction';
import ActivityFeed from '../components/Dashboard/lecturer/ActivityFeed';

const LecturerDashboard = () => {
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({
    activeCourses: 0,
    enrolledStudents: 0,
    todayClasses: 0,
    pendingAssignments: 0
  });
  const [schedule, setSchedule] = useState({
    today: { classes: 0, totalHours: 0, totalStudents: 0, courses: 0 },
    weeklyHours: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLecturerData();
  }, []);

  const fetchLecturerData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Fetch user info
      const userRes = await fetch('/api/users/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (userRes.ok) {
        const userData = await userRes.json();
        setUser(userData);
      }

      // Fetch courses
      const coursesRes = await fetch('/api/courses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (coursesRes.ok) {
        const coursesData = await coursesRes.json();
        setCourses(coursesData || []);
      }

      // Fetch stats
      const statsRes = await fetch('/api/courses/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(prev => ({
          ...prev,
          activeCourses: statsData.activeCourses || 0,
          enrolledStudents: statsData.enrolledStudents || 0,
          todayClasses: statsData.todayClasses || 0
        }));
      }

      // Fetch assignment stats
      const assignRes = await fetch('/api/assignments/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (assignRes.ok) {
        const assignData = await assignRes.json();
        setStats(prev => ({
          ...prev,
          pendingAssignments: assignData.pending || 0
        }));
      }

      // Fetch schedule
      const scheduleRes = await fetch('/api/courses/schedule', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (scheduleRes.ok) {
        const scheduleData = await scheduleRes.json();
        setSchedule(scheduleData);
      }
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center w-full min-w-0">
          <p className="text-gray-500">Loading dashboard...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-4 lg:p-6 w-full min-w-0">
        <Topbar />

        {error && <div className="p-4 bg-red-100 text-red-700 rounded mb-4">{error}</div>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-4 lg:mb-6">
          <StatCard title="Active Courses" value={stats.activeCourses} />
          <StatCard title="Total Students" value={stats.enrolledStudents} />
          <StatCard title="Today's Classes" value={schedule?.today?.classes ?? 0} />
          <StatCard title="Weekly Hours" value={schedule?.today?.totalHours ?? 0} />
        </div>

        <h2 className="text-lg lg:text-xl font-semibold mb-3">My Courses ({courses.length})</h2>
        {courses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4 mb-4 lg:mb-6">
            {courses.map((course) => (
              <CourseCard
                key={course._id}
                name={course.title || course.name}
                students={course.students?.length || 0}
                progress={Math.floor(Math.random() * 100)}
              />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 mb-6">No courses assigned yet</p>
        )}

        <h2 className="text-lg lg:text-xl font-semibold mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4 mb-4 lg:mb-6">
          <QuickAction label="Upload Video Lecture" />
          <QuickAction label="Take Attendance" />
          <QuickAction label="Post Announcement" />
        </div>

        <ActivityFeed />
      </main>
    </div>
  );
};

export default LecturerDashboard;
