import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import PublicLayout from './components/layout/PublicLayout';

import LandingPage from './pages/auth/LandingPage';
import AboutPage from './pages/public/AboutPage';
import PublicCoursesPage from './pages/public/PublicCoursesPage';
import FeaturesPage from './pages/public/FeaturesPage';
import ContactPage from './pages/public/ContactPage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentCoursesPage from './pages/student/StudentCoursesPage';
import StudentAssignmentsPage from './pages/student/StudentAssignmentsPage';

import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherCoursesPage from './pages/teacher/TeacherCoursesPage';
import TeacherAssignmentsPage from './pages/teacher/TeacherAssignmentsPage';

import CourseDetailPage from './pages/shared/CourseDetailPage';
import ProfilePage from './pages/shared/ProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Multi-Page Public Landing Site */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/explore" element={<PublicCoursesPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Shared Authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Student Dashboard & Workspace */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student" element={<DashboardLayout />}>
              <Route index element={<StudentDashboard />} />
              <Route path="courses" element={<StudentCoursesPage />} />
              <Route path="courses/:id" element={<CourseDetailPage />} />
              <Route path="assignments" element={<StudentAssignmentsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>

          {/* Teacher Dashboard & Workspace */}
          <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
            <Route path="/teacher" element={<DashboardLayout />}>
              <Route index element={<TeacherDashboard />} />
              <Route path="courses" element={<TeacherCoursesPage />} />
              <Route path="courses/:id" element={<CourseDetailPage />} />
              <Route path="assignments" element={<TeacherAssignmentsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
