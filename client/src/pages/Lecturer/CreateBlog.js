import React from 'react';
import Sidebar from '../../components/Dashboard/lecturer/Sidebar';
import BlogStats from '../../components/Dashboard/lecturer/BlogStats';
import PostForm from '../../components/Dashboard/lecturer/PostForm';
import PostEditor from '../../components/Dashboard/lecturer/PostEditor';
import { useEffect, useState } from 'react';
import Header from '../../pages/Lecturer/Header';

const CreateBlog = () => {
  const [status, setStatus] = useState('Published');
  const [visibility, setVisibility] = useState('Private');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [image, setImage] = useState(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/courses', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const data = await res.json();
        if (res.ok && Array.isArray(data)) setCourses(data);
      } catch (err) { console.error('Failed to load courses for lecturer', err); }
    };
    fetchCourses();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <Header />
        <BlogStats />
        <PostForm
          status={status}
          setStatus={setStatus}
          visibility={visibility}
          setVisibility={setVisibility}
          category={category}
          setCategory={setCategory}
          tags={tags}
          setTags={setTags}
          image={image}
          setImage={setImage}
          courses={courses}
          selectedCourses={selectedCourses}
          setSelectedCourses={setSelectedCourses}
        />
        <PostEditor
          title={title}
          setTitle={setTitle}
          body={body}
          setBody={setBody}
          status={status}
          visibility={visibility}
          category={category}
          tags={tags}
          image={image}
          selectedCourses={selectedCourses}
          clearOnPublish={() => { setTitle(''); setBody(''); setImage(null); setSelectedCourses([]); }}
        />
      </main>
    </div>
  );
};

export default CreateBlog;
