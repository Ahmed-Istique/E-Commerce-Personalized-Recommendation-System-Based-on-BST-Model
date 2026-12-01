import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useStore from './store/useStore'
import Navbar from './components/layout/Navbar'
import Sidebar from './components/layout/Sidebar'
import ShoppingPage from './pages/ShoppingPage'
import ComparePage from './pages/ComparePage'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AdminProfilePage from './pages/AdminProfilePage'
import UserProfilePage from './pages/UserProfilePage'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Footer from './components/layout/footer'

export default function App() {
  const { isAuthenticated } = useStore()

  return (
    <BrowserRouter>
      <div className="h-screen flex flex-col overflow-hidden">
        <header className="z-50 sticky top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
          <Navbar />
        </header>

        <div className="flex flex-1 overflow-hidden">
          {isAuthenticated && <Sidebar />}

          <main className="flex-1 overflow-auto bg-gray-50">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected routes - any authenticated user */}
              <Route element={<ProtectedRoute requiredRole="user" />}>
                <Route path="/shop" element={<ShoppingPage />} />
                <Route path="/user-profile" element={<UserProfilePage />} />
              </Route>

              {/* Admin-only routes */}
              <Route element={<ProtectedRoute requiredRole="admin" />}>
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/admin-profile" element={<AdminProfilePage />} />
              </Route>

              {/* Redirect root based on auth status */}
              <Route
                path="/"
                element={
                  isAuthenticated ? (
                    <Navigate to="/shop" replace />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Footer />
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}