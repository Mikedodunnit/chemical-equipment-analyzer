import React, { useState } from 'react'
import { api } from './api'

export default function Auth({ onAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isSignUp) {
        await api.signUp(username, email, password)
      } else {
        await api.signIn(username, password)
      }
      onAuthSuccess()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.authPage}>
      <div style={styles.authCard}>
        <h1 style={styles.title}>Chemical Equipment Analyzer</h1>
        <p style={styles.subtitle}>
          {isSignUp ? 'Create an account' : 'Sign in to upload and view data'}
        </p>

        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={styles.input}
            autoComplete="username"
          />
          {isSignUp && (
            <input
              type="email"
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              autoComplete="email"
            />
          )}
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
          />
          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Please wait…' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setIsSignUp((s) => !s)
            setError('')
          }}
          style={styles.toggle}
        >
          {isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  authPage: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    background: '#e5e7eb',
  },
  authCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: 32,
    width: '100%',
    maxWidth: 420,
    boxShadow: '0 12px 30px rgba(15,23,42,0.08)',
  },
  title: { margin: '0 0 4px', fontSize: 24, fontWeight: 700 },
  subtitle: { margin: '0 0 20px', color: 'var(--text-muted)', fontSize: 14 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: {
    padding: '12px 14px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'var(--surface)',
    fontSize: 14,
    outline: 'none',
    fontFamily: 'inherit',
  },
  submitBtn: {
    marginTop: 4,
    padding: '12px 14px',
    borderRadius: 10,
    background: 'var(--accent)',
    color: 'white',
    fontSize: 14,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
  },
  toggle: {
    marginTop: 16,
    padding: 0,
    border: 'none',
    background: 'none',
    color: 'var(--accent)',
    fontSize: 14,
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  error: {
    marginBottom: 12,
    padding: '10px 12px',
    borderRadius: 8,
    background: '#fee2e2',
    color: '#dc2626',
    fontSize: 13,
  },
}
