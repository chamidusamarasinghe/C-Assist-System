import React from 'react';

const SearchBar = () => {
  return (
    <div className="flex items-center gap-4 bg-white shadow rounded p-4">
      <input
        type="text"
        placeholder="Search courses..."
        className="flex-1 border px-4 py-2 rounded"
      />
      <select className="border px-4 py-2 rounded text-gray-700">
        <option>Semester 1</option>
        <option>Semester 2</option>
        <option>Semester 3</option>
      </select>
    </div>
  );
};

export default SearchBar;
