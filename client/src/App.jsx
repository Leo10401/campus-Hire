import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext.jsx';
import Navbar from './components/ui/Navbar.jsx';
import PageTransition from './components/ui/PageTransition.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import ResumeScannerPage from './pages/ResumeScannerPage.jsx';
import MockInterviewPage from './pages/MockInterviewPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import UnauthorizedPage from './pages/UnauthorizedPage.jsx';

function AppLayout() {
  const location = useLocation();
  const { pathname } = location;
  const isSingleScreenStudio = pathname === '/interview';

  return (
    <div
      className={`flex flex-col bg-[#FBFBF9] text-[#141413] ${
        isSingleScreenStudio ? 'min-h-screen lg:h-screen lg:overflow-hidden' : 'min-h-screen'
      }`}
    >
      <Navbar />
      <main className={`flex-1 ${isSingleScreenStudio ? 'min-h-0' : ''}`}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={pathname}>
            <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
            <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
            <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
            <Route path="/unauthorized" element={<PageTransition><UnauthorizedPage /></PageTransition>} />

            {/* Student routes (UX guard only; real RBAC enforced on Express backend) */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <PageTransition><StudentDashboard /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/resume-scanner"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <PageTransition><ResumeScannerPage /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <PageTransition className="h-full"><MockInterviewPage /></PageTransition>
                </ProtectedRoute>
              }
            />

            {/* Admin routes (UX guard only; real RBAC enforced on Express backend) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <PageTransition><AdminDashboard /></PageTransition>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>
      {!isSingleScreenStudio && (
        <footer className="border-t border-[#E6E4DD] bg-[#FBFBF9] py-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#8C8A82] sm:flex-row sm:px-6 lg:px-8">
            <span className="font-serif text-sm text-[#141413]">CampusHire AI</span>
            <span>Placement Readiness &amp; AI Mock Interview Portal</span>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <AppLayout />
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
