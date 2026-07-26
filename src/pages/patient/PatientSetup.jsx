import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/axios'

function PatientSetup() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [age, setAge] = useState('')
  const [condition, setCondition] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSetup = async () => {
    if (!age || !condition) {
      setError('Please fill in all fields')
      return
    }
    try {
      setLoading(true)
      const patientsRes = await API.get('/patients')
      const myPatient = patientsRes.data.find(
        (p) => p.userId === user?.id || p.name === user?.name
      )
      if (myPatient) {
        await API.put(`/patients/${myPatient._id}`, {
          age: parseInt(age),
          condition,
        })
      }
      navigate('/patient')
    } catch (error) {
      setError('Failed to save profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>MediConnect</h2>
        <p style={styles.subtitle}>Complete your health profile</p>
        <p style={styles.description}>
          Please fill in your details so doctors can better understand your health needs.
        </p>

        {error && <p style={styles.error}>{error}</p>}

        <p style={styles.label}>Your Age</p>
        <input
          style={styles.input}
          type="number"
          placeholder="Enter your age"
          value={age}
          onChange={(e) => setAge(e.target.value)}
        />

        <p style={styles.label}>Current Health Condition</p>
        <input
          style={styles.input}
          type="text"
          placeholder="e.g. Back Pain, Fever, General Checkup"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
        />

        <button
          style={{
            ...styles.btn,
            opacity: loading ? 0.7 : 1,
          }}
          onClick={handleSetup}
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save and Continue'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f0f4f8',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '16px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '420px',
  },
  title: {
    textAlign: 'center',
    fontSize: '28px',
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: '4px',
  },
  subtitle: {
    textAlign: 'center',
    color: '#2563eb',
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '8px',
  },
  description: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: '13px',
    marginBottom: '24px',
    lineHeight: '1.5',
  },
  error: {
    color: '#ef4444',
    fontSize: '13px',
    marginBottom: '12px',
    textAlign: 'center',
  },
  label: {
    fontWeight: '600',
    color: '#334155',
    fontSize: '14px',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    marginBottom: '16px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  btn: {
    width: '100%',
    padding: '13px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default PatientSetup