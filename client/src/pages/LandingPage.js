import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Landing/Header';
import Footer from '../components/Landing/Footer';

const LandingPage = () => {
  const navigate = useNavigate();

  // Create refs for sections
  const heroSectionRef = useRef(null);
  const keyFeaturesRef = useRef(null);
  const footerRef = useRef(null);

  // Scroll to a specific section
  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };


  return (
    <div>
      <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6">
        <Header
          onNavigate={(section) => {
            if (section === 'home') scrollToSection(heroSectionRef);
            else if (section === 'features') scrollToSection(keyFeaturesRef);
            else if (section === 'contact') scrollToSection(footerRef);
          }}
        />

        {/* Hero Section */}
        <div ref={heroSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">Welcome to the C-Assist System </h1>
              <p className="text-xl text-gray-600 mb-8">Empowering students, lecturers, and administrators to succeed</p>
              <div className="flex space-x-4">
                <button
                  onClick={() => navigate("/components/LoginForm")}
                  className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700"
                >
                  Login
                </button>
                <button onClick={() => navigate('/create-account')} 
                className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700">
                  Create Account
                </button>
              </div>
            </div>
           <div>
            <img src="/graduation.png" alt="Graduation celebration" className="w-full h-auto rounded-lg shadow-lg" />
          </div>
          </div>
        </div>

        {/* Choose Your Role Section */}
        <div className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Choose Your Role</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Student */}
              <div className="text-center p-8 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎓</span>
                </div>
                <h3 className="text-xl font-semibold mb-4">Student</h3>
                <p className="text-gray-600 mb-6">Access your courses, materials, grades, and updates</p>
                <button
                  onClick={() => navigate("/components/LoginForm")}
                  className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
                >
                  Enter Dashboard
                </button>
              </div>

              {/* Lecturer */}
              <div className="text-center p-8 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">👨‍🏫</span>
                </div>
                <h3 className="text-xl font-semibold mb-4">Lecturer</h3>
                <p className="text-gray-600 mb-6">Manage course content, track attendance, and support students</p>
                <button
                  onClick={() => navigate("/components/LoginForm")}
                  className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700"
                >
                  Enter Dashboard
                </button>
              </div>

              {/* Admin */}
              <div className="text-center p-8 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚙️</span>
                </div>
                <h3 className="text-xl font-semibold mb-4">Admin</h3>
                <p className="text-gray-600 mb-6">Oversee the LMS, manage users, and handle platform-wide tasks</p>
                <button
                  onClick={() => navigate("/components/LoginForm")}
                  className="w-full bg-orange-600 text-white py-2 rounded-md hover:bg-orange-700"
                >
                  Enter Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Key Features */}
        <div ref={keyFeaturesRef} className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Key Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="flex items-start">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-xl">📚</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Course Management</h3>
                  <p className="text-gray-600">Organize and manage your courses efficiently</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-xl">📝</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Assignments & Exams</h3>
                  <p className="text-gray-600">Create and grade assessments easily</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-xl">👥</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Attendance Tracking</h3>
                  <p className="text-gray-600">Monitor student attendance in real-time</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-xl">📢</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Announcements</h3>
                  <p className="text-gray-600">Keep everyone updated with important news</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-xl">📅</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Timetable</h3>
                  <p className="text-gray-600">Access and manage schedules effortlessly</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-xl">💳</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Payment Portal</h3>
                  <p className="text-gray-600">Handle all financial transactions securely</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Footer Section */}
      <div ref={footerRef}>
        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;
