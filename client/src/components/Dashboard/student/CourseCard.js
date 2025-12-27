import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBook } from 'react-icons/fa';

const CourseCard = ({ courseId, title, instructor }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white p-4 lg:p-6 rounded shadow space-y-3">
      <h3 className="text-sm lg:text-base font-semibold text-gray-800 line-clamp-2">{title}</h3>
      <p className="text-xs text-gray-500 truncate">👩‍🏫 {instructor}</p>
      <button 
        onClick={() => navigate(`/student/course/${courseId}`)}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white text-xs lg:text-sm px-3 py-2 rounded hover:bg-indigo-700 transition"
      >
        <FaBook size={14} /> View
      </button>
    </div>
  );
};

export default CourseCard;
