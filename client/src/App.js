import React from 'react'
import LoginForm from './components/LoginForm';
import Register from './pages/Register';
import LandingPage from './pages/LandingPage';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import StudentDashboard from './pages/Student/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import LecturerDashboard from './pages/LecturerDashboard';
import CourseManagement from './pages/Lecturer/CourseManagement'
import LecturerCourseDetail from './pages/Lecturer/LecturerCourseDetail';
import ScheduleDashboard from './pages/Lecturer/ScheduleDashboard';
import AttendanceManager from './pages/Lecturer/AttendanceManager';
import UploadReferenceVideos from './pages/Lecturer/UploadReferenceVideos';
import CreateBlog from './pages/Lecturer/CreateBlog';
import UploadAssignment from './pages/Lecturer/UploadAssignment';
import ManageNotices from './pages/Lecturer/ManageNotices';
import ManageCourses from './pages/Admin/ManageCourses';
import ManageNotice from './pages/Admin/ManageNotice';
import ManageTimetables from './pages/Admin/ManageTimetables';
import ManageUsers from './pages/Admin/ManageUsers';
import PaymentRecords from './pages/Admin/PaymentRecords';
import SettingsPage from './pages/Admin/SettingsPage';
import AdminAttendance from './pages/Admin/ManageAttendance';
import LecturerSettings from './pages/Lecturer/LecturerSettings';
import MyCourses from './pages/Student/MyCourses';
import CourseDetail from './pages/Student/CourseDetail';
import StudentAttendance from './pages/Student/StudentAttendance';
import StudentBlogs from './pages/Student/StudentBlogs';
import StudentBlogDetail from './pages/Student/StudentBlogDetail';
import NoticeBoard from './pages/Student/NoticeBoard';
import StudentTimetable from './pages/Student/StudentTimetable';
import ReferenceVideos from './pages/Student/ReferenceVideos';
import PaymentDashboard from './pages/Student/PaymentDashboard';
import StudentSettings from './pages/Student/StudentSettings';
import StudentAssignments from './pages/Student/StudentAssignments'; 

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/components/LoginForm" element={<LoginForm />} />
        <Route path="/create-account" element={<Register/>} />
         {/* Student           */}
         <Route path="/dashboard/student" element={<StudentDashboard />} />
                    <Route path="/student-courses" element={<MyCourses />} />
                    <Route path="/student/course/:courseId" element={<CourseDetail />} />
                    <Route path="/student-attendences" element={<StudentAttendance />} />
                    <Route path="/student-blog" element={<StudentBlogs />} />
                    <Route path="/student-blog/:id" element={<StudentBlogDetail />} />
                    <Route path="/student-notices" element={<NoticeBoard />} />
                    <Route path="/student-videos" element={<ReferenceVideos />} />
                    <Route path="/student-time-table" element={<StudentTimetable />} />
                    <Route path="/student-payments" element={<PaymentDashboard />} />
                    <Route path="/student-settings" element={<StudentSettings />} />
                    <Route path="/student-assignments" element={<StudentAssignments />} />
          {/* Admin           */}
         <Route path="/dashboard/admin" element={<AdminDashboard />} />
         <Route path="/admin-dashboard" element={<AdminDashboard />} />
                    <Route path="/admin-courses" element={<ManageCourses />} />
                    <Route path="/admin-notices" element={<ManageNotice />} />
                    <Route path='/admin-time-table' element={<ManageTimetables />} />
                    <Route path='/admin-user-management' element={<ManageUsers />} />
                    <Route path="/admin-payments" element={<PaymentRecords />} />
                    <Route path="/admin-attendance" element={<AdminAttendance />} />
                    <Route path="/admin-settings" element={<SettingsPage />} />
         {/* Lecturer           */}
         <Route path="/dashboard/lecturer" element={<LecturerDashboard />} />
                    <Route path="/instructor-dashboard" element={<LecturerDashboard />} />
                    <Route path="/instructor-courses" element={<CourseManagement />} />
                    <Route path="/lecturer/course/:courseId" element={<LecturerCourseDetail />} />
                    <Route path="/instructor-lectures" element={< UploadReferenceVideos/>} />
                    <Route path="/instructor-blog" element={< CreateBlog/>} />
                    <Route path="/instructor-assignments" element={< UploadAssignment />} />
                    <Route path="/instructor-attendence" element={<AttendanceManager />} />
                    <Route path="/instructor-timetable" element={<ScheduleDashboard />} />
                    <Route path="/instructor-announcements" element={< ManageNotices />} />
                    <Route path="/instructor-settings" element={<LecturerSettings />} />
      </Routes>
    </Router>
  );
}

export default App
