import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileAvatar from '../../common/ProfileAvatar';
import { FaBell, FaClock } from 'react-icons/fa';

const Header = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    fetchUser();
    updateGreeting();
    const interval = setInterval(updateGreeting, 60000); // Update every minute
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
    <header className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex-1 min-w-0 lg:ml-0 ml-16">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 truncate">EduLMS</h1>
          <p className="text-xs lg:text-sm text-gray-600 mt-1 truncate">
            {greeting}, <span className="font-semibold">{user?.name || user?.username || 'Student'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 lg:gap-6">
          {/* Clock/Date */}
          <div className="hidden md:flex items-center gap-2 text-gray-600">
            <FaClock className="text-blue-500" size={18} />
            <span className="text-sm">{new Date().toLocaleDateString()}</span>
          </div>

          {/* Notifications */}
          <button className="relative hover:bg-gray-100 p-2 rounded-full transition">
            <FaBell size={18} className="text-gray-600" />
            <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">3</span>
          </button>

          {/* Profile Section */}
          <div className="flex items-center gap-2 lg:gap-3 border-l border-gray-200 pl-2 lg:pl-6">
            <ProfileAvatar settingsPath="/student-settings" size={40} />
            <div className="hidden md:block">
              <p className="text-sm font-semibold text-gray-800">{user?.name || user?.username}</p>
              <p className="text-xs text-gray-500">{user?.regNumber || 'Student'}</p>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-3 lg:px-4 py-2 rounded transition font-medium text-xs lg:text-sm"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
