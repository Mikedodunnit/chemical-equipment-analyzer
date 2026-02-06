import React, { useState, useEffect } from 'react'
import { api } from './api'
import Dashboard from './Dashboard'
import Auth from './Auth'
import Landing from './Landing'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAuth, setShowAuth] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const currentUser = await api.getCurrentUser()
      setUser(currentUser)
    } catch (e) {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const handleAuthSuccess = () => {
    checkAuth()
  }

  const handleSignOut = () => {
    setUser(null)
    setShowAuth(false)
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
      </div>
    )
  }

  if (!user && !showAuth) {
    return <Landing onGetStarted={() => setShowAuth(true)} />
  }

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />
  }

  return <Dashboard user={user} onSignOut={handleSignOut} />
}

