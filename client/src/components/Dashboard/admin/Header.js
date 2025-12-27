import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileAvatar from '../../common/ProfileAvatar';
import { FaBell, FaClock, FaCalendarAlt } from 'react-icons/fa';

const Header = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [greeting, setGreeting] = useState('Good morning');
  const [stats, setStats] = useState({
    activeUsers: 0,
    totalCourses: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    fetchUser();
    fetchAdminStats();
    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/users/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    } catch (err) {
      console.error('Error fetching user:', err);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/dashboard/admin-stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats({
          activeUsers: data.activeUsers || 0,
          totalCourses: data.totalCourses || 0,
          totalRevenue: data.totalRevenue || 0
        });
      }
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    }
  };

  const updateGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-md px-4 lg:px-6 py-4 rounded-lg mb-4 lg:mb-6 text-white ml-16 lg:ml-0">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl lg:text-3xl font-bold truncate">
            {greeting}, <span className="text-blue-100">{user?.name || 'Administrator'}</span>
          </h2>
          <p className="text-blue-100 mt-1 flex items-center gap-2 text-xs lg:text-sm">
            <FaCalendarAlt size={14} />
            <span className="hidden md:inline">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span className="md:hidden">{new Date().toLocaleDateString()}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 lg:gap-6">
          {/* System Stats */}
          <div className="hidden xl:flex items-center gap-4 px-4 py-2 bg-white bg-opacity-20 rounded-lg">
            <div className="text-center">
              <p className="text-xs text-blue-100">Active Users</p>
              <p className="text-lg font-bold">{stats.activeUsers}</p>
            </div>
            <div className="text-center border-l border-blue-300 pl-4">
              <p className="text-xs text-blue-100">Courses</p>
              <p className="text-lg font-bold">{stats.totalCourses}</p>
            </div>
            <div className="text-center border-l border-blue-300 pl-4">
              <p className="text-xs text-blue-100">Revenue</p>
              <p className="text-lg font-bold">${(stats.totalRevenue / 1000).toFixed(1)}K</p>
            </div>
          </div>

          {/* Notifications */}
          <button className="relative hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition">
            <FaBell size={18} />
            <span className="absolute top-0 right-0 bg-red-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">5</span>
          </button>

          {/* Profile Section */}
          <div className="flex items-center gap-2 lg:gap-3 border-l border-blue-300 pl-2 lg:pl-6">
            <ProfileAvatar settingsPath="/admin-settings" size={36} />
            <div className="hidden md:block">
              <p className="text-sm font-semibold">Admin Panel</p>
              <p className="text-xs text-blue-100 truncate">{user?.name || 'Administrator'}</p>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-3 lg:px-4 py-2 rounded transition font-medium text-xs lg:text-sm whitespace-nowrap"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
