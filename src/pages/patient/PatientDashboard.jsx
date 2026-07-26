import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/axios'

function PatientDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [patient, setPatient] = useState(null)
  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPatientData()
  }, [])

  const fetchPatientData = async () => {
    try {
      const [patientsRes, appointmentsRes] = await Promise.all([
        API.get('/patients'),
        API.get('/appointments'),
      ])

      // Find patient matching logged in user
      const myPatient = patientsRes.data.find(
        (p) => p.userId === user?.id ||
               p.userId === user?._id ||
               p.name === user?.name
      )
      setPatient(myPatient || null)

      // Find latest accepted appointment for this patient
      const myAppointments = appointmentsRes.data.filter(
        (a) => a.patientName === user?.name
      )
      const accepted = myAppointments.find((a) => a.status === 'Accepted')
      setAppointment(accepted || myAppointments[myAppointments.length - 1] || null)

    } catch (error) {
      console.error('Error fetching patient data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const getStatusColor = (status) => {
    if (status === 'Ready for Collection') return { bg: '#dcfce7', color: '#16a34a' }
    if (status === 'Preparing') return { bg: '#fef9c3', color: '#ca8a04' }
    if (status === 'Collected by Patient') return { bg: '#e0f2fe', color: '#0369a1' }
    return { bg: '#f1f5f9', color: '#64748b' }
  }

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <p style={styles.loadingText}>Loading your health data...</p>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h2 style={styles.logo}>MediConnect</h2>
        <div style={styles.navRight}>
          <span style={styles.navName}>{user?.name}</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Welcome Card */}
        <div style={styles.welcomeCard}>
          <h3 style={styles.welcomeText}>👋 Welcome, {user?.name}</h3>
          <p style={styles.welcomeSub}>Here is your current health status</p>
          <button
            style={styles.browseBtn}
            onClick={() => navigate('/browse-doctors')}
          >
            🔍 Browse Doctors
          </button>
        </div>

        {patient ? (
          <div style={styles.grid}>
            {/* Appointment Card */}
            <div style={styles.card}>
              <h4 style={styles.cardTitle}>📅 Upcoming Appointment</h4>
              {appointment ? (
                <>
                  <p style={styles.cardValue}>{appointment.date}</p>
                  <p style={styles.cardSub}>at {appointment.slot}</p>
                  <p style={styles.cardSub}>Doctor: {appointment.doctorName}</p>
                  <div style={{
                    ...styles.badge,
                    backgroundColor: appointment.status === 'Accepted' ? '#dcfce7' :
                      appointment.status === 'Declined' ? '#fee2e2' : '#fef9c3',
                    color: appointment.status === 'Accepted' ? '#16a34a' :
                      appointment.status === 'Declined' ? '#dc2626' : '#ca8a04',
                  }}>
                    {appointment.status}
                  </div>
                </>
              ) : (
                <p style={styles.noPrescription}>
                  ⏳ No appointments yet. Browse doctors to book one.
                </p>
              )}
            </div>

            {/* Condition Card */}
            <div style={styles.card}>
              <h4 style={styles.cardTitle}>🩺 Current Condition</h4>
              <p style={styles.cardValue}>
                {patient.condition && patient.condition !== ''
                  ? patient.condition
                  : 'Not specified'}
              </p>
              <p style={styles.cardSub}>
                Age: {patient.age && patient.age !== 0
                  ? `${patient.age} years`
                  : 'Not specified'}
              </p>
              {(!patient.condition || !patient.age || patient.age === 0) && (
                <button
                  style={styles.setupBtn}
                  onClick={() => navigate('/patient-setup')}
                >
                  ✏️ Complete Profile
                </button>
              )}
            </div>

            {/* Medicines Card */}
            <div style={{ ...styles.card, gridColumn: 'span 2' }}>
              <h4 style={styles.cardTitle}>💊 Current Medicines</h4>
              {patient.medicines && patient.medicines.length > 0 ? (
                <div style={styles.medicineList}>
                  {patient.medicines.map((med, index) => (
                    <div key={index} style={styles.medicineItem}>
                      <span style={styles.medicineDot}>●</span>
                      {med}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={styles.emptyText}>No medicines prescribed yet</p>
              )}
            </div>

            {/* Diet Plan Card */}
            <div style={{ ...styles.card, gridColumn: 'span 2' }}>
              <h4 style={styles.cardTitle}>🥗 Diet Plan</h4>
              <p style={styles.dietText}>{patient.diet || 'No diet plan yet'}</p>
            </div>

            {/* Prescription Status Card */}
            <div style={{ ...styles.card, gridColumn: 'span 2' }}>
              <h4 style={styles.cardTitle}>📋 Prescription Status</h4>
              {patient.prescription ? (
                <div>
                  <p style={styles.prescriptionStatus}>
                    ✅ Prescription received from doctor
                  </p>
                  <div style={styles.statusRow}>
                    <span style={styles.statusLabel}>💊 Pharmacist Status:</span>
                    <span style={{
                      ...styles.statusPill,
                      backgroundColor: getStatusColor(patient.prescription.pharmacistStatus).bg,
                      color: getStatusColor(patient.prescription.pharmacistStatus).color,
                    }}>
                      {patient.prescription.pharmacistStatus}
                    </span>
                  </div>
                  <div style={styles.timeline}>
                    {['Preparing', 'Ready for Collection', 'Collected by Patient'].map((step, index) => {
                      const currentIndex = ['Preparing', 'Ready for Collection', 'Collected by Patient']
                        .indexOf(patient.prescription.pharmacistStatus)
                      const isDone = index <= currentIndex
                      return (
                        <div key={step} style={styles.timelineItem}>
                          <div style={{
                            ...styles.timelineDot,
                            backgroundColor: isDone ? '#2563eb' : '#e2e8f0',
                          }} />
                          <span style={{
                            ...styles.timelineText,
                            color: isDone ? '#2563eb' : '#94a3b8',
                            fontWeight: isDone ? '600' : '400',
                          }}>
                            {step}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                  {patient.prescription.pharmacistStatus === 'Ready for Collection' && (
                    <div style={styles.readyAlert}>
                      🎉 Your medicine is ready! Kindly collect it from the counter.
                    </div>
                  )}
                </div>
              ) : (
                <p style={styles.noPrescription}>
                  ⏳ No prescription received yet. Please wait for your doctor.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div style={styles.noPatientCard}>
            <p style={styles.noPatientText}>
              📋 Your health profile is not set up yet.
            </p>
            <p style={styles.noPatientSub}>
              Please complete your profile to get started.
            </p>
            <button
              style={styles.setupBtnLarge}
              onClick={() => navigate('/patient-setup')}
            >
              ✏️ Complete My Profile
            </button>
          </div>
        )}
      </div>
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
  content: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '24px',
  },
  welcomeCard: {
    backgroundColor: '#2563eb',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    color: '#fff',
  },
  welcomeText: {
    margin: '0 0 4px 0',
    fontSize: '22px',
    fontWeight: '700',
  },
  welcomeSub: {
    margin: 0,
    opacity: 0.8,
    fontSize: '14px',
  },
  browseBtn: {
    marginTop: '12px',
    padding: '10px 20px',
    backgroundColor: '#fff',
    color: '#2563eb',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '14px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  },
  cardTitle: {
    margin: '0 0 12px 0',
    fontSize: '15px',
    fontWeight: '700',
    color: '#1e3a5f',
  },
  cardValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#2563eb',
    margin: '0 0 4px 0',
  },
  cardSub: {
    color: '#64748b',
    fontSize: '13px',
    margin: '0 0 8px 0',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  setupBtn: {
    marginTop: '8px',
    padding: '6px 14px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600',
  },
  medicineList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  medicineItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#334155',
    fontSize: '14px',
  },
  medicineDot: {
    color: '#2563eb',
    fontSize: '10px',
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: '14px',
  },
  dietText: {
    color: '#334155',
    fontSize: '14px',
    lineHeight: '1.6',
    margin: 0,
  },
  prescriptionStatus: {
    color: '#16a34a',
    fontWeight: '600',
    marginBottom: '12px',
  },
  statusRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  statusLabel: {
    color: '#334155',
    fontSize: '14px',
    fontWeight: '600',
  },
  statusPill: {
    padding: '4px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
  },
  timeline: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '16px',
    paddingLeft: '8px',
  },
  timelineItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  timelineDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  timelineText: {
    fontSize: '14px',
  },
  readyAlert: {
    backgroundColor: '#dcfce7',
    color: '#16a34a',
    padding: '12px 16px',
    borderRadius: '10px',
    fontWeight: '600',
    fontSize: '14px',
    marginBottom: '12px',
  },
  noPrescription: {
    color: '#94a3b8',
    fontSize: '14px',
  },
  noPatientCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '40px',
    textAlign: 'center',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  },
  noPatientText: {
    color: '#334155',
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '8px',
  },
  noPatientSub: {
    color: '#64748b',
    fontSize: '14px',
    marginBottom: '16px',
  },
  setupBtnLarge: {
    padding: '12px 24px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
}

export default PatientDashboard