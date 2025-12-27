import React, { useState, useEffect } from 'react';
import { FaHome, FaBook, FaCalendarAlt, FaClipboardList, FaVideo, FaBell, FaCreditCard, FaUser, FaBars, FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const StudentSidebar = () =>{
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { icon: <FaHome />, label: 'Dashboard', path: '/dashboard/student' },
    { icon: <FaBook />, label: 'My Courses', path: '/student-courses'},
    { icon: <FaCalendarAlt />, label: 'Time table', path: '/student-time-table' },
    { icon: <FaClipboardList />, label: 'Assignments', path: '/student-assignments' },
    { icon: <FaClipboardList />, label: 'Blogs', path: '/student-blog' },
    { icon: <FaVideo />, label: 'Reference Videos', path: '/student-videos' },
    { icon: <FaBell />, label: 'Notices', path: '/student-notices' },
    { icon: <FaHome />, label: 'Attendences', path: '/student-attendences' },
    { icon: <FaCreditCard />, label: 'Payments', path: '/student-payments' },
    { icon: <FaUser />, label: 'Profile Settings', path: '/student-settings' }
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-white p-3 rounded-lg shadow-lg text-gray-600 hover:text-indigo-600"
      >
        <FaBars size={20} />
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        ${isOpen ? 'w-64' : 'w-20'} 
        min-h-screen bg-white shadow-md p-6 transition-all duration-300 relative
        lg:relative fixed top-0 left-0 z-40
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="hidden lg:block absolute top-4 right-4 text-gray-600 hover:text-indigo-600 transition"
        >
          {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
        <button
          onClick={() => setIsMobileMenuOpen(false)}
          className="lg:hidden absolute top-4 right-4 text-gray-600 hover:text-indigo-600 transition"
        >
          <FaTimes size={20} />
        </button>
        {isOpen && <h2 className="text-xl font-bold mb-6">Student Panel</h2>}
        <nav className="space-y-4 text-sm mt-12">
          {navItems.map(({ icon, label, path }) => (
            <button
              key={label}
              onClick={() => {
                navigate(path);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-3 bg-white text-gray-800 px-4 py-2 rounded shadow hover:bg-gray-100 hover:text-blue-600 w-full text-left"
              title={!isOpen ? label : ''}
            >
              {icon} {isOpen && label}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default StudentSidebar;
