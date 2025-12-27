import { Link } from 'react-router-dom';

export default function Sidebar() {
  return (
    <div className="w-64 bg-blue-900 text-white min-h-screen p-4">
      <h2 className="text-2xl mb-6 font-bold">UniLMS</h2>
      <nav className="flex flex-col gap-4">
        <Link to="/dashboard/student" className="hover:text-blue-300">Dashboard</Link>
        <Link to="/courses" className="hover:text-blue-300">Courses</Link>
        <Link to="/grades" className="hover:text-blue-300">Grades</Link>
        <Link to="/logout" className="hover:text-blue-300">Logout</Link>
      </nav>
    </div>
  );
}
