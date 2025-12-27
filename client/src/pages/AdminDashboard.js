import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Dashboard/admin/Sidebar';
import Header from '../components/Dashboard/admin/Header';
import MetricCard from '../components/Dashboard/admin/MetricCard';
import UserTable from '../components/Dashboard/admin/UserTable';
import ActivityChart from '../components/Dashboard/admin/ActivityChart';
import CoursePieChart from '../components/Dashboard/admin/CoursePieChart';
import NoticeList from '../components/Dashboard/admin/NoticeList';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeCourses: 0,
    totalRevenue: 0,
    courseCompletion: 0,
    users: [],
    payments: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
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

      // Fetch all users
      const usersRes = await fetch('/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        // Accept both paginated response { users, pagination } and plain array
        const usersList = Array.isArray(usersData) ? usersData : (usersData.users || []);
        const students = usersList.filter(u => u.role === 'Student').length;
        setStats(prev => ({
          ...prev,
          totalStudents: students,
          users: usersList
        }));
      }

      // Fetch courses (via admin context or general endpoint)
      try {
        const coursesRes = await fetch('/api/courses', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          setStats(prev => ({
            ...prev,
            activeCourses: coursesData.length || 0
          }));
        }
      } catch (err) {
        console.log('Courses endpoint not available for admin');
      }

      // Fetch payments
      try {
        const paymentsRes = await fetch('/api/payments', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (paymentsRes.ok) {
          const paymentsData = await paymentsRes.json();
          const totalRevenue = paymentsData.reduce((sum, p) => sum + (p.amount || 0), 0);
          setStats(prev => ({
            ...prev,
            totalRevenue: totalRevenue || 0,
            payments: paymentsData || []
          }));
        }
      } catch (err) {
        console.log('Payments endpoint error');
      }

      // Calculate course completion (mock for now)
      setStats(prev => ({
        ...prev,
        courseCompletion: 78 // Can be calculated from actual course data
      }));
    } catch (err) {
      console.error('Admin dashboard error:', err);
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

      <main className='flex-1 p-4 lg:p-6 bg-white w-full min-w-0'>
      <Header />

        {error && <div className="p-4 bg-red-100 text-red-700 rounded my-4">{error}</div>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 my-4">
          <MetricCard
            title="Total Students"
            value={stats.totalStudents.toLocaleString()}
            change="+12%"
          />
          <MetricCard
            title="Active Courses"
            value={stats.activeCourses}
            change="+5%"
          />
          <MetricCard
            title="Total Revenue"
            value={`$${stats.totalRevenue.toLocaleString()}`}
            change="+8%"
          />
          <MetricCard
            title="Course Completion"
            value={`${stats.courseCompletion}%`}
            change="-3%"
          />
        </div>

        <div className="overflow-x-auto">
          <UserTable users={stats.users} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 mt-4">
          <ActivityChart />
          <CoursePieChart />
        </div>

        <NoticeList />
      </main>
    </div>
      
  );
};

export default AdminDashboard;