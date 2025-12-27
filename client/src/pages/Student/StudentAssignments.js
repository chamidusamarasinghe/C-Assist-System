import React from 'react';
import Header from '../../components/Dashboard/student/Header';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';

import { useEffect, useState } from 'react';
import AssignmentCard from '../../components/student_pages/AssignmentCard';
import AssignmentPopup from '../../components/student_pages/AssignmentPopup';
import AssignmentTable from '../../components/student_pages/AssignmentTable';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshSubmissions, setRefreshSubmissions] = useState(0);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in again.');
        setLoading(false);
        return;
      }

      const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

      const res = await fetch(`${apiBase}/api/assignments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAssignments(data);
        setError('');
      } else {
        setError('Failed to load assignments');
      }
    } catch (err) {
      console.error('fetchAssignments error:', err);
      setError('Server error');
    }
    setLoading(false);
  };

  useEffect(() => { fetchAssignments(); }, []);

  // Poll for overdue assignments to notify student (every 60s)
  useEffect(() => {
    let mounted = true;
    const checkOverdue = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

        const res = await fetch(`${apiBase}/api/assignments/overdue/list`, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) return;
        const data = await res.json();
        if (!mounted) return;
        if (data && data.length > 0) {
          // show a message/banner
          setError(`You have ${data.length} overdue assignment(s). Check them now.`);
        }
      } catch (err) {
        // ignore
      }
    };
    checkOverdue();
    const id = setInterval(checkOverdue, 60000);
    return () => { mounted = false; clearInterval(id); };
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-6">
          <h1 className="text-2xl font-bold text-gray-800">My Assignments</h1>
          <p className="text-sm text-gray-600">Track, submit, and review your academic tasks</p>

          {/* Assignment Cards */}
          {loading ? (
            <div>Loading...</div>
          ) : error ? (
            <div className="text-red-600">{error}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {assignments.map((a, i) => (
                <AssignmentCard
                  key={a._id || i}
                  assignment={a}
                  course={a.course?.title || a.subject || 'N/A'}
                  title={a.title}
                  due={a.dueDate ? new Date(a.dueDate).toLocaleDateString() : 'No due date'}
                  status={a.status || 'Pending'}
                  onOpen={() => setSelectedAssignment(a)}
                />
              ))}
            </div>
          )}

          {/* Submit popup */}
          {selectedAssignment && (
            <AssignmentPopup assignmentId={selectedAssignment._id} onSubmitted={() => { setSelectedAssignment(null); setLoading(true); fetchAssignments(); setRefreshSubmissions(r => r + 1); }} />
          )}

          {/* Submitted Assignment History */}
          <AssignmentTable refreshTrigger={refreshSubmissions} />
        </main>
      </div>
    </div>
  );
};

export default StudentAssignments;
