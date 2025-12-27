import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Dashboard/student/Header';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';
import { FaArrowLeft, FaBook, FaClipboard, FaVideo, FaBell, FaClipboardCheck } from 'react-icons/fa';

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [videos, setVideos] = useState([]);
  const [notices, setNotices] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'assignments');

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        setError('Please log in again.');
        setLoading(false);
        return;
      }

      const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

      // Fetch course details
      const courseRes = await fetch(`${apiBase}/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (courseRes.ok) {
        const courseData = await courseRes.json();
        setCourse(courseData);
      }

      // Fetch assignments
      const assignRes = await fetch(`${apiBase}/api/assignments?courseId=${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (assignRes.ok) {
        const assignData = await assignRes.json();
        setAssignments(Array.isArray(assignData) ? assignData : assignData?.data || []);
      }

      // Fetch blogs
      const blogRes = await fetch(`${apiBase}/api/blogs/course/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (blogRes.ok) {
        const blogData = await blogRes.json();
        setBlogs(Array.isArray(blogData) ? blogData : blogData?.data || []);
      }

      // Fetch videos
      const videoRes = await fetch(`${apiBase}/api/videos/course/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (videoRes.ok) {
        const videoData = await videoRes.json();
        setVideos(Array.isArray(videoData) ? videoData : videoData?.data || []);
      }

      // Fetch notices
      const noticeRes = await fetch(`${apiBase}/api/notices`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (noticeRes.ok) {
        const noticeData = await noticeRes.json();
        setNotices(Array.isArray(noticeData) ? noticeData : noticeData?.data || []);
      }

      // Fetch attendance
      const attendRes = await fetch(`${apiBase}/api/attendance/course/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (attendRes.ok) {
        const attendData = await attendRes.json();
        if (attendData?.sessions) {
          setAttendance(attendData);
        } else {
          setAttendance({ sessions: Array.isArray(attendData) ? attendData : [] });
        }
      }
    } catch (err) {
      console.error('Error fetching course data:', err);
      setError(err.message || 'Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <StudentSidebar />
        <div className="flex-1">
          <Header />
          <main className="p-6">Loading course details...</main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <StudentSidebar />
        <div className="flex-1">
          <Header />
          <main className="p-6">
            <div className="text-red-600">{error}</div>
          </main>
        </div>
      </div>
    );
  }

  const TabButton = ({ tab, icon: Icon, label, onClick }) => (
    <button
      onClick={onClick ? onClick : () => setActiveTab(tab)}
      className={`flex items-center gap-2 px-3 lg:px-4 py-2 rounded-lg transition font-medium text-sm lg:text-base whitespace-nowrap ${
        activeTab === tab
          ? 'bg-indigo-600 text-white shadow-md'
          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
      }`}
    >
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'assignments':
        return (
          <div className="space-y-4">
            {assignments.length === 0 ? (
              <p className="text-gray-500">No assignments available</p>
            ) : (
              assignments.map((assign) => (
                <div key={assign._id} className="bg-white p-4 rounded shadow">
                  <h4 className="font-semibold text-gray-800">{assign.title}</h4>
                  <p className="text-sm text-gray-600 mt-2">{assign.description}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Due: {new Date(assign.dueDate).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        );
      case 'blogs':
        return (
          <div className="space-y-4">
            {blogs.length === 0 ? (
              <p className="text-gray-500">No blogs available</p>
            ) : (
              blogs.map((blog) => (
                <div key={blog._id} className="bg-white p-4 rounded shadow">
                  <h4 className="font-semibold text-gray-800">{blog.title}</h4>
                  <p className="text-sm text-gray-600 mt-2">{blog.content?.substring(0, 200)}...</p>
                  <p className="text-xs text-gray-500 mt-2">
                    By: {blog.author?.name || 'Unknown'}
                  </p>
                </div>
              ))
            )}
          </div>
        );
      case 'videos':
        return (
          <div className="space-y-4">
            {videos.length === 0 ? (
              <p className="text-gray-500">No reference videos available</p>
            ) : (
              videos.map((video) => (
                <div key={video._id} className="bg-white p-4 rounded shadow">
                  <h4 className="font-semibold text-gray-800">{video.title}</h4>
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:underline text-sm mt-2 block"
                  >
                    Watch Video →
                  </a>
                  <p className="text-xs text-gray-500 mt-2">{video.description}</p>
                </div>
              ))
            )}
          </div>
        );
      case 'notices':
        return (
          <div className="space-y-4">
            {notices.length === 0 ? (
              <p className="text-gray-500">No notices available</p>
            ) : (
              notices.map((notice) => (
                <div key={notice._id} className="bg-white p-4 rounded shadow border-l-4 border-yellow-500">
                  <h4 className="font-semibold text-gray-800">{notice.title}</h4>
                  <p className="text-sm text-gray-600 mt-2">{notice.description}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(notice.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        );
      case 'attendance':
        const sessions = attendance?.sessions || [];
        const totalClasses = attendance?.totalClasses || sessions.length;
        const attended = attendance?.attended || sessions.filter(s => (s.status || '').toLowerCase() === 'present').length;
        const percent = attendance?.percent || (totalClasses > 0 ? ((attended / totalClasses) * 100).toFixed(1) : 0);

        return (
          <div className="space-y-4">
            {sessions.length === 0 ? (
              <p className="text-gray-500">No attendance records available</p>
            ) : (
              <div className="bg-white p-4 rounded shadow">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Total Classes</p>
                    <p className="text-xl lg:text-2xl font-bold text-indigo-600">{totalClasses}</p>
                  </div>
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Attended</p>
                    <p className="text-xl lg:text-2xl font-bold text-green-600">{attended}</p>
                  </div>
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Attendance Rate</p>
                    <p className="text-xl lg:text-2xl font-bold text-blue-600">{percent}%</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs lg:text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-2 text-left">Date</th>
                        <th className="p-2 text-left">Status</th>
                        <th className="p-2 text-left">Remark</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((s, idx) => (
                        <tr key={s.id || idx} className="border-t">
                          <td className="p-2 whitespace-nowrap">{s.date ? new Date(s.date).toLocaleDateString() : '-'}</td>
                          <td className="p-2">
                            <span className={`px-2 py-1 rounded text-xs ${
                              (s.status || '').toLowerCase() === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {s.status || 'Absent'}
                            </span>
                          </td>
                          <td className="p-2 text-gray-600">{s.remark || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1 w-full min-w-0">
        <Header />
        <main className="p-4 lg:p-6 space-y-4 lg:space-y-6">
          {/* Back Button */}
          <button
            onClick={() => navigate('/student-courses')}
            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            <FaArrowLeft size={16} />
            Back to Courses
          </button>

          {/* Course Header */}
          <div className="bg-white p-4 lg:p-6 rounded shadow">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">{course?.title}</h1>
            <p className="text-gray-600 mt-2">
              Instructor: {course?.lecturer?.name || course?.lecturer?.email || 'Unknown'}
            </p>
            {course?.code && (
              <p className="text-sm text-gray-500 mt-1">Code: {course.code}</p>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap overflow-x-auto pb-2">
            <TabButton tab="assignments" icon={FaClipboard} label="Assignments" />
            <TabButton tab="blogs" icon={FaBook} label="Blogs" onClick={() => navigate(`/student-blog?courseId=${courseId}`)} />
            <TabButton tab="videos" icon={FaVideo} label="Reference Videos" onClick={() => navigate(`/student-videos?courseId=${courseId}`)} />
            <TabButton tab="notices" icon={FaBell} label="Notices" />
            <TabButton tab="attendance" icon={FaClipboardCheck} label="Attendance" onClick={() => navigate(`/student-attendences?courseId=${courseId}`)} />
          </div>

          {/* Content */}
          <div className="bg-white p-4 lg:p-6 rounded shadow">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default CourseDetail;
