import DashboardLayout from '../layouts/DashboardLayout';

export default function StudentDashboard() {
  return (
    <DashboardLayout>
      <h2 className="text-xl font-bold mb-4">Welcome, Student!</h2>
      <ul className="list-disc pl-6">
        <li>Your Courses</li>
        <li>Upcoming Assignments</li>
        <li>Grades Overview</li>
      </ul>
    </DashboardLayout>
  );
}
