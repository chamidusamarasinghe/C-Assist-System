import React, { useEffect, useState } from 'react';

const CourseTable = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/lecturer-courses', {
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        if (res.ok) {
          const data = await res.json();
          setCourses(data);
        } else {
          setError('Failed to load courses');
        }
      } catch {
        setError('Server error');
      }
      setLoading(false);
    };
    fetchCourses();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="bg-white shadow rounded p-4">
      <h2 className="text-lg font-bold mb-2">My Courses</h2>
      <table className="w-full text-sm text-left">
        <thead className="border-b">
          <tr>
            <th>Course Title</th>
            <th>Description</th>
            <th>Students</th>
          </tr>
        </thead>
        <tbody>
          {courses.map(course => (
            <tr key={course._id} className="border-b">
              <td>{course.title}</td>
              <td>{course.description}</td>
              <td>
                {course.students && course.students.length > 0 ? (
                  <ul>
                    {course.students.map(s => (
                      <li key={s._id}>{s.name} ({s.email})</li>
                    ))}
                  </ul>
                ) : 'No students assigned'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CourseTable;
