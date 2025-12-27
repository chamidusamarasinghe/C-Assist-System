import React from 'react';

const tags = ['Machine Learning', 'Programming', 'Research', 'Online Learning', 'Web Development', 'AI'];

const PopularTags = () => (
  <div className="bg-white p-4 rounded shadow">
    <h3 className="font-semibold text-gray-700 mb-3 text-sm">Popular Tags</h3>
    <div className="flex flex-wrap gap-2 text-xs">
      {tags.map(tag => (
        <span key={tag} className="px-2 py-1 bg-gray-200 rounded text-gray-700 hover:bg-blue-100 cursor-pointer">
          #{tag}
        </span>
      ))}
    </div>
  </div>
);

export default PopularTags;
