import React from 'react';

const ActivityFeed = () => {
  const activities = [
    'You submitted Assignment 3 in JavaScript Essentials',
    'Lecture notes uploaded for Operating Systems',
    'Grade posted for Database Management – 91%',
    'New announcement: Midterm exams from Aug 10',
  ];

  return (
    <div className="bg-white p-4 shadow rounded mt-4">
      <h2 className="text-lg font-bold mb-3">Activity Feed</h2>
      <ul className="space-y-2 text-sm text-gray-600">
        {activities.map((activity, index) => (
          <li key={index} className="border-b pb-2">{activity}</li>
        ))}
      </ul>
    </div>
  );
};

export default ActivityFeed;
