import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/axios'

function DoctorDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [medicines, setMedicines] = useState('')
  const [diet, setDiet] = useState('')
  const [note, setNote] = useState('')
  const [activeTab, setActiveTab] = useState('patients')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [patientsRes, appointmentsRes] = await Promise.all([
        API.get('/patients'),
        API.get('/appointments'),
      ])
      setPatients(patientsRes.data)
      setAppointments(appointmentsRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleSelectPatient = (patient) => {
    setSelectedPatient(patient)
    setMedicines(patient.medicines?.join(', ') || '')
    setDiet(patient.diet || '')
    setNote('')
  }

  const handleSendPrescription = async () => {
    if (!medicines || !diet) {
      alert('Please fill medicines and diet plan')
      return
    }
    try {
      await API.post('/prescriptions', {
        patientId: selectedPatient._id,
        patientName: selectedPatient.name,
        doctorName: user.name,
        medicines: medicines.split(',').map((m) => m.trim()),
        diet,
        note,
      })

      // Update local state
      const updatedPatients = patients.map((p) =>
        p._id === selectedPatient._id
          ? {
              ...p,
              prescription: {
                medicines: medicines.split(',').map((m) => m.trim()),
                diet,
                note,
                pharmacistStatus: 'Preparing',
              },
            }
          : p
      )
      setPatients(updatedPatients)
      setSelectedPatient(null)
      alert('Prescription sent successfully!')
    } catch (error) {
      alert('Failed to send prescription. Please try again.')
    }
  }

  const handleUpdateAppointment = async (appointmentId, status) => {
    try {
      await API.put(`/appointments/${appointmentId}`, { status })
      const updatedAppointments = appointments.map((a) =>
        a._id === appointmentId ? { ...a, status } : a
      )
      setAppointments(updatedAppointments)
    } catch (error) {
      alert('Failed to update appointment status.')
    }
  }

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <p style={styles.loadingText}>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h2 style={styles.logo}>MediConnect</h2>
        <div style={styles.navRight}>
          <span style={styles.navName}>Dr. {user?.name}</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabRow}>
        <button
          style={{
            ...styles.tab,
            borderBottom: activeTab === 'patients' ? '3px solid #2563eb' : '3px solid transparent',
            color: activeTab === 'patients' ? '#2563eb' : '#64748b',
          }}
          onClick={() => setActiveTab('patients')}
        >
          👥 My Patients
        </button>
        <button
          style={{
            ...styles.tab,
            borderBottom: activeTab === 'appointments' ? '3px solid #2563eb' : '3px solid transparent',
            color: activeTab === 'appointments' ? '#2563eb' : '#64748b',
          }}
          onClick={() => setActiveTab('appointments')}
        >
          📅 Appointment Requests
          {appointments.filter((a) => a.status === 'Pending').length > 0 && (
            <span style={styles.badge}>
              {appointments.filter((a) => a.status === 'Pending').length}
            </span>
          )}
        </button>
      </div>

      {/* Patients Tab */}
      {activeTab === 'patients' && (
        <div style={styles.content}>
          <div style={styles.leftPanel}>
            <h3 style={styles.panelTitle}>Your Patients</h3>
            {patients.length === 0 ? (
              <p style={styles.emptyText}>No patients yet.</p>
            ) : (
              patients.map((patient) => (
                <div
                  key={patient._id}
                  style={{
                    ...styles.patientCard,
                    borderLeft: selectedPatient?._id === patient._id
                      ? '4px solid #2563eb'
                      : '4px solid #e2e8f0',
                  }}
                  onClick={() => handleSelectPatient(patient)}
                >
                  <p style={styles.patientName}>{patient.name}</p>
                  <p style={styles.patientInfo}>Age: {patient.age}</p>
                  <p style={styles.patientInfo}>Condition: {patient.condition}</p>
                  <p style={styles.patientInfo}>
                    📅 {patient.appointmentDate} at {patient.appointmentTime}
                  </p>
                  {patient.prescription && (
                    <span style={styles.sentBadge}>✅ Prescription Sent</span>
                  )}
                </div>
              ))
            )}
          </div>

          <div style={styles.rightPanel}>
            {selectedPatient ? (
              <>
                <h3 style={styles.panelTitle}>
                  Write Prescription for {selectedPatient.name}
                </h3>
                <p style={styles.label}>Medicines (comma separated)</p>
                <textarea
                  style={styles.textarea}
                  value={medicines}
                  onChange={(e) => setMedicines(e.target.value)}
                  placeholder="e.g. Paracetamol 500mg, Ibuprofen 400mg"
                />
                <p style={styles.label}>Diet Plan</p>
                <textarea
                  style={styles.textarea}
                  value={diet}
                  onChange={(e) => setDiet(e.target.value)}
                  placeholder="e.g. Avoid spicy food, drink warm water"
                />
                <p style={styles.label}>Additional Notes</p>
                <textarea
                  style={styles.textarea}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Any extra instructions..."
                />
                <button style={styles.sendBtn} onClick={handleSendPrescription}>
                  Send Prescription
                </button>
              </>
            ) : (
              <div style={styles.emptyState}>
                <p style={styles.emptyText}>
                  👈 Select a patient to write prescription
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <div style={styles.appointmentsContent}>
          <h3 style={styles.panelTitle}>📅 Incoming Appointment Requests</h3>
          {appointments.length === 0 ? (
            <div style={styles.emptyAppointment}>
              <p style={styles.emptyText}>⏳ No appointment requests yet.</p>
            </div>
          ) : (
            appointments.map((appt) => (
              <div key={appt._id} style={styles.appointmentCard}>
                <div style={styles.apptHeader}>
                  <div>
                    <h4 style={styles.apptPatientName}>{appt.patientName}</h4>
                    <p style={styles.apptInfo}>
                      📅 {appt.date} at {appt.slot}
                    </p>
                  </div>
                  <span style={{
                    ...styles.apptStatusBadge,
                    backgroundColor:
                      appt.status === 'Accepted' ? '#dcfce7' :
                      appt.status === 'Declined' ? '#fee2e2' : '#fef9c3',
                    color:
                      appt.status === 'Accepted' ? '#16a34a' :
                      appt.status === 'Declined' ? '#dc2626' : '#ca8a04',
                  }}>
                    {appt.status}
                  </span>
                </div>
                {appt.status === 'Pending' && (
                  <div style={styles.apptButtons}>
                    <button
                      style={styles.acceptBtn}
                      onClick={() => handleUpdateAppointment(appt._id, 'Accepted')}
                    >
                      ✅ Accept
                    </button>
                    <button
                      style={styles.declineBtn}
                      onClick={() => handleUpdateAppointment(appt._id, 'Declined')}
                    >
                      ❌ Decline
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f0f4f8',
    fontFamily: 'sans-serif',
  },
  loadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#64748b',
    fontSize: '16px',
  },
  navbar: {
    backgroundColor: '#1e3a5f',
    padding: '16px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    color: '#fff',
    margin: 0,
    fontSize: '22px',
  },
  navRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  navName: {
    color: '#94a3b8',
    fontSize: '14px',
  },
  logoutBtn: {
    backgroundColor: '#ef4444',
    color: '#fff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  tabRow: {
    display: 'flex',
    backgroundColor: '#fff',
    padding: '0 32px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  tab: {
    padding: '16px 24px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  badge: {
    backgroundColor: '#ef4444',
    color: '#fff',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: '700',
  },
  content: {
    display: 'flex',
    gap: '24px',
    padding: '24px',
    maxWidth: '1100px',
    margin: '0 auto',
  },
  leftPanel: {
    width: '340px',
    flexShrink: 0,
  },
  rightPanel: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  },
  panelTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: '16px',
  },
  patientCard: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  patientName: {
    fontWeight: '700',
    color: '#1e3a5f',
    margin: '0 0 4px 0',
    fontSize: '16px',
  },
  patientInfo: {
    color: '#64748b',
    margin: '2px 0',
    fontSize: '13px',
  },
  sentBadge: {
    fontSize: '12px',
    color: '#16a34a',
    fontWeight: '600',
  },
  label: {
    fontWeight: '600',
    color: '#334155',
    marginBottom: '6px',
    fontSize: '14px',
  },
  textarea: {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    marginBottom: '16px',
    minHeight: '80px',
    boxSizing: 'border-box',
    resize: 'vertical',
  },
  sendBtn: {
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    width: '100%',
  },
  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    minHeight: '300px',
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: '16px',
  },
  appointmentsContent: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '24px',
  },
  emptyAppointment: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '40px',
    textAlign: 'center',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  },
  appointmentCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '20px',
    marginBottom: '16px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  },
  apptHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
  },
  apptPatientName: {
    margin: '0 0 4px 0',
    fontSize: '17px',
    fontWeight: '700',
    color: '#1e3a5f',
  },
  apptInfo: {
    color: '#64748b',
    fontSize: '13px',
    margin: 0,
  },
  apptStatusBadge: {
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
  },
  apptButtons: {
    display: 'flex',
    gap: '12px',
  },
  acceptBtn: {
    padding: '10px 20px',
    backgroundColor: '#dcfce7',
    color: '#16a34a',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
  declineBtn: {
    padding: '10px 20px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
}

export default DoctorDashboard