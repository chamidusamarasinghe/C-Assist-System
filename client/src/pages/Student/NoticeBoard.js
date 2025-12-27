import React, { useEffect, useState } from 'react';
import Header from '../../components/Dashboard/student/Header';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';

const NoticeBoard = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notices', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices || []);
      }
    } catch (err) {
      console.error('Error fetching notices:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredNotices = filter === 'All' 
    ? notices 
    : notices.filter(n => n.status === filter);

  const activeNotices = notices.filter(n => n.status === 'Active').length;
  const expiredNotices = notices.filter(n => n.status === 'Expired').length;

  const getStatusBadge = (status) => {
    if (status === 'Active') return 'bg-green-100 text-green-800';
    if (status === 'Expired') return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  const getCreatorInfo = (notice) => {
    const creator = notice.createdBy;
    if (!creator) return 'Unknown';
    return creator.name || creator.username || creator.email || 'Unknown';
  };

  const getAudienceInfo = (notice) => {
    const type = notice.audience?.type;
    if (type === 'Custom') {
      return `Custom (${notice.audience?.recipients?.length || 0} recipients)`;
    }
    return type || 'All';
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">📢 Announcements</h1>
            <p className="text-sm text-gray-600">Browse recent announcements and updates from lecturers and administration</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded shadow">
              <p className="text-sm text-gray-600">Total Announcements</p>
              <p className="text-2xl font-bold text-blue-600">{notices.length}</p>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-2xl font-bold text-green-600">{activeNotices}</p>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <p className="text-sm text-gray-600">Expired</p>
              <p className="text-2xl font-bold text-red-600">{expiredNotices}</p>
            </div>
          </div>

          {/* Filter */}
          <div className="flex gap-2">
            {['All', 'Active', 'Expired'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded text-sm font-medium ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border text-gray-700 hover:bg-gray-50'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Notices List */}
          <div className="space-y-4">
            {loading ? (
              <div className="text-center text-gray-500 py-8">Loading announcements...</div>
            ) : filteredNotices.length === 0 ? (
              <div className="text-center text-gray-500 py-8">No announcements to display</div>
            ) : (
              filteredNotices.map(notice => (
                <div key={notice._id} className="bg-white p-6 rounded shadow hover:shadow-lg transition">
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-800">{notice.title}</h3>
                      <p className="text-sm text-gray-500">
                        From: <span className="font-medium">{getCreatorInfo(notice)}</span> • 
                        Audience: <span className="font-medium">{getAudienceInfo(notice)}</span>
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(notice.status)}`}>
                      {notice.status}
                    </span>
                  </div>

                  <p className="text-gray-700 mb-3 whitespace-pre-line">{notice.description}</p>

                  {notice.attachments && notice.attachments.length > 0 && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700">Attachments</p>
                      <div className="flex flex-col gap-1 text-sm">
                        {notice.attachments.map(file => (
                          <a
                            key={file.fileName}
                            href={file.path || `/uploads/${file.fileName}`}
                            download={file.originalName || file.fileName}
                            className="text-blue-600 hover:underline"
                          >
                            {file.originalName || file.fileName}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>📅 {new Date(notice.createdAt).toLocaleDateString()}</span>
                    {notice.expiryDate && (
                      <span>⏰ Expires: {new Date(notice.expiryDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default NoticeBoard;
