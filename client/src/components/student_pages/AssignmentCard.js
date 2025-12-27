import React from 'react';

const statusColors = {
  Pending: 'text-yellow-500',
  Submitted: 'text-blue-600',
  Graded: 'text-green-600',
};

const AssignmentCard = ({ assignment, course, title, due, status, onOpen }) => {
  const isPastDue = assignment?.dueDate ? new Date(assignment.dueDate) < new Date() : false;
  const canSubmit = !isPastDue || assignment?.allowLate || (assignment?.extensionDeadline && new Date(assignment.extensionDeadline) > new Date());
  return (
    <div className="bg-white p-4 rounded shadow space-y-2">
      <h3 className="font-semibold text-gray-800 text-sm">{course}</h3>
      <p className="text-sm text-gray-600">{title}</p>
      <p className="text-xs text-gray-500">Due: {due}</p>
      <p className={`text-xs font-semibold ${statusColors[status]}`}>{status}</p>
      <button
        onClick={onOpen}
        className="mt-2 text-sm px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700"
        title={canSubmit ? 'Open assignment' : 'Due passed — submission may be locked, but you can still view details'}
      >
        View
      </button>
    </div>
  );
};

export default AssignmentCard;
