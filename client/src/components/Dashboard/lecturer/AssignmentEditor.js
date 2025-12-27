
import React, { useState } from 'react';

const AssignmentEditor = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ title, description, status: 'Submitted' })
      });
      if (res.ok) {
        setMessage('Assignment submitted!');
      } else {
        setMessage('Failed to submit assignment');
      }
    } catch (err) {
      setMessage('Server error');
    }
    setLoading(false);
  };

  const handleSaveDraft = async () => {
    setLoading(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/assignments/draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ title, description, status: 'Draft' })
      });
      if (res.ok) {
        setMessage('Draft saved!');
      } else {
        setMessage('Failed to save draft');
      }
    } catch (err) {
      setMessage('Server error');
    }
    setLoading(false);
  };

  const handlePreview = async () => {
    setLoading(true);
    setMessage('');
    try {
      // For preview, just show the current content
      setMessage('Preview:\n' + title + '\n' + description);
    } catch (err) {
      setMessage('Preview error');
    }
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded shadow space-y-4">
      <h2 className="text-lg font-semibold">Upload Your Assignment</h2>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Assignment title"
        className="w-full border p-2 rounded text-lg font-medium"
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Add notes or description..."
        rows={8}
        className="w-full border p-2 rounded text-sm"
      />

      <div className="flex gap-4">
        <button type="button" className="bg-green-600 text-white px-4 py-2 rounded shadow" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Submitting...' : 'Submit'}
        </button>
        <button type="button" className="bg-yellow-500 text-white px-4 py-2 rounded shadow" onClick={handleSaveDraft} disabled={loading}>
          {loading ? 'Saving...' : 'Save Draft'}
        </button>
        <button type="button" className="bg-gray-600 text-white px-4 py-2 rounded shadow" onClick={handlePreview}>
          Preview
        </button>
      </div>

      <div className="text-sm text-gray-500 mt-2">
        📝 Word count: {description.split(' ').filter(Boolean).length} • 🕒 Estimated read: ~{Math.ceil(description.split(' ').length / 200)} min
      </div>
      {message && <div className="mt-2 text-center text-blue-600 whitespace-pre-line">{message}</div>}
    </div>
  );
};

export default AssignmentEditor;
