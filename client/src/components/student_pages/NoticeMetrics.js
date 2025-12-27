import React from 'react';

const NoticeMetrics = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <div className="bg-white p-4 shadow rounded text-center">
      <p className="text-sm text-gray-500">Total Notices</p>
      <p className="text-xl font-bold text-blue-600">24</p>
    </div>
    <div className="bg-white p-4 shadow rounded text-center">
      <p className="text-sm text-gray-500">New Today</p>
      <p className="text-xl font-bold text-green-600">5</p>
    </div>
    <div className="bg-white p-4 shadow rounded text-center">
      <p className="text-sm text-gray-500">Priority Alerts</p>
      <p className="text-xl font-bold text-red-600">2</p>
    </div>
  </div>
);

export default NoticeMetrics;
