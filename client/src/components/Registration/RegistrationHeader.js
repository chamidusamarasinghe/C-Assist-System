import React from 'react';

const RegistrationHeader = () => (
  <header className="w-full bg-white shadow px-6 py-4 flex justify-between items-center">
    {/* Logo / Branding */}
    <div className="text-xl font-bold text-indigo-600">UniLMS</div>

    {/* Optional Nav Links (can extend later) */}
    <nav className="hidden md:flex space-x-6 text-sm text-gray-600">
      <button className="hover:text-indigo-600">About</button>
      <button className="hover:text-indigo-600">Contact</button>
      <button className="hover:text-indigo-600">Help</button>
    </nav>

    {/* Login CTA */}
    <div>
      <button className="bg-indigo-600 text-white px-4 py-2 rounded text-sm">Login</button>
    </div>
  </header>
);

export default RegistrationHeader;
