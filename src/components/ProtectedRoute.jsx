import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, allowedRole }) {
  const { user } = useAuth()

  // Check localStorage directly as backup
  const savedUser = localStorage.getItem('user')
  const currentUser = user || (savedUser ? JSON.parse(savedUser) : null)

  // Not logged in → go to login page
  if (!currentUser) {
    return <Navigate to="/" />
  }

  // Wrong role → go to their correct dashboard
  if (allowedRole && currentUser.role !== allowedRole) {
    if (currentUser.role === 'doctor') return <Navigate to="/doctor" />
    if (currentUser.role === 'patient') return <Navigate to="/patient" />
    if (currentUser.role === 'pharmacist') return <Navigate to="/pharmacist" />
  }

  return children
}

export default ProtectedRoute