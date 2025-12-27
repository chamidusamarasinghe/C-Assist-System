import React from 'react';

const ActionButton = ({ children, onClick, disabled, className, type = 'button' }) => {
  const base = 'text-sm px-3 py-1 rounded transition';
  const enabled = 'bg-indigo-600 text-white hover:bg-indigo-700';
  const disabledCls = 'bg-gray-200 text-gray-400 cursor-not-allowed';
  const cls = `${base} ${disabled ? disabledCls : enabled} ${className || ''}`.trim();
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
};

export default ActionButton;
