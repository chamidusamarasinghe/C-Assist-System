import React from 'react';
import RegistrationForm from '../components/Registration/RegistrationForm';
import RegistrationFooter from '../components/Registration/RegistrationFooter';

const Register = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
    <div className="grid md:grid-cols-2 flex-grow">
      {/* Left section with image and text */}
      <div className="bg-cover bg-center text-white flex items-center justify-center p-8"
           style={{ backgroundImage: 'url(/register.png)' }}>
        <div className="max-w-md space-y-4 text-center">
          <h1 className="text-3xl font-bold">Join Our Learning Community</h1>
          <p className="text-lg">Transform your education journey with UniLMS</p>
        </div>
      </div>

      {/* Right section with registration form */}
      <div className="bg-white p-8 flex items-center justify-center">
        <RegistrationForm />
      </div>
    </div>

    <RegistrationFooter />
  </div>
);

export default Register;
