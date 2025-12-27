import React, { useEffect, useState } from 'react';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';
import Header from '../../components/Dashboard/student/Header';
import MetricCard from '../../components/Dashboard/student/MetricCard';
import CourseCard from '../../components/Dashboard/student/CourseCard';
import ScheduleList from '../../components/Dashboard/student/ScheduleList';
import NoticeList from '../../components/Dashboard/student/NoticeList';

const StudentDashboard = () => {
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState({
    overallPercentage: 0,
    activeCourses: 0,
    classesThisWeek: 0,
    perfectAttendance: 0,
    courses: []
  });
  const [assignments, setAssignments] = useState({
    pending: 0,
    submitted: 0,
    overdue: 0
  });
  const [schedule, setSchedule] = useState({
    schedule: [],
    weekInfo: {}
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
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
      const coursesRes = await fetch('/api/courses/mine', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (coursesRes.ok) {
        const coursesData = await coursesRes.json();
        setCourses(coursesData || []);
      }

      // Fetch attendance summary
      const attendanceRes = await fetch('/api/attendance/student/summary', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (attendanceRes.ok) {
        const attendanceData = await attendanceRes.json();
        setAttendance(attendanceData);
      }

      // Fetch assignment stats
      const assignmentsRes = await fetch('/api/assignments/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (assignmentsRes.ok) {
        const assignmentsData = await assignmentsRes.json();
        setAssignments(assignmentsData);
      }

      // Fetch student schedule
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
        <StudentSidebar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1 w-full min-w-0">
        <Header />
        <main className="p-4 lg:p-6 space-y-4 lg:space-y-6">
          {error && <div className="p-4 bg-red-100 text-red-700 rounded">{error}</div>}

          {/* Metrics Section */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            <MetricCard
              title="Active Courses"
              value={courses.length}
              color="blue"
            />
            <MetricCard
              title="Attendance Rate"
              value={`${attendance.overallPercentage}%`}
              color="green"
            />
            <MetricCard
              title="Pending Assignments"
              value={assignments.pending}
              color="yellow"
            />
            <MetricCard
              title="Classes This Week"
              value={attendance.classesThisWeek}
              color="purple"
            />
          </div>

          {/* My Courses Section */}
          <div className="space-y-4">
            <h2 className="text-base lg:text-lg font-semibold text-gray-800">My Courses ({courses.length})</h2>
            {courses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                {courses.map((course) => (
                  <CourseCard
                    key={course._id}
                    courseId={course._id}
                    title={course.title || course.name}
                    instructor={course.lecturer?.name || 'N/A'}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No courses enrolled yet</p>
            )}
          </div>

          {/* Schedule & Notices */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            <ScheduleList schedule={schedule.schedule} />
            <NoticeList />
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
