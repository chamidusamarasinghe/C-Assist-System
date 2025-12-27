
import React, { useEffect, useState } from 'react';

const AssignmentStats = () => {
  const [stats, setStats] = useState({ pending: 0, drafts: 0, submitted: 0, submissionRate: 0 });
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/assignments/stats', {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        } else {
          const errorData = await res.json();
          setError(errorData.message || 'Failed to fetch stats');
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch stats');
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="bg-white p-4 rounded shadow grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm">
      <div>
        <p className="font-bold text-xl text-blue-600">{stats.pending}</p>
        <p>Pending</p>
      </div>
      <div>
        <p className="font-bold text-xl text-yellow-500">{stats.drafts}</p>
        <p>Saved Drafts</p>
      </div>
      <div>
        <p className="font-bold text-xl text-green-600">{stats.submitted}</p>
        <p>Submitted</p>
      </div>
      <div>
        <p className="font-bold text-xl text-purple-600">{stats.submissionRate}%</p>
        <p>Submission Rate</p>
      </div>
  {error && <div className="col-span-4 text-red-600">{error}</div>}
    </div>
  );
};

export default AssignmentStats;
