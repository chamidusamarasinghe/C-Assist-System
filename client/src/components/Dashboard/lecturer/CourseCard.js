import React from 'react';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const CourseCard = ({ course, onEdit, onDelete }) => {
  const navigate = useNavigate();
  if (!course) return null;
  const { title, code, students, todayClass, isActive, _id } = course;

  return (
    <div className="bg-white shadow rounded p-4 space-y-2 relative">
      <h3 className="text-lg font-bold">{title}</h3>
      {code && <p className="text-sm text-gray-500">{code}</p>}
      <p className="text-sm">👥 {students ? students.length : 0} Students</p>
      {todayClass && <p className="text-sm">📅 Today: {new Date(todayClass).toLocaleDateString()}</p>}
      <div className="text-sm">{isActive ? 'Active' : 'Inactive'}</div>
      <div className="flex gap-2 mt-3 flex-wrap">
        <button 
          onClick={() => navigate(`/lecturer/course/${_id}`)} 
          className="px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700 flex items-center gap-1"
        >
          <FaEye size={12} /> View
        </button>
        <button onClick={() => navigate(`/lecturer/attendance/${_id}`)} className="px-2 py-1 bg-gray-100 rounded text-sm hover:bg-gray-200">Attendance</button>
        <button onClick={() => navigate(`/lecturer/assignments/${_id}`)} className="px-2 py-1 bg-gray-100 rounded text-sm hover:bg-gray-200">Assignments</button>
      </div>
      <div className="absolute top-4 right-4 flex gap-2 text-gray-500">
        <FaEdit className="hover:text-blue-600 cursor-pointer" onClick={onEdit} />
        <FaTrash className="hover:text-red-600 cursor-pointer" onClick={onDelete} />
      </div>
    </div>
  );
};

export default CourseCard;
