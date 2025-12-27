import React, { useEffect, useState } from 'react';

const TodaySummary = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/lecturer-courses/schedule', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (!res.ok) {
          throw new Error('Failed to load summary');
        }
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error('Summary error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="bg-white p-6 shadow rounded h-fit">
        <h2 className="text-xl font-bold mb-4">Today's Summary</h2>
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  const today = summary?.today || { classes: 0, totalHours: 0, totalStudents: 0, courses: 0 };
  const weeklyHours = summary?.weeklyHours || 0;

  return (
    <div className="bg-white p-6 shadow rounded h-fit">
      <h2 className="text-xl font-bold mb-4">Today's Summary</h2>
      <ul className="space-y-2 text-sm text-gray-700">
        <li>📚 {today.classes} Classes Today</li>
        <li>⏱️ Total {today.totalHours} hours</li>
        <li>👥 {today.totalStudents} Students</li>
        <li>📘 Across {today.courses} course{today.courses !== 1 ? 's' : ''}</li>
        <li>🗓️ Weekly Hours: {weeklyHours} hrs</li>
      </ul>
    </div>
  );
};

export default TodaySummary;
