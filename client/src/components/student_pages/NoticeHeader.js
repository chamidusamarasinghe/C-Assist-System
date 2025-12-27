import React from 'react';
import { FaBell } from 'react-icons/fa';

const navLinks = [
  'Dashboard', 'Courses', 'Calendar',
  'Assignments', 'Noticeboard', 'Payments'
];

const Header = () => (
  <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
    <div className="font-bold text-xl text-blue-600">EduLMS</div>

    <nav className="hidden md:flex space-x-6 text-sm text-gray-700">
      {navLinks.map((label, i) => (
        <button key={i} className="hover:text-blue-600">{label}</button>
      ))}
    </nav>

    <div className="flex items-center gap-4">
      <FaBell className="text-gray-500 hover:text-blue-600 cursor-pointer" />
      <div className="w-8 h-8 bg-gray-300 rounded-full" />
    </div>
  </header>
);

export default Header;
