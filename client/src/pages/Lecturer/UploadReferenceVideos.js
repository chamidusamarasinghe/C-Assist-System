import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
import Header from '../../pages/Lecturer/Header';

const UploadReferenceVideos = () => {
  const [uploadProgress, setUploadProgress] = useState(65);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [visibility, setVisibility] = useState('Public');
  const [file, setFile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [message, setMessage] = useState('');

  const handleFileUpload = () => {
    // Upload logic placeholder
  };

  useEffect(() => {
    // fetch lecturer's courses to allow attaching video
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/courses', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const data = await res.json();
        if (res.ok && Array.isArray(data)) setCourses(data);
      } catch (err) {
        console.error('Failed to load courses', err);
      }
    };
    fetchCourses();
  }, []);

  const handleFileChange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) setFile(f);
  };

  const handleUpload = () => {
    if (!file) return setMessage('Please select a file');
    if (!selectedCourses || selectedCourses.length === 0) return setMessage('Please select at least one course');
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', videoTitle);
    formData.append('description', videoDescription);
    formData.append('category', category);
    formData.append('tags', tags);
    formData.append('visibility', visibility);
    // send courses as JSON string
    formData.append('courses', JSON.stringify(selectedCourses));

    const token = localStorage.getItem('token');
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/videos');
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        const percent = Math.round((evt.loaded / evt.total) * 100);
        setUploadProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        setMessage('Upload successful');
        setFile(null);
        setVideoTitle('');
        setVideoDescription('');
        setCategory('');
        setTags('');
        setSelectedCourses([]);
        setUploadProgress(0);
      } else {
        setMessage('Upload failed: ' + (xhr.responseText || xhr.statusText));
      }
    };

    xhr.onerror = () => setMessage('Upload failed');
    xhr.send(formData);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-8">
        <Header />
        <header className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-800">📤 Upload Reference Videos</h1>
          <p className="text-gray-600">Share your educational content with students</p>
        </header>

        {/* Upload Section */}
          <div className="grid md:grid-cols-2 gap-6">
          {/* File Upload Box */}
          <div className="bg-white border border-dashed border-gray-400 rounded-md p-6 flex flex-col items-center justify-center text-center space-y-4 shadow">
            <input type="file" className="hidden" id="videoFile" onChange={handleFileChange} />
            <div className="text-gray-500">
              Drag and drop your video here or click to browse
            </div>
            <div className="text-sm text-gray-400">Supported formats: MP4, MOV, AVI (max 2GB)</div>
            <label htmlFor="videoFile" className="bg-blue-600 text-white px-4 py-2 rounded shadow cursor-pointer">Select File</label>
            {file && <div className="text-sm text-gray-700 mt-2">Selected: {file.name}</div>}
          </div>

          {/* Upload Progress */}
          <div className="bg-white p-6 rounded-md shadow space-y-2">
            <h3 className="font-semibold text-gray-800">Introduction to Quantum Physics</h3>
            <p className="text-sm text-gray-500">MP4 • 2.1 GB</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${uploadProgress}%` }}></div>
            </div>
            <p className="text-sm text-gray-600">Uploading… {uploadProgress}%</p>
            <p className="text-sm text-gray-400">Processing video metadata</p>
          </div>
        </div>

        {/* Course selection and upload button */}
        <div className="bg-white p-6 rounded-md shadow space-y-4">
          <h2 className="text-lg font-semibold">Attach to Course(s)</h2>
          <p className="text-sm text-gray-600">Select the course(s) that this video should be attached to. Only students enrolled in selected courses will be able to view/download.</p>
          <select multiple value={selectedCourses} onChange={e => setSelectedCourses(Array.from(e.target.selectedOptions, o => o.value))} className="w-full border p-2 rounded h-32">
            {courses.map(c => (
              <option key={c._id || c.id} value={c._id || c.id}>{c.title} {c.code ? `(${c.code})` : ''}</option>
            ))}
          </select>

          <div className="flex gap-3">
            <button onClick={handleUpload} className="bg-green-600 text-white px-4 py-2 rounded">Upload Video</button>
            <button onClick={() => { setFile(null); setMessage(''); setUploadProgress(0); }} className="px-4 py-2 border rounded">Reset</button>
          </div>
          {message && <div className="text-sm text-gray-700">{message}</div>}
        </div>

        {/* Video Details Form */}
        <div className="bg-white p-6 rounded-md shadow space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">🎥 Video Details</h2>

          <input
            type="text"
            placeholder="Enter video title"
            value={videoTitle}
            onChange={(e) => setVideoTitle(e.target.value)}
            className="w-full border p-2 rounded text-sm"
          />

          <textarea
            placeholder="Enter video description"
            value={videoDescription}
            onChange={(e) => setVideoDescription(e.target.value)}
            className="w-full border p-2 rounded text-sm h-24"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border p-2 rounded text-sm"
          >
            <option value="">Select category</option>
            <option value="Physics">Physics</option>
            <option value="Biology">Biology</option>
            <option value="Math">Math</option>
          </select>

          <input
            type="text"
            placeholder="Add relevant tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full border p-2 rounded text-sm"
          />

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700">🔒 Visibility</h3>
            {['Public', 'Institution Only', 'Private'].map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="radio"
                  value={option}
                  checked={visibility === option}
                  onChange={(e) => setVisibility(e.target.value)}
                />
                {option} {option === 'Public' && '(Anyone can view)'}
                {option === 'Institution Only' && '(Only students can view)'}
                {option === 'Private' && '(Only you can view)'}
              </label>
            ))}
          </div>
        </div>

        {/* Best Practices Section */}
        <div className="bg-white p-6 rounded-md shadow">
          <h2 className="text-lg font-semibold text-gray-800">🎯 Best Practices</h2>
          <ul className="list-disc pl-6 text-sm text-gray-600 mt-2 space-y-1">
            <li>Keep videos under 15 minutes for better engagement</li>
            <li>Use clear, high-contrast visuals</li>
            <li>Include captions for accessibility</li>
            <li>Maintain consistent lighting and audio quality</li>
          </ul>
        </div>
      </main>
    </div>
  );
};

export default UploadReferenceVideos;
