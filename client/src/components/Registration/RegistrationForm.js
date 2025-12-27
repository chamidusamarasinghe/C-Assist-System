import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// ...existing code...
const RegistrationForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role: '',
    name: '',
    email: '',
    username: '',
    password: '',
    confirm: '',
    regNumber: '',
    program: '',
    batch: '',
    department: '',
    employeeId: '',
    agreed: false
  });
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Use explicit backend URL in development to avoid proxy ambiguity
      const apiBase = (window.location.hostname === 'localhost') ? 'http://localhost:5000' : '';

      const payload = {
        name: form.name,
        email: form.email,
        username: form.username,
        password: form.password,
        role: form.role,
        regNumber: form.regNumber,
        program: form.program,
        batch: form.batch,
        agreed: form.agreed,
        department: form.department,
        employeeId: form.employeeId
      };

      console.log('Register payload:', payload);

      const res = await fetch(`${apiBase}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => null);
      console.log('Register response:', res.status, data);
      if (res.ok) {
        if (form.role === 'Student') navigate('/dashboard/student');
        else if (form.role === 'Lecturer') navigate('/dashboard/lecturer');
        else if (form.role === 'Admin') navigate('/dashboard/admin');
      } else {
        alert(data?.message || 'Registration failed');
      }
    } catch (err) {
      alert('Server error');
    }
  };

  return (
    <form className="w-full max-w-md space-y-4" onSubmit={handleSubmit}>
      <h2 className="text-xl font-bold text-gray-800 text-center mb-4">Create Your Account</h2>

      <select name="role" onChange={handleChange} value={form.role}
              className="border rounded p-2 w-full text-sm">
        <option value="">Select Role</option>
        <option value="Student">Student</option>
        <option value="Lecturer">Lecturer</option>
        <option value="Admin">Admin</option>
      </select>

      <input type="text" name="name" placeholder="Full Name" value={form.name} onChange={handleChange}
             className="border rounded p-2 w-full text-sm" />
      <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange}
             className="border rounded p-2 w-full text-sm" />
      <input type="text" name="username" placeholder="Username" value={form.username} onChange={handleChange}
             className="border rounded p-2 w-full text-sm" />
      <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange}
             className="border rounded p-2 w-full text-sm" />
      <input type="password" name="confirm" placeholder="Confirm Password" value={form.confirm} onChange={handleChange}
             className="border rounded p-2 w-full text-sm" />
      <input type="text" name="regNumber" placeholder="Registration Number" value={form.regNumber} onChange={handleChange}
             className="border rounded p-2 w-full text-sm" />

        {form.role === 'Student' && (
         <>
         <input type="text" name="program" placeholder="Program (e.g. BSc CS)" value={form.program} onChange={handleChange}
           className="border rounded p-2 w-full text-sm" />
         <input type="text" name="batch" placeholder="Batch (e.g. 2022)" value={form.batch} onChange={handleChange}
           className="border rounded p-2 w-full text-sm mt-2" />
         </>
        )}

        {form.role === 'Lecturer' && (
          <input type="text" name="department" placeholder="Department" value={form.department} onChange={handleChange}
                 className="border rounded p-2 w-full text-sm" />
        )}

        {form.role === 'Admin' && (
          <>
            <input type="text" name="employeeId" placeholder="Employee ID" value={form.employeeId} onChange={handleChange}
                   className="border rounded p-2 w-full text-sm" />
            <input type="text" name="department" placeholder="Department" value={form.department} onChange={handleChange}
                   className="border rounded p-2 w-full text-sm mt-2" />
          </>
        )}

      <label className="text-sm flex items-center gap-2">
        <input type="checkbox" name="agreed" checked={form.agreed} onChange={handleChange} />
        I agree to the <span className="text-blue-600 underline cursor-pointer">Terms of Service</span> and <span className="text-blue-600 underline cursor-pointer">Privacy Policy</span>
      </label>

      <button
        type="submit"
        className="bg-indigo-600 text-white px-4 py-2 rounded w-full text-sm"
      >
        Create Account
      </button>

      <p className="text-center text-sm text-gray-600 mt-2">
        Already have an account? <span className="text-blue-600 underline cursor-pointer">Login</span>
      </p>
    </form>
  );
};

export default RegistrationForm;
