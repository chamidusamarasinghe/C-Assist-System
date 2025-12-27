import React, { useState, useEffect } from 'react';

const AddCourseForm = ({ onClose, onCreated }) => {
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [schedule, setSchedule] = useState('');
  const [semester, setSemester] = useState('Semester 1');
  const [sessions, setSessions] = useState([]);
  const [newSession, setNewSession] = useState({ date: '', startTime: '', endTime: '' });
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState('');
  const [searchReg, setSearchReg] = useState('');
  const [batch, setBatch] = useState('All');
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    // Fetch all students
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/students', {
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        if (res.ok) {
          const data = await res.json();
          setStudents(data);
          // compute batches from regNumber prefix (first 4 digits)
          const years = Array.from(new Set(data.map(s => {
            const m = s.regNumber && s.regNumber.match(/^(\d{4})/);
            return m ? m[1] : null;
          }).filter(Boolean)));
          setBatches(years.sort());
        }
      } catch {
        setMessage('Failed to load students');
      }
    };
    fetchStudents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!title || !code) {
      setMessage('Title and Code are required');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const payload = {
        title,
        code,
        schedule,
        semester,
        sessions,
        students: selected
      };
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const created = await res.json();
        setMessage('Course added!');
        setTitle('');
        setCode('');
        setSchedule('');
        setSemester('Semester 1');
        setSessions([]);
        setSelected([]);
        if (onCreated) onCreated(created);
        if (onClose) onClose();
      } else {
        const err = await res.json().catch(() => ({}));
        setMessage('Failed to add course: ' + (err.message || res.statusText));
      }
    } catch (err) {
      setMessage('Server error');
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black opacity-40" onClick={onClose}></div>
      <form className="relative bg-white rounded-lg shadow-lg w-full max-w-2xl p-6 z-10" onSubmit={handleSubmit}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Add Course</h2>
          <button type="button" className="text-gray-500 hover:text-gray-800" onClick={onClose}>✕</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} className="border rounded p-2 w-full" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Code</label>
            <input value={code} onChange={e => setCode(e.target.value)} className="border rounded p-2 w-full" required />
          </div>
            <div>
              <label className="block text-sm font-medium mb-1">Schedule</label>
              <input value={schedule} onChange={e => setSchedule(e.target.value)} className="border rounded p-2 w-full" placeholder="e.g. Mon/Wed 10:00-11:00" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Semester</label>
              <input value={semester} onChange={e => setSemester(e.target.value)} className="border rounded p-2 w-full" placeholder="e.g. Semester 1 or 2024/2025" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Schedule Sessions (lecture dates)</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
                <input type="date" value={newSession.date} onChange={e => setNewSession(s => ({ ...s, date: e.target.value }))} className="border rounded p-2" />
                <input type="time" value={newSession.startTime} onChange={e => setNewSession(s => ({ ...s, startTime: e.target.value }))} className="border rounded p-2" />
                <input type="time" value={newSession.endTime} onChange={e => setNewSession(s => ({ ...s, endTime: e.target.value }))} className="border rounded p-2" />
              </div>
              <div className="mt-2 flex gap-2">
                <button type="button" className="px-3 py-1 bg-green-600 text-white rounded" onClick={() => {
                  if (!newSession.date) return setMessage('Pick a date for the session');
                  setSessions(prev => [...prev, newSession]);
                  setNewSession({ date: '', startTime: '', endTime: '' });
                  setMessage('');
                }}>Add Session</button>
              </div>
              {sessions.length > 0 && (
                <ul className="mt-2 text-sm space-y-1">
                  {sessions.map((s, idx) => (
                    <li key={idx} className="flex items-center justify-between border rounded p-2">
                      <div>{new Date(s.date).toLocaleDateString()} {s.startTime ? ` ${s.startTime}` : ''}{s.endTime ? ` - ${s.endTime}` : ''}</div>
                      <button type="button" className="text-red-600" onClick={() => setSessions(prev => prev.filter((_, i) => i !== idx))}>Remove</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          <div className="md:col-span-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium mb-1">Assign Students</label>
              <div className="flex items-center gap-2">
                <input placeholder="Search reg#" value={searchReg} onChange={e => setSearchReg(e.target.value)} className="border rounded p-1" />
                <select value={batch} onChange={e => setBatch(e.target.value)} className="border rounded p-1">
                  <option value="All">All</option>
                  {batches.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <select multiple value={selected} onChange={e => setSelected(Array.from(e.target.selectedOptions, o => o.value))} className="border rounded p-2 w-full h-32">
              {students
                .filter(s => {
                  if (batch !== 'All' && s.regNumber) {
                    return s.regNumber.startsWith(batch);
                  }
                  return true;
                })
                .filter(s => (searchReg ? (s.regNumber || '').toLowerCase().includes(searchReg.toLowerCase()) : true))
                .map(s => (
                  <option key={s._id} value={s._id}>{s.regNumber} — {s.name}</option>
                ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end mt-4 space-x-3">
          <button type="button" className="px-4 py-2 rounded border" onClick={onClose}>Cancel</button>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create Course</button>
        </div>

        {message && <div className="mt-3 text-sm text-red-600">{message}</div>}
      </form>
    </div>
  );
};

export default AddCourseForm;
