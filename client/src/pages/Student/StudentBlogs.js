import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header from '../../components/Dashboard/student/Header';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';
import BlogSearchBar from '../../components/student_pages/BlogSearchBar';
import BlogCard from '../../components/student_pages/BlogCard';
import PopularTags from '../../components/student_pages/PopularTags';
import TopContributors from '../../components/student_pages/TopContributors';

const StudentBlogs = () => {
  const [courses, setCourses] = React.useState([]);
  const [selectedCourse, setSelectedCourse] = React.useState('');
  const [blogs, setBlogs] = React.useState([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  React.useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/courses/mine', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const data = await res.json();
        if (res.ok && Array.isArray(data)) setCourses(data);
      } catch (err) { console.error('Failed to fetch courses', err); }
    };
    fetchCourses();
  }, []);

  React.useEffect(() => {
    if (!selectedCourse) return setBlogs([]);
    const fetchBlogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/blogs/course/${selectedCourse}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const data = await res.json();
        if (res.ok && Array.isArray(data)) setBlogs(data);
        else setBlogs([]);
      } catch (err) { console.error('Failed to fetch blogs', err); setBlogs([]); }
    };
    fetchBlogs();
  }, [selectedCourse]);

  // preselect course from query param
  React.useEffect(() => {
    const cid = searchParams.get('courseId');
    if (cid) setSelectedCourse(cid);
  }, [searchParams]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-6">
          <h1 className="text-2xl font-bold text-gray-800">Student & Lecturer Blogs</h1>
          <p className="text-sm text-gray-600 mb-2">Explore insights, reflections and expert views</p>

          <BlogSearchBar />

          <div className="mb-4">
            <label className="text-sm font-medium mr-2">Select course:</label>
            <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="border p-2 rounded">
              <option value="">-- Select a course --</option>
              {courses.map(c => (
                <option key={c._id || c.id} value={c._id || c.id}>{c.title} {c.code ? `(${c.code})` : ''}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {blogs.length === 0 ? (
                <div className="text-gray-500">No blogs for this course yet.</div>
              ) : (
                blogs.map(b => (
                  <BlogCard
                    key={b._id}
                    title={b.title}
                    author={b.author?.name}
                    role="Lecturer"
                    date={new Date(b.createdAt).toLocaleDateString()}
                    readTime="-"
                    description={b.body?.slice(0,200)}
                    onReadMore={() => navigate(`/student-blog/${b._id}`)}
                  />
                ))
              )}
            </div>

            <div className="space-y-6">
              <PopularTags />
              <TopContributors />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentBlogs;
