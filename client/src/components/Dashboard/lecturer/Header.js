import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileAvatar from '../../common/ProfileAvatar';

const Header = () => {
  const navigate = useNavigate();
  return (
    <header className="flex justify-between items-center mb-6 flex-wrap gap-4 ml-16 lg:ml-0">
      <h1 className="text-xl lg:text-2xl font-bold text-gray-800">Lecturer Dashboard</h1>
      <div className="flex items-center gap-2 lg:gap-4">
        <ProfileAvatar settingsPath="/instructor-settings" />
        <button className="bg-red-500 text-white px-3 lg:px-4 py-2 rounded text-sm lg:text-base" onClick={() => navigate('/')}>Logout</button>
      </div>
    </header>
  );
};

export default Header;
