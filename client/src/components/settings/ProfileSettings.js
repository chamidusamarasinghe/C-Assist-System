import React, { useEffect, useState } from 'react';
import { applyTheme, getInitialTheme } from '../../utils/theme';
import { FaUserCircle } from 'react-icons/fa';

const ProfileSettings = ({ heading = 'Settings' }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    regNumber: '',
    themePreference: getInitialTheme(),
    profileImage: ''
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to load profile');
        const data = await res.json();
        setForm({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          regNumber: data.regNumber || '',
          themePreference: data.themePreference || getInitialTheme(),
          profileImage: data.profileImage?.path || ''
        });
        if (data.profileImage?.path) {
          const imgPath = data.profileImage.path.startsWith('http')
            ? data.profileImage.path
            : `http://localhost:5000${data.profileImage.path}`;
          setPreview(imgPath);
        }
        applyTheme(data.themePreference || getInitialTheme());
      } catch (err) {
        console.error(err);
        setMessage('Could not load profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (field === 'themePreference') {
      applyTheme(value);
    }
  };

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      if (f.size > 3 * 1024 * 1024) {
        setMessage('❌ File size too large. Maximum 3MB allowed.');
        return;
      }
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(f.type)) {
        setMessage('❌ Invalid file type. Please upload JPG, PNG, GIF, or WebP.');
        return;
      }
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setMessage('✓ File selected: ' + f.name);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setMessage('❌ Authentication error. Please login again.');
        setSaving(false);
        return;
      }
      
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('email', form.email);
      formData.append('phone', form.phone);
      formData.append('themePreference', form.themePreference);
      
      if (file) {
        console.log('📸 Adding file to upload:', file.name);
        formData.append('profileImage', file);
      }
      
      if (passwords.currentPassword && passwords.newPassword) {
        if (passwords.newPassword !== passwords.confirmPassword) {
          setMessage('❌ New passwords do not match');
          setSaving(false);
          return;
        }
        formData.append('currentPassword', passwords.currentPassword);
        formData.append('newPassword', passwords.newPassword);
        formData.append('confirmPassword', passwords.confirmPassword);
      }

      console.log('📤 Sending profile update...');
      const res = await fetch('/api/users/me', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      console.log('✓ Response status:', res.status);
      
      if (!res.ok) {
        const errText = await res.text();
        console.error('❌ Server error:', errText);
        setMessage(`❌ Server error: ${res.status}`);
        setSaving(false);
        return;
      }
      
      const data = await res.json();
      console.log('✓ User data received:', data);
      
      setMessage('✅ Profile updated successfully!');
      setFile(null);
      
      // Reset password fields
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      
      // Update preview if image was uploaded
      if (data.profileImage?.path) {
        const imgPath = data.profileImage.path.startsWith('http')
          ? data.profileImage.path
          : `http://localhost:5000${data.profileImage.path}`;
        console.log('📸 Image URL:', imgPath);
        setPreview(imgPath);
      }
      
      applyTheme(data.themePreference || 'light');
      
      setTimeout(() => {
        setMessage('');
      }, 3000);
    } catch (err) {
      console.error('❌ Error:', err.message);
      setMessage('❌ ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="bg-white p-6 rounded shadow">Loading profile...</div>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {message && (
        <div className={`p-3 rounded ${message.includes('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}
      <div className="bg-white p-6 rounded shadow space-y-4">
        <div className="flex items-center gap-4">
          {preview ? (
            <img src={preview} alt="Profile" className="w-16 h-16 rounded-full object-cover border" />
          ) : (
            <FaUserCircle className="w-16 h-16 text-gray-400" />
          )}
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{heading}</h2>
            <p className="text-sm text-gray-600">Update your details and avatar.</p>
            <label className="mt-2 inline-block text-sm text-blue-600 cursor-pointer">
              Upload profile photo
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="border p-2 rounded w-full"
              placeholder="Your name"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="border p-2 rounded w-full"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="border p-2 rounded w-full"
              placeholder="Phone"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">ID / Reg Number</label>
            <input value={form.regNumber} readOnly className="border p-2 rounded w-full bg-gray-100" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow space-y-3">
        <h3 className="text-lg font-semibold text-gray-800">Preferences</h3>
        <div className="flex items-center gap-3 text-sm">
          <label className="text-sm">Theme</label>
          <select
            value={form.themePreference}
            onChange={(e) => handleChange('themePreference', e.target.value)}
            className="border p-2 rounded text-sm"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow space-y-3">
        <h3 className="text-lg font-semibold text-gray-800">Security</h3>
        <p className="text-sm text-gray-600">Update your password.</p>
        <div className="grid md:grid-cols-3 gap-3 text-sm">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Current Password</label>
            <input
              type="password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="border p-2 rounded w-full"
              placeholder="Current password"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">New Password</label>
            <input
              type="password"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="border p-2 rounded w-full"
              placeholder="New password"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Confirm Password</label>
            <input
              type="password"
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="border p-2 rounded w-full"
              placeholder="Confirm password"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
};

export default ProfileSettings;
