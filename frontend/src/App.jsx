import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth.jsx'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import RoomPage from './pages/RoomPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        background: 'var(--bg-deep)' 
      }}>
        <div className="codesync-logo" style={{ fontSize: '1.5rem' }}>
          <span className="bracket">{'<'}</span>
          <span style={{ color: 'var(--text-primary)' }}>CodeSync</span>
          <span className="bracket">{'/>'}</span>
          <span className="cursor">{'_'}</span>
        </div>
      </div>
    )
  }
  
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/room/:roomId" 
        element={
          <ProtectedRoute>
            <RoomPage />
          </ProtectedRoute>
        } 
      />
    </Routes>
  )
}

