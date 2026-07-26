import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/axios'

function BrowseDoctors() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [selectedSpec, setSelectedSpec] = useState('All')
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [booked, setBooked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [patientRecord, setPatientRecord] = useState(null)

  useEffect(() => {
    fetchDoctors()
    fetchPatientRecord()
  }, [])

  const fetchDoctors = async () => {
    try {
      const response = await API.get('/doctors')
      setDoctors(response.data)
    } catch (error) {
      console.error('Error fetching doctors:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPatientRecord = async () => {
    try {
      const response = await API.get('/patients')
      const myPatient = response.data.find(
        (p) => p.userId === user?.id || p.userId === user?._id || p.name === user?.name
)
      setPatientRecord(myPatient || null)
    } catch (error) {
      console.error('Error fetching patient record:', error)
    }
  }

  const specializations = ['All', ...new Set(doctors.map((d) => d.specialization).filter(Boolean))]

  const filteredDoctors = selectedSpec === 'All'
    ? doctors
    : doctors.filter((d) => d.specialization === selectedSpec)

  const handleBook = async () => {
    if (!selectedSlot || !selectedDate) {
      alert('Please select a date and time slot')
      return
    }

    try {
      await API.post('/appointments', {
        patientId: patientRecord?._id || user?.id,
        patientName: user?.name,
        doctorId: selectedDoctor._id,
        doctorName: selectedDoctor.name,
        date: selectedDate,
        slot: selectedSlot,
      })
      setBooked(true)
    } catch (error) {
      alert('Failed to book appointment. Please try again.')
    }
  }

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <p>Loading doctors...</p>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h2 style={styles.logo}>MediConnect</h2>
        <button style={styles.backBtn} onClick={() => navigate('/patient')}>
          ← Back to Dashboard
        </button>
      </div>

      <div style={styles.content}>
        <h3 style={styles.pageTitle}>🔍 Find a Doctor</h3>
        <p style={styles.pageSub}>
          Browse by specialization and book your appointment
        </p>

        {/* Specialization Filter */}
        <div style={styles.filterRow}>
          {specializations.map((spec) => (
            <button
              key={spec}
              onClick={() => setSelectedSpec(spec)}
              style={{
                ...styles.filterBtn,
                backgroundColor: selectedSpec === spec ? '#2563eb' : '#fff',
                color: selectedSpec === spec ? '#fff' : '#334155',
              }}
            >
              {spec}
            </button>
          ))}
        </div>

        {/* Doctor Cards */}
        {filteredDoctors.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>No doctors found for this specialization.</p>
          </div>
        ) : (
          <div style={styles.doctorGrid}>
            {filteredDoctors.map((doctor) => (
              <div key={doctor._id} style={styles.doctorCard}>
                <div style={styles.doctorAvatar}>
                  {doctor.name.charAt(3).toUpperCase()}
                </div>
                <div style={styles.doctorInfo}>
                  <h4 style={styles.doctorName}>{doctor.name}</h4>
                  <span style={styles.specBadge}>
                    {doctor.specialization || 'General'}
                  </span>
                  <div style={styles.doctorMeta}>
                    <span>🏥 {doctor.specialization || 'General Physician'}</span>
                  </div>
                  <button
                    style={styles.bookBtn}
                    onClick={() => {
                      setSelectedDoctor(doctor)
                      setSelectedSlot('')
                      setSelectedDate('')
                      setBooked(false)
                    }}
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Booking Modal */}
        {selectedDoctor && !booked && (
          <div style={styles.modalOverlay}>
            <div style={styles.modal}>
              <h3 style={styles.modalTitle}>Book with {selectedDoctor.name}</h3>
              <p style={styles.modalSub}>
                {selectedDoctor.specialization || 'General Physician'}
              </p>

              <p style={styles.label}>Select Date</p>
              <input
                type="date"
                style={styles.input}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />

              <p style={styles.label}>Select Time Slot</p>
              <div style={styles.slotGrid}>
                {['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'].map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    style={{
                      ...styles.slotBtn,
                      backgroundColor: selectedSlot === slot ? '#2563eb' : '#f1f5f9',
                      color: selectedSlot === slot ? '#fff' : '#334155',
                    }}
                  >
                    {slot}
                  </button>
                ))}
              </div>

              <div style={styles.modalButtons}>
                <button
                  style={styles.cancelBtn}
                  onClick={() => setSelectedDoctor(null)}
                >
                  Cancel
                </button>
                <button style={styles.confirmBtn} onClick={handleBook}>
                  Confirm Booking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {booked && (
          <div style={styles.modalOverlay}>
            <div style={styles.modal}>
              <div style={styles.successIcon}>✅</div>
              <h3 style={styles.modalTitle}>Appointment Booked!</h3>
              <p style={styles.successText}>
                Your appointment with{' '}
                <strong>{selectedDoctor.name}</strong> is confirmed for{' '}
                <strong>{selectedDate}</strong> at{' '}
                <strong>{selectedSlot}</strong>
              </p>
              <button
                style={styles.confirmBtn}
                onClick={() => navigate('/patient')}
              >
                Go to My Dashboard
              </button>
            </div>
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
  backBtn: {
    backgroundColor: 'transparent',
    color: '#94a3b8',
    border: '1px solid #94a3b8',
    padding: '8px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  content: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '24px',
  },
  pageTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#1e3a5f',
    margin: '0 0 4px 0',
  },
  pageSub: {
    color: '#64748b',
    fontSize: '14px',
    marginBottom: '24px',
  },
  filterRow: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginBottom: '24px',
  },
  filterBtn: {
    padding: '8px 16px',
    border: '1px solid #e2e8f0',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
  },
  doctorGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  doctorCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
    display: 'flex',
    gap: '16px',
  },
  doctorAvatar: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    backgroundColor: '#2563eb',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '22px',
    fontWeight: '700',
    flexShrink: 0,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    margin: '0 0 6px 0',
    fontSize: '16px',
    fontWeight: '700',
    color: '#1e3a5f',
  },
  specBadge: {
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  doctorMeta: {
    display: 'flex',
    gap: '16px',
    fontSize: '13px',
    color: '#334155',
    margin: '8px 0 12px 0',
  },
  bookBtn: {
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '40px',
    textAlign: 'center',
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: '15px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '32px',
    width: '100%',
    maxWidth: '440px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
  },
  modalTitle: {
    margin: '0 0 4px 0',
    fontSize: '20px',
    fontWeight: '700',
    color: '#1e3a5f',
  },
  modalSub: {
    color: '#64748b',
    fontSize: '14px',
    marginBottom: '20px',
  },
  label: {
    fontWeight: '600',
    color: '#334155',
    fontSize: '14px',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    marginBottom: '16px',
    boxSizing: 'border-box',
  },
  slotGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '24px',
  },
  slotBtn: {
    padding: '8px 14px',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
  },
  modalButtons: {
    display: 'flex',
    gap: '12px',
  },
  cancelBtn: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#f1f5f9',
    color: '#334155',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  confirmBtn: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  successIcon: {
    fontSize: '48px',
    textAlign: 'center',
    marginBottom: '12px',
  },
  successText: {
    color: '#334155',
    fontSize: '14px',
    lineHeight: '1.6',
    textAlign: 'center',
    marginBottom: '20px',
  },
}

export default BrowseDoctors