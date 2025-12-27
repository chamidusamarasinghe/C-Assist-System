import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
import Topbar from '../../components/Dashboard/lecturer/Topbar';
import { FaArrowLeft, FaBook, FaClipboard, FaVideo, FaBell, FaClipboardCheck, FaUsers } from 'react-icons/fa';

const LecturerCourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [videos, setVideos] = useState([]);
  const [notices, setNotices] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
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
        // Set students if available
        if (courseData.students) {
          setStudents(courseData.students);
        }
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
        setAttendance(Array.isArray(attendData) ? attendData : attendData?.data || []);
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
        <Sidebar />
        <div className="flex-1">
          <Topbar />
          <main className="p-6">Loading course details...</main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1">
          <Topbar />
          <main className="p-6">
            <div className="text-red-600">{error}</div>
          </main>
        </div>
      </div>
    );
  }

  const TabButton = ({ tab, icon: Icon, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition font-medium ${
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
              <p className="text-gray-500">No assignments for this course</p>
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
              <p className="text-gray-500">No blogs for this course</p>
            ) : (
              blogs.map((blog) => (
                <div key={blog._id} className="bg-white p-4 rounded shadow">
                  <h4 className="font-semibold text-gray-800">{blog.title}</h4>
                  <p className="text-sm text-gray-600 mt-2">{blog.content?.substring(0, 200)}...</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Published: {new Date(blog.createdAt).toLocaleDateString()}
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
              <p className="text-gray-500">No reference videos for this course</p>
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
              <p className="text-gray-500">No notices for this course</p>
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
        return (
          <div className="space-y-4">
            {attendance.length === 0 ? (
              <p className="text-gray-500">No attendance records available</p>
            ) : (
              <div className="bg-white p-4 rounded shadow">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-600">Total Classes</p>
                    <p className="text-2xl font-bold text-indigo-600">
                      {Math.max(...attendance.map(a => parseInt(a.classNumber) || 0))}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Average Attendance</p>
                    <p className="text-2xl font-bold text-green-600">
                      {Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Records</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {attendance.length}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'students':
        return (
          <div className="space-y-4">
            {students.length === 0 ? (
              <p className="text-gray-500">No students enrolled in this course</p>
            ) : (
              <div className="bg-white rounded shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Email</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Reg Number</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student, idx) => (
                      <tr key={idx} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-800">{student.name || 'Unknown'}</td>
                        <td className="px-4 py-2 text-sm text-gray-600">{student.email}</td>
                        <td className="px-4 py-2 text-sm text-gray-600">{student.regNumber || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
      <Sidebar />
      <div className="flex-1">
        <Topbar />
        <main className="p-6 space-y-6">
          {/* Back Button */}
          <button
            onClick={() => navigate('/instructor-courses')}
            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            <FaArrowLeft size={16} />
            Back to Courses
          </button>

          {/* Course Header */}
          <div className="bg-white p-6 rounded shadow">
            <h1 className="text-3xl font-bold text-gray-800">{course?.title}</h1>
            {course?.code && (
              <p className="text-sm text-gray-500 mt-1">Code: {course.code}</p>
            )}
            <p className="text-gray-600 mt-2">
              Enrolled Students: {students.length}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap">
            <TabButton tab="assignments" icon={FaClipboard} label="Assignments" />
            <TabButton tab="blogs" icon={FaBook} label="Blogs" />
            <TabButton tab="videos" icon={FaVideo} label="Reference Videos" />
            <TabButton tab="notices" icon={FaBell} label="Notices" />
            <TabButton tab="attendance" icon={FaClipboardCheck} label="Attendance" />
            <TabButton tab="students" icon={FaUsers} label="Students" />
          </div>

          {/* Content */}
          <div className="bg-white p-6 rounded shadow">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default LecturerCourseDetail;
