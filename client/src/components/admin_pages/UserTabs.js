import React from 'react';

const UserTabs = ({ active, onChange }) => {
  return (
    <div className="flex gap-4 text-sm">
      {['Students', 'Lecturers'].map((label) => (
        <button
          key={label}
          className={`px-4 py-2 rounded ${active === label ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border'}`}
          onClick={() => onChange(label)}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default UserTabs;
