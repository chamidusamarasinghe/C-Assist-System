
import React, { useState } from 'react';

const AssignmentForm = () => {
  const [status, setStatus] = useState('Draft');
  const [visibility, setVisibility] = useState('Private');
  const [subject, setSubject] = useState('');
  const [tags, setTags] = useState('');
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('status', status);
      formData.append('privacy', visibility);
      formData.append('subject', subject);
      formData.append('tags', tags);
      if (file) formData.append('file', file);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        body: formData
      });
      if (res.ok) {
        setMessage('Assignment uploaded successfully!');
      } else {
        setMessage('Failed to upload assignment');
      }
    } catch (err) {
      setMessage('Server error');
    }
    setLoading(false);
  };

  return (
    <form className="bg-white p-6 rounded shadow space-y-4" onSubmit={handleSubmit}>
      <h2 className="text-lg font-semibold">Assignment Details</h2>

      <div className="grid md:grid-cols-2 gap-4">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border p-2 rounded text-sm">
          <option>Draft</option>
          <option>Submitted</option>
        </select>

        <select value={visibility} onChange={(e) => setVisibility(e.target.value)} className="border p-2 rounded text-sm">
          <option>Private</option>
          <option>Public</option>
        </select>
      </div>

      <select value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full border p-2 rounded text-sm">
        <option value="">Select subject</option>
        <option value="Physics">Physics</option>
        <option value="Biology">Biology</option>
        <option value="Computer Science">Computer Science</option>
      </select>

      <input
        type="text"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="Add tags (comma separated)"
        className="w-full border p-2 rounded text-sm"
      />

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        className="text-sm"
      />

      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded shadow" disabled={loading}>
        {loading ? 'Uploading...' : 'Upload Assignment'}
      </button>
      {message && <div className="text-center text-sm text-green-600">{message}</div>}
    </form>
  );
};

export default AssignmentForm;
