import React from 'react';

const Topbar = () => {
  return (
    <header className="flex justify-between items-center bg-white shadow px-6 py-4 rounded">
      <h1 className="text-xl font-bold">Welcome, Student</h1>
      <div className="space-x-4">
        {/* TODO: Add user avatar or notifications */}
        <button className="bg-blue-600 text-white px-3 py-1 rounded">Profile</button>
        <button className="bg-red-500 text-white px-3 py-1 rounded">Logout</button>
      </div>
    </header>
  );
};

export default Topbar;
