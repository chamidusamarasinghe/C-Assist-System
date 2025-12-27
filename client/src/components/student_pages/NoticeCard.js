import React from 'react';

const categoryColors = {
  Security: 'bg-red-100 text-red-600',
  Academic: 'bg-blue-100 text-blue-600',
  Events: 'bg-yellow-100 text-yellow-600',
  Technical: 'bg-purple-100 text-purple-600'
};

const NoticeCard = ({ title, category, description, time }) => (
  <div className="bg-white p-4 rounded shadow space-y-2">
    <div className="flex justify-between items-center">
      <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
      <span className={`text-xs px-2 py-1 rounded ${categoryColors[category]}`}>
        {category}
      </span>
    </div>
    <p className="text-sm text-gray-600">{description}</p>
    <p className="text-xs text-gray-400">{time}</p>
  </div>
);

export default NoticeCard;
