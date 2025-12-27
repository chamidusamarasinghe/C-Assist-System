import React from 'react';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const navigate = useNavigate();

  return (
    <header className="flex justify-between items-center bg-white shadow px-6 py-4 rounded">
      <h1 className="text-xl font-bold">Welcome, Lecturer</h1>
      <div className="space-x-4">
        {/* TODO: Add user avatar or notifications */}
        <button className="bg-blue-600 text-white px-3 py-1 rounded">Profile</button>
        <button
          className="bg-red-500 text-white px-3 py-1 rounded"
          onClick={() => navigate('/')}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
