import React from 'react';

const SearchBar = ({ value, onChange }) => (
  <input
    type="text"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder="Search by name, ID, or email"
    className="w-full border px-4 py-2 rounded text-sm"
  />
);

export default SearchBar;
