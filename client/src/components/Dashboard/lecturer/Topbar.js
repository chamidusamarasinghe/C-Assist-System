import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileAvatar from '../../common/ProfileAvatar';
import { FaBell, FaClock, FaCalendarAlt } from 'react-icons/fa';

const Topbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    fetchUser();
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
    <header className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4 mb-4 lg:mb-6 rounded-lg">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl lg:text-3xl font-bold text-gray-800 truncate">
            {greeting}, <span className="text-blue-600">{user?.name || 'Lecturer'}</span>
          </h2>
          <p className="text-xs lg:text-sm text-gray-600 mt-1 flex items-center gap-2">
            <FaCalendarAlt size={14} />
            <span className="hidden md:inline">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span className="md:hidden">{new Date().toLocaleDateString()}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 lg:gap-6">
          {/* Quick Stats */}
          <div className="hidden xl:flex items-center gap-4 px-4 py-2 bg-blue-50 rounded-lg">
            <div className="text-center">
              <p className="text-xs text-gray-600">Today's Classes</p>
              <p className="text-lg font-bold text-blue-600">3</p>
            </div>
            <div className="text-center border-l border-blue-200 pl-4">
              <p className="text-xs text-gray-600">Students</p>
              <p className="text-lg font-bold text-blue-600">128</p>
            </div>
          </div>

          {/* Notifications */}
          <button className="relative hover:bg-gray-100 p-2 rounded-full transition">
            <FaBell size={18} className="text-gray-600" />
            <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">2</span>
          </button>

          {/* Profile Section */}
          <div className="flex items-center gap-2 lg:gap-3 border-l border-gray-200 pl-2 lg:pl-6">
            <ProfileAvatar settingsPath="/instructor-settings" size={36} />
            <div className="hidden md:block">
              <p className="text-sm font-semibold text-gray-800 truncate">{user?.name || 'Lecturer'}</p>
              <p className="text-xs text-gray-500">Instructor</p>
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

export default Topbar;
