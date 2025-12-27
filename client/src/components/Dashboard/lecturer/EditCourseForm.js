import React, { useEffect, useState } from 'react';

const EditCourseForm = ({ course, onClose, onUpdated }) => {
  const [students, setStudents] = useState([]);
  const [assignedIds, setAssignedIds] = useState((course?.students || []).map(s => s._id || s.id || s));
  const [searchReg, setSearchReg] = useState('');
  const [batch, setBatch] = useState('All');
  const [batches, setBatches] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // fetch all students for selection
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/students', {
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
        });
        if (res.ok) {
          const data = await res.json();
          setStudents(data);
          const years = Array.from(new Set(data.map(s => {
            const m = s.regNumber && s.regNumber.match(/^(\d{4})/);
            return m ? m[1] : null;
          }).filter(Boolean)));
          setBatches(years.sort());
        }
      } catch (err) {
        setMessage('Failed to load students');
      }
    };
    fetchStudents();
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
  };

  const handleAddStudents = async (ids) => {
    if (!ids || ids.length === 0) return;
    try {
      const courseId = course._id || course.id || course;
      console.debug('Add students payload', { courseId, studentId: ids });
      const res = await fetch('/api/courses/add-student', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ courseId, studentId: ids })
      });
      const data = await res.json();
      if (res.ok) {
        // if backend returned updated course, sync assignedIds
        setAssignedIds(prev => Array.from(new Set([...prev, ...[].concat(ids).map(String), ...prev.map(String)])));
        if (onUpdated) onUpdated();
        setMessage('Students added');
      } else {
        console.debug('Add students response', data);
        setMessage(data.message || 'Failed to add students');
      }
    } catch (err) {
      setMessage('Server error adding students');
    }
  };

  const handleRemoveStudents = async (ids) => {
    if (!ids || ids.length === 0) return;
    try {
      const courseId = course._id || course.id || course;
      console.debug('Remove students payload', { courseId, studentId: ids });
      const res = await fetch('/api/courses/remove-student', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ courseId, studentId: ids })
      });
      const data = await res.json();
      if (res.ok) {
        setAssignedIds(prev => prev.filter(id => ![].concat(ids).map(String).includes(String(id))));
        if (onUpdated) onUpdated();
        setMessage('Students removed');
      } else {
        console.debug('Remove students response', data);
        setMessage(data.message || 'Failed to remove students');
      }
    } catch (err) {
      setMessage('Server error removing students');
    }
  };

  // helpers for selection
  const available = students.filter(s => !assignedIds.map(String).includes(String(s._id)))
    .filter(s => (batch === 'All' ? true : (s.regNumber || '').startsWith(batch)))
    .filter(s => (searchReg ? (s.regNumber || '').toLowerCase().includes(searchReg.toLowerCase()) : true));

  const assigned = students.filter(s => assignedIds.map(String).includes(String(s._id)));

  const [toAdd, setToAdd] = useState([]);
  const [toRemove, setToRemove] = useState([]);

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black opacity-40" onClick={onClose}></div>
      <div className="relative bg-white rounded-lg shadow-lg w-full max-w-3xl p-6 z-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Edit Course — {course.title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">✕</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">Available Students</label>
              <div className="flex items-center gap-2">
                <input placeholder="Search reg#" value={searchReg} onChange={e => setSearchReg(e.target.value)} className="border rounded p-1" />
                <select value={batch} onChange={e => setBatch(e.target.value)} className="border rounded p-1">
                  <option value="All">All</option>
                  {batches.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <select multiple value={toAdd} onChange={e => setToAdd(Array.from(e.target.selectedOptions, o => o.value))} className="border rounded p-2 w-full h-64">
              {available.map(s => (
                <option key={s._id} value={s._id}>{s.regNumber} — {s.name}</option>
              ))}
            </select>
            <div className="mt-2 flex gap-2">
              <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={() => { handleAddStudents(toAdd); setToAdd([]); }}>Add Selected</button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Assigned Students</label>
            <select multiple value={toRemove} onChange={e => setToRemove(Array.from(e.target.selectedOptions, o => o.value))} className="border rounded p-2 w-full h-64">
              {assigned.map(s => (
                <option key={s._id} value={s._id}>{s.regNumber} — {s.name}</option>
              ))}
            </select>
            <div className="mt-2 flex gap-2">
              <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={() => { handleRemoveStudents(toRemove); setToRemove([]); }}>Remove Selected</button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end mt-4">
          <button className="px-4 py-2 rounded border" onClick={onClose}>Close</button>
        </div>

        {message && <div className="mt-3 text-sm text-gray-700">{message}</div>}
      </div>
    </div>
  );
};

export default EditCourseForm;
