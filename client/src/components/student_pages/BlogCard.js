import React from 'react';

const BlogCard = ({ title, author, role, date, readTime, description, onReadMore }) => (
  <div className="bg-white p-6 rounded shadow space-y-2">
    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    <p className="text-sm text-gray-600">{description}</p>
    <div className="text-xs text-gray-500">
      By {author} ({role}) • {date} • {readTime}
    </div>
    <button onClick={onReadMore} className="text-sm text-blue-600 underline mt-1">Read More</button>
  </div>
);

export default BlogCard;
