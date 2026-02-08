import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import RegisterPage from './pages/RegisterPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import CallerPage from './pages/CallerPage'
import LeadsPage from './pages/LeadsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import CallingWorkflowPage from './pages/CallingWorkflowPage'
import { useAuthStore } from './store/authStore'

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={isAuthenticated ? <DashboardPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/caller"
          element={isAuthenticated ? <CallerPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/calling"
          element={isAuthenticated ? <CallingWorkflowPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/leads"
          element={isAuthenticated ? <LeadsPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/analytics"
          element={isAuthenticated ? <AnalyticsPage /> : <Navigate to="/login" />}
        />
        
        {/* Default redirect - Register first for new users */}
        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/register"} />} />
      </Routes>
    </Router>
  )
}

export default App
