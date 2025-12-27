import React, { useState, useEffect } from 'react';

const ScheduleGrid = () => {
  const [schedule, setSchedule] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [daysOfWeek] = useState(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
  const [editableSlot, setEditableSlot] = useState(null);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        console.log('Fetching schedule with token:', token ? 'present' : 'missing');
        const res = await fetch('/api/lecturer-courses/schedule', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        console.log('Schedule response status:', res.status);
        if (!res.ok) {
          const text = await res.text();
          console.error('API error:', res.status, text);
          throw new Error(`HTTP ${res.status}: ${text || 'Unknown error'}`);
        }
        const data = await res.json();
        console.log('Schedule data received:', data);
        setSchedule(data.schedule || []);
      } catch (err) {
        console.error('Schedule fetch error:', err);
        setMessage('Unable to load schedule: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const getFilteredSchedule = () => {
    if (filter === 'All') return schedule;
    return schedule.filter(s => {
      const date = new Date(s.date);
      const dayName = daysOfWeek[date.getDay()];
      return dayName === filter;
    });
  };

  const formatted = getFilteredSchedule().map(s => {
    const date = new Date(s.date);
    const dayName = daysOfWeek[date.getDay()];
    return {
      ...s,
      day: dayName,
      dateStr: date.toLocaleDateString()
    };
  });

  return (
    <div className="bg-white p-6 shadow rounded">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Schedule Manager</h2>
        <select
          className="border p-2 rounded text-sm"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option>All</option>
          <option>Sunday</option>
          <option>Monday</option>
          <option>Tuesday</option>
          <option>Wednesday</option>
          <option>Thursday</option>
          <option>Friday</option>
          <option>Saturday</option>
        </select>
      </div>

      {message && (
        <div className="p-3 rounded bg-red-100 text-red-700 mb-4">{message}</div>
      )}

      {loading ? (
        <div className="text-center text-gray-500">Loading schedule...</div>
      ) : formatted.length === 0 ? (
        <div className="text-center text-gray-500">No classes scheduled</div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {formatted.map((cls, i) => (
            <div key={i} className="border rounded p-4 flex flex-col space-y-2 bg-gray-50">
              <p className="font-semibold">{cls.day} — {cls.startTime} to {cls.endTime}</p>
              {editableSlot === i ? (
                <input
                  defaultValue={cls.course}
                  className="border p-2 rounded text-sm"
                  onBlur={() => setEditableSlot(null)}
                  readOnly
                />
              ) : (
                <p className="text-sm text-gray-700 cursor-pointer hover:text-blue-600">
                  📘 {cls.course}
                </p>
              )}
              <p className="text-xs text-gray-500">
                📍 {cls.code} • 👥 {cls.students} students • 📅 {cls.dateStr}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScheduleGrid;
