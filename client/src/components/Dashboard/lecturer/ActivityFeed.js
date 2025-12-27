import React from 'react';

const ActivityFeed = () => {
  const activities = [
    'You posted a new announcement in Web Development.',
    'Attendance marked for Data Structures.',
    'Assignment 2 submitted by 36 students.',
    'New feedback received for ML Fundamentals.',
  ];

  return (
    <div className="bg-white p-4 shadow-md rounded mt-4">
      <h2 className="text-lg font-semibold mb-3">Recent Activity</h2>
      <ul className="space-y-2 text-sm text-gray-700">
        {activities.map((activity, index) => (
          <li key={index} className="border-b pb-2">{activity}</li>
        ))}
      </ul>
    </div>
  );
};

export default ActivityFeed;
