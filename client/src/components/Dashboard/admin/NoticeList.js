import React from 'react';

const NoticeList = () => {
  const notices = [
    'Server maintenance on July 20th, 10PM onwards.',
    'New semester begins August 1st.',
    'Results will be published by end of July.',
  ];

  return (
    <div className="bg-white shadow p-4 rounded mt-4">
      <h2 className="text-lg font-semibold mb-3">Admin Notices</h2>
      <ul className="list-disc pl-5 text-sm text-gray-700 space-y-2">
        {notices.map((n, i) => <li key={i}>{n}</li>)}
      </ul>
    </div>
  );
};

export default NoticeList;
