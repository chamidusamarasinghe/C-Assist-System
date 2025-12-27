import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/Dashboard/student/Header';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';

const StudentBlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/blogs/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load blog');
        setBlog(data);
      } catch (err) {
        setError(err.message || 'Failed to load blog');
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <StudentSidebar />
        <div className="flex-1"><Header /><main className="p-6">Loading blog...</main></div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <StudentSidebar />
        <div className="flex-1"><Header /><main className="p-6 text-red-600">{error || 'Blog not found'}</main></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-4">
          <button onClick={() => navigate(-1)} className="text-indigo-600 font-semibold">&larr; Back</button>
          <h1 className="text-3xl font-bold text-gray-800">{blog.title}</h1>
          <p className="text-sm text-gray-500">
            By {blog.author?.name || 'Unknown'} ({blog.author?.role || ''}) • {blog.createdAt ? new Date(blog.createdAt).toLocaleString() : ''}
          </p>
          <div className="prose max-w-none" style={{ whiteSpace: 'pre-wrap' }}>
            {blog.body}
          </div>
          {blog.attachment?.fileUrl && (
            <a href={blog.attachment.fileUrl} className="text-blue-600 underline" download>
              Download attachment
            </a>
          )}
        </main>
      </div>
    </div>
  );
};

export default StudentBlogDetail;
