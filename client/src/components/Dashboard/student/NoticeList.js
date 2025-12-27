import React, { useEffect, useState } from 'react';

const NoticeList = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/notices', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          // Show only recent 3 notices
          setNotices((data || []).slice(0, 3));
        }
      } catch (err) {
        console.error('Error fetching notices:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchNotices();
  }, []);

  if (loading) {
    return (
      <div className="bg-white p-4 lg:p-6 rounded shadow">
        <h2 className="text-base lg:text-lg font-semibold mb-4 text-gray-800">Recent Notices</h2>
        <p className="text-sm text-gray-500">Loading notices...</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 lg:p-6 rounded shadow">
      <h2 className="text-base lg:text-lg font-semibold mb-4 text-gray-800">Recent Notices</h2>
      {notices && notices.length > 0 ? (
        <ul className="space-y-3 lg:space-y-4 text-xs lg:text-sm text-gray-700">
          {notices.map((notice) => (
            <li key={notice._id} className="border-b pb-2 lg:pb-3">
              <p className="font-bold text-blue-600 text-sm lg:text-base">{notice.title}</p>
              <p className="text-xs text-gray-600 mt-1">{notice.description?.substring(0, 100)}...</p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(notice.createdAt).toLocaleDateString()} • 
                <span className="underline cursor-pointer ml-1">Read More</span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No notices available</p>
      )}
    </div>
  );
};

export default NoticeList;
