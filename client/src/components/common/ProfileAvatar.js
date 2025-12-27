// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaUserCircle } from 'react-icons/fa';

// const ProfileAvatar = ({ settingsPath = '/student-settings', size = 40 }) => {
//   const [avatar, setAvatar] = useState('');
//   const navigate = useNavigate();

//   useEffect(() => {
//     const load = async () => {
//       try {
//         const token = localStorage.getItem('token');
//         if (!token) return;
//         const res = await fetch('/api/users/me', {
//           headers: { Authorization: `Bearer ${token}` }
//         });
//         if (!res.ok) return;
//         const data = await res.json();
//         if (data.profileImage?.path) setAvatar(data.profileImage.path);
//       } catch (e) {
//         console.error('Avatar load failed', e);
//       }
//     };
//     load();
//   }, []);

//   const sizePx = `${size}px`;
//   const handleClick = () => navigate(settingsPath);

//   return (
//     <button onClick={handleClick} className="flex items-center" title="Profile settings">
//       {avatar ? (
//         <img
//           src={avatar}
//           alt="Profile"
//           className="rounded-full border object-cover"
//           style={{ width: sizePx, height: sizePx }}
//         />
//       ) : (
//         <FaUserCircle style={{ width: sizePx, height: sizePx }} className="text-gray-500" />
//       )}
//     </button>
//   );
// };

// export default ProfileAvatar;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';

const API_BASE = '/api'; // PROXY will redirect this to localhost:5000

const ProfileAvatar = ({ settingsPath = '/student-settings', size = 40 }) => {
  const [avatar, setAvatar] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await fetch(`${API_BASE}/users/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
          console.error('Failed to fetch user:', res.status);
          return;
        }

        const data = await res.json();

        if (data.profileImage?.path) {
          // FIX: ensure full URL
          const imgPath = data.profileImage.path.startsWith('http')
            ? data.profileImage.path
            : `http://localhost:5000${data.profileImage.path}`;

          setAvatar(imgPath);
        }
      } catch (e) {
        console.error('Avatar load failed', e);
      }
    };

    load();
  }, []);

  const sizePx = `${size}px`;

  return (
    <button
      onClick={() => navigate(settingsPath)}
      className="flex items-center border-0 bg-transparent p-0 cursor-pointer focus:outline-none"
      title="Profile settings"
    >
      {avatar ? (
        <img
          src={avatar}
          alt="Profile"
          className="rounded-full object-cover shadow-sm"
          style={{ width: sizePx, height: sizePx }}
        />
      ) : (
        <FaUserCircle style={{ width: sizePx, height: sizePx }} className="text-gray-500" />
      )}
    </button>
  );
};

export default ProfileAvatar;
