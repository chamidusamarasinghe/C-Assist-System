import React, { useEffect, useState } from 'react';

const TimetableGrid = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [daysOfWeek] = useState(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        console.log('Fetching student schedule...');
        const res = await fetch('/api/courses/schedule', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        console.log('Schedule response status:', res.status);
        if (!res.ok) {
          const text = await res.text();
          console.error('API error:', res.status, text);
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        console.log('Schedule data:', data);
        setSchedule(data.schedule || []);
      } catch (err) {
        console.error('Schedule error:', err);
        setMessage('Unable to load schedule');
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  // Group schedule by day
  const groupByDay = () => {
    const grouped = {};
    daysOfWeek.forEach(day => {
      grouped[day] = [];
    });

    schedule.forEach(item => {
      const date = new Date(item.date);
      const dayName = daysOfWeek[date.getDay()];
      if (dayName) {
        grouped[dayName].push(item);
      }
    });

    return grouped;
  };

  const timetable = groupByDay();

  return (
    <div>
      {message && (
        <div className="p-3 rounded bg-red-100 text-red-700 mb-4">{message}</div>
      )}
      
      {loading ? (
        <div className="text-center text-gray-500 py-8">Loading schedule...</div>
      ) : schedule.length === 0 ? (
        <div className="text-center text-gray-500 py-8">No classes scheduled</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(timetable).map(([day, classes]) => (
            <div key={day} className="bg-white rounded shadow p-4 space-y-2">
              <h3 className="text-md font-semibold text-blue-600">{day}</h3>
              {classes.length === 0 ? (
                <p className="text-sm text-gray-500">No classes</p>
              ) : (
                classes.map((cls, i) => (
                  <div key={i} className="bg-gray-100 p-2 rounded text-sm space-y-1">
                    <p><strong>{cls.startTime || 'TBA'}</strong> — {cls.course}</p>
                    <p>📘 {cls.code || 'N/A'}</p>
                    <p>👨‍🏫 {cls.lecturer ? (typeof cls.lecturer === 'string' ? cls.lecturer : cls.lecturer.name || 'TBA') : 'TBA'}</p>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimetableGrid;
