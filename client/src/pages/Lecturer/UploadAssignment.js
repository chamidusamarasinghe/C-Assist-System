import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
import HeaderLanding from '../../pages/Lecturer/Header';
import SubmissionsModal from '../../components/lecturer/SubmissionsModal';

export default function LectureAssignmentsPage() {
  const [file, setFile] = useState(null);
  const [myAssignments, setMyAssignments] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingSubmissionsId, setViewingSubmissionsId] = useState(null);
  const [viewingSubmissionsTitle, setViewingSubmissionsTitle] = useState('');
  const [course, setCourse] = useState('');
  const [coursesList, setCoursesList] = useState([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [instructions, setInstructions] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('Draft');
  const [privacy, setPrivacy] = useState('Private');
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState({ pending: 0, drafts: 0, submitted: 0, submissionRate: 0 });

  useEffect(() => {
    fetchStats();
    fetchCourses();
    fetchMyAssignments();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/assignments/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('fetchStats error', err);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const resetForm = () => {
    setFile(null);
    setCourse('');
    setTitle('');
    setDueDate('');
    setInstructions('');
    setTags('');
    setStatus('Draft');
    setPrivacy('Private');
  };

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching courses with token:', token ? 'present' : 'missing');
      const res = await fetch('/api/courses', { headers: { Authorization: `Bearer ${token}` } });
      console.log('Courses response status:', res.status);
      if (!res.ok) {
        const err = await res.text();
        console.error('Courses fetch error:', err);
        return;
      }
      const data = await res.json();
      console.log('Courses data received:', data);
      console.log('Number of courses:', data?.length);
      if (data && data.length > 0) {
        console.log('First course:', JSON.stringify(data[0], null, 2));
      }
      setCoursesList(data || []);
    } catch (err) { console.error('fetchCourses error', err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) {
      setMessage('Title is required');
      return;
    }
    if (!course) {
      setMessage('Please select a course');
      return;
    }
    try {
      const formData = new FormData();
      if (file) formData.append('file', file);
      formData.append('course', course);
      formData.append('title', title);
      formData.append('dueDate', dueDate);
      formData.append('instructions', instructions);
      formData.append('tags', tags);
      formData.append('status', status);
      formData.append('privacy', privacy);
      // If editing, send PUT to update
      let res;
      if (editMode && editingId) {
        res = await fetch(`/api/assignments/${editingId}`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          body: formData
        });
      } else {
        res = await fetch('/api/assignments', {
          method: 'POST',
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          body: formData
        });
      }

      if (res.ok) {
        const created = await res.json();
        setMessage(editMode ? 'Assignment updated successfully!' : 'Assignment created successfully!');
        resetForm();
        setEditMode(false);
        setEditingId(null);
        fetchStats();
        fetchMyAssignments();
      } else {
        const data = await res.json();
        setMessage(data.message || 'Error creating assignment');
      }
    } catch (err) {
      console.error('submit error', err);
      setMessage('Server error');
    }
  };

  const fetchMyAssignments = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/assignments', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!res.ok) return;
      const data = await res.json();
      setMyAssignments(data || []);
    } catch (err) { console.error('fetchMyAssignments error', err); }
  };

  const handleEditClick = (a) => {
    setEditMode(true);
    setEditingId(a._id);
    setCourse(a.course?._id || '');
    setTitle(a.title || '');
    setDueDate(a.dueDate ? new Date(a.dueDate).toISOString().slice(0,10) : '');
    setInstructions(a.instructions || '');
    setTags((a.tags && a.tags.join(',')) || '');
    setStatus(a.status || 'Draft');
    setPrivacy(a.privacy || 'Private');
    setFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewSubmissions = async (id) => {
    try {
      const assignment = myAssignments.find(a => a._id === id);
      if (assignment) {
        setViewingSubmissionsId(id);
        setViewingSubmissionsTitle(assignment.title);
      }
    } catch (err) { console.error('view submissions err', err); setMessage('Server error'); }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-100 to-blue-50">
      <Sidebar role="lecture" />
      <div className="flex-1 flex flex-col">
        <HeaderLanding />
        <main className="p-6 space-y-8 overflow-y-auto">

          {/* Assignment Stats Header */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-100 text-blue-800 p-4 rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold">Pending</h3>
              <p className="text-2xl font-bold">{stats.pending}</p>
            </div>
            <div className="bg-orange-100 text-orange-800 p-4 rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold">Saved Drafts</h3>
              <p className="text-2xl font-bold">{stats.drafts}</p>
            </div>
            <div className="bg-green-100 text-green-800 p-4 rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold">Submitted</h3>
              <p className="text-2xl font-bold">{stats.submitted}</p>
            </div>
            <div className="bg-purple-100 text-purple-800 p-4 rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold">Submission Rate</h3>
              <p className="text-2xl font-bold">{stats.submissionRate}%</p>
            </div>
          </div>
          {/* My Assignments List */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4">My Assignments</h2>
            {myAssignments.length === 0 ? (
              <div className="text-sm text-gray-500">No assignments yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myAssignments.map(a => (
                  <div key={a._id} className="p-4 border rounded">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-semibold">{a.title}</div>
                        <div className="text-xs text-gray-500">{a.course?.title || 'No course'}</div>
                        <div className="text-xs text-gray-500">Due: {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : 'No due date'}</div>
                      </div>
                      <div className="flex flex-col gap-2">
                        {a.file && <a className="text-sm text-blue-600 hover:text-blue-800" href={`/api/assignments/${a._id}/download`} download>Download</a>}
                        <button onClick={() => handleEditClick(a)} className="text-sm bg-blue-500 text-white hover:bg-blue-600 px-3 py-1 rounded">Edit</button>
                        <button onClick={() => handleViewSubmissions(a._id)} className="text-sm bg-green-500 text-white hover:bg-green-600 px-3 py-1 rounded">View Submissions</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {message && <div className="p-3 bg-white rounded shadow">{message}</div>}

          {/* Form */}
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Add New Assignment</h2>
            <form className="space-y-5" onSubmit={handleSubmit} encType="multipart/form-data">
              <div>
                <label className="block text-sm font-medium text-gray-700">Course *</label>
                <select value={course} onChange={e => { console.log('Course selected:', e.target.value); setCourse(e.target.value); }} className="w-full mt-1 p-3 border rounded-lg focus:ring" required>
                  <option value="">Select a course</option>
                  {coursesList.map((c, i) => {
                    const courseId = c?._id || c?.id || '';
                    const courseTitle = c?.title || 'Untitled';
                    const courseCode = c?.code ? ` (${c.code})` : '';
                    return (
                      <option key={courseId || `course-${i}`} value={courseId}>
                        {courseTitle}{courseCode}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Assignment Title *</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full mt-1 p-3 border rounded-lg focus:ring" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Due Date</label>
                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full mt-1 p-3 border rounded-lg focus:ring" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)} className="w-full mt-1 p-3 border rounded-lg">
                  <option value="Draft">Draft</option>
                  <option value="Submitted">Submitted</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Privacy</label>
                <select value={privacy} onChange={e => setPrivacy(e.target.value)} className="w-full mt-1 p-3 border rounded-lg">
                  <option value="Private">Private</option>
                  <option value="Public">Public</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Tags</label>
                <input type="text" value={tags} onChange={e => setTags(e.target.value)} className="w-full mt-1 p-3 border rounded-lg" placeholder="Comma separated tags" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Instructions</label>
                <textarea value={instructions} onChange={e => setInstructions(e.target.value)} className="w-full mt-1 p-3 border rounded-lg" rows="4" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload File</label>
                <input type="file" onChange={handleFileChange} />
                {file && <p className="mt-2 text-sm text-green-600">Selected: {file.name}</p>}
              </div>
              <div className="flex gap-3">
                <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">Create Assignment</button>
                <button
                  type="button"
                  onClick={async () => {
                    // quick save as draft
                    try {
                      const res = await fetch('/api/assignments/draft', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${localStorage.getItem('token')}`
                        },
                        body: JSON.stringify({ course, title, dueDate, instructions, tags })
                      });
                      if (res.ok) {
                        setMessage('Saved as draft');
                        fetchStats();
                      } else {
                        const data = await res.json();
                        setMessage(data.message || 'Error saving draft');
                      }
                    } catch (err) {
                      setMessage('Server error');
                    }
                  }}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                >
                  Save Draft
                </button>
              </div>
            </form>
          </div>
        </main>

        {/* Submissions Modal */}
        {viewingSubmissionsId && (
          <SubmissionsModal
            assignmentId={viewingSubmissionsId}
            assignmentTitle={viewingSubmissionsTitle}
            onClose={() => { setViewingSubmissionsId(null); setViewingSubmissionsTitle(''); }}
          />
        )}
      </div>
    </div>
  );
}
