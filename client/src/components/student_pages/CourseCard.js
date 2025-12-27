import React from 'react';
import { useNavigate } from 'react-router-dom';

const CourseCard = ({ courseId, title, instructor }) => {
  const navigate = useNavigate();
  const handleView = () => {
    navigate(`/student/course/${courseId}`);
  };

  return (
    <div className="bg-white p-6 rounded shadow space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
      <p className="text-xs text-gray-500">👩‍🏫 {instructor}</p>
      <button 
        onClick={handleView}
        className="bg-indigo-600 text-white text-sm px-3 py-1 rounded mt-2 w-full hover:bg-indigo-700"
      >
        View
      </button>
    </div>
  );
};

export default CourseCard;
