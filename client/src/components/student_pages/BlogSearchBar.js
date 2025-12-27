import React from 'react';

const BlogSearchBar = () => (
  <div className="flex flex-col md:flex-row items-center gap-4">
    <input
      type="text"
      placeholder="Search blogs by title or keyword..."
      className="border p-2 rounded text-sm w-full md:w-2/3"
    />
    <select className="border p-2 rounded text-sm w-full md:w-1/3">
      <option value="">Filter by</option>
      <option>Newest</option>
      <option>Popular</option>
      <option>Lecturers</option>
      <option>Students</option>
    </select>
  </div>
);

export default BlogSearchBar;
