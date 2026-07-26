import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import PatientDashboard from './pages/patient/PatientDashboard'
import PharmacistDashboard from './pages/pharmacist/PharmacistDashboard'
import BrowseDoctors from './pages/patient/BrowseDoctors'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import PatientSetup from './pages/patient/PatientSetup'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRole="doctor">
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient"
            element={
              <ProtectedRoute allowedRole="patient">
                <PatientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pharmacist"
            element={
              <ProtectedRoute allowedRole="pharmacist">
                <PharmacistDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/browse-doctors"
            element={
              <ProtectedRoute allowedRole="patient">
                <BrowseDoctors />
              </ProtectedRoute>
              
            }
          />
          <Route
            path="/patient-setup"
            element={
              <ProtectedRoute allowedRole="patient">
                <PatientSetup />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App