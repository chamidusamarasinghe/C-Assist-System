import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginForm.css';

const LoginForm = () => {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        if (data.role === 'Student') navigate('/dashboard/student');
        else if (data.role === 'Lecturer') navigate('/dashboard/lecturer');
        else if (data.role === 'Admin') navigate('/dashboard/admin');
        else navigate(`/${data.role?.toLowerCase()}-dashboard`);
      } else {
        setError(data.message || 'Invalid username/email or password');
      }
    } catch (err) {
      setError('Server error');
    }
  };

  return (
    <div className="min-h-screen flex">

      <div className="flex-1 flex items-center justify-center p-8 bg-cover bg-center" style={{ backgroundImage: "url('/library.png')" }}>
        <div className="max-w-md w-full bg-white bg-opacity-80 p-6 rounded-lg shadow-lg">
          <div className="flex items-center mb-8">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white font-bold">🎓</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">C-Assist</span>
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to C-Assist</h1>
          <p className="text-gray-600 mb-8">Your Digital Learning Journey Starts Here</p>
        </div>
        {/* <img src="/library.png" alt="Students studying in library" className="w-full h-auto rounded-lg shadow-lg" /> */}
      </div>

      <div className="w-1/2 p-10 flex flex-col justify-center">
        <h2 className="text-2xl mb-4">Login</h2>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <select 
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mb-3 p-2 border rounded"
          >
            <option value="student">Student</option>
            <option value="lecturer">Lecturer</option>
            <option value="admin">Admin</option>
          </select>

          <input 
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mb-3 p-2 border rounded"
            placeholder="Username (optional)"
          />

          <input 
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-3 p-2 border rounded"
            placeholder="Email (optional)"
          />

          <input 
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-3 p-2 border rounded"
            placeholder="Password"
            required
          />

          <div className="flex justify-between text-sm mb-3">
            <label>
              <input 
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              /> Remember Me
            </label>
            <a href="/forgot-password" className="text-blue-600">Forgot Password?</a>
          </div>

          {error && <p className="text-red-600 text-sm text-center">{error}</p>}

          <button type="submit" className="bg-blue-600 text-white py-2 rounded">
            Login
          </button>
        </form>

        <div className="mt-4 text-xs text-center">
          <a href="/privacy">Privacy Policy</a> | <a href="/terms">Terms of Service</a>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
