import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/axios'

function PharmacistDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPrescriptions()
  }, [])

  const fetchPrescriptions = async () => {
    try {
      const response = await API.get('/prescriptions')
      setPrescriptions(response.data)
    } catch (error) {
      console.error('Error fetching prescriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleUpdateStatus = async (prescriptionId, newStatus) => {
    try {
      await API.put(`/prescriptions/${prescriptionId}/status`, {
        pharmacistStatus: newStatus,
      })
      const updated = prescriptions.map((p) =>
        p._id === prescriptionId
          ? { ...p, pharmacistStatus: newStatus }
          : p
      )
      setPrescriptions(updated)
    } catch (error) {
      alert('Failed to update status.')
    }
  }

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <p style={styles.loadingText}>Loading prescriptions...</p>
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
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div style={styles.content}>
        <h3 style={styles.pageTitle}>💊 Pharmacist Dashboard</h3>
        <p style={styles.pageSub}>
          Manage incoming prescriptions and update medicine status
        </p>

        {prescriptions.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>
              ⏳ No prescriptions received yet.
            </p>
          </div>
        ) : (
          prescriptions.map((prescription) => (
            <div key={prescription._id} style={styles.prescriptionCard}>
              <div style={styles.cardHeader}>
                <div>
                  <h4 style={styles.patientName}>{prescription.patientName}</h4>
                  <p style={styles.patientInfo}>
                    Doctor: {prescription.doctorName}
                  </p>
                </div>
                <div style={{
                  ...styles.statusBadge,
                  backgroundColor:
                    prescription.pharmacistStatus === 'Ready for Collection'
                      ? '#dcfce7'
                      : prescription.pharmacistStatus === 'Preparing'
                      ? '#fef9c3'
                      : '#e0f2fe',
                  color:
                    prescription.pharmacistStatus === 'Ready for Collection'
                      ? '#16a34a'
                      : prescription.pharmacistStatus === 'Preparing'
                      ? '#ca8a04'
                      : '#0369a1',
                }}>
                  {prescription.pharmacistStatus}
                </div>
              </div>

              {/* Medicines */}
              <div style={styles.section}>
                <p style={styles.sectionTitle}>💊 Medicines to Prepare</p>
                <div style={styles.medicineList}>
                  {prescription.medicines.map((med, index) => (
                    <div key={index} style={styles.medicineItem}>
                      ● {med}
                    </div>
                  ))}
                </div>
              </div>

              {/* Diet */}
              <div style={styles.section}>
                <p style={styles.sectionTitle}>🥗 Diet Instructions</p>
                <p style={styles.dietText}>{prescription.diet}</p>
              </div>

              {/* Note */}
              {prescription.note && (
                <div style={styles.section}>
                  <p style={styles.sectionTitle}>📝 Doctor's Note</p>
                  <p style={styles.noteText}>{prescription.note}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div style={styles.buttonRow}>
                <button
                  style={{
                    ...styles.actionBtn,
                    backgroundColor: '#fef9c3',
                    color: '#ca8a04',
                  }}
                  onClick={() => handleUpdateStatus(prescription._id, 'Preparing')}
                >
                  🔄 Mark as Preparing
                </button>
                <button
                  style={{
                    ...styles.actionBtn,
                    backgroundColor: '#dcfce7',
                    color: '#16a34a',
                  }}
                  onClick={() => handleUpdateStatus(prescription._id, 'Ready for Collection')}
                >
                  ✅ Mark as Ready
                </button>
                <button
                  style={{
                    ...styles.actionBtn,
                    backgroundColor: '#e0f2fe',
                    color: '#0369a1',
                  }}
                  onClick={() => handleUpdateStatus(prescription._id, 'Collected by Patient')}
                >
                  📦 Mark as Collected
                </button>
              </div>
            </div>
          ))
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
    maxWidth: '800px',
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
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '40px',
    textAlign: 'center',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: '15px',
  },
  prescriptionCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '16px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
  },
  patientName: {
    margin: '0 0 4px 0',
    fontSize: '18px',
    fontWeight: '700',
    color: '#1e3a5f',
  },
  patientInfo: {
    color: '#64748b',
    fontSize: '13px',
    margin: 0,
  },
  statusBadge: {
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
  },
  section: {
    marginBottom: '16px',
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#334155',
    fontSize: '14px',
    margin: '0 0 8px 0',
  },
  medicineList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  medicineItem: {
    color: '#334155',
    fontSize: '14px',
  },
  dietText: {
    color: '#334155',
    fontSize: '14px',
    margin: 0,
  },
  noteText: {
    color: '#64748b',
    fontSize: '13px',
    fontStyle: 'italic',
    margin: 0,
  },
  buttonRow: {
    display: 'flex',
    gap: '12px',
    marginTop: '16px',
    flexWrap: 'wrap',
  },
  actionBtn: {
    padding: '10px 16px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default PharmacistDashboard