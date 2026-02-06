import React, { useState, useRef } from 'react'
import { api } from './api'

export default function Upload({ onDone }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const handleChange = (e) => {
    const f = e.target.files?.[0]
    setFile(f || null)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) return
    setUploading(true)
    setError('')
    try {
      await api.upload(file)
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      onDone()
    } catch (e) {
      setError(e.message)
    }
    setUploading(false)
  }

  return (
    <section style={styles.section}>
      <div style={styles.heroCard}>
        <div style={styles.heroHeader}>
          <h2 style={styles.title}>Upload Equipment Data</h2>
          <p style={styles.subtitle}>
            Click anywhere to select a CSV file or drag and drop it here. We will analyze and visualize your data.
          </p>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.dropZone}>
            <input
              ref={inputRef}
              type="file"
              accept=".csv"
              onChange={handleChange}
              style={styles.hiddenInput}
            />
            <div style={styles.dropInner}>
              <span style={styles.dropIcon}>📄</span>
              <span style={styles.dropTitle}>Click to select a file</span>
              <span style={styles.dropHint}>or drag and drop a .csv file here</span>
              <button
                type="button"
                style={styles.primaryButton}
                onClick={() => inputRef.current?.click()}
              >
                Browse CSV file
              </button>
              <span style={styles.accepts}>Accepts CSV (.csv)</span>
            </div>
          </label>
          {file && (
            <div style={styles.fileRow}>
              <span style={styles.fileName}>{file.name}</span>
              <button type="submit" disabled={uploading} style={styles.uploadButton}>
                {uploading ? 'Uploading…' : 'Upload & analyze'}
              </button>
            </div>
          )}
        </form>
        {error && <p style={styles.error}>{error}</p>}
      </div>
    </section>
  )
}

const styles = {
  section: { marginBottom: 32, display: 'flex', justifyContent: 'center' },
  heroCard: {
    width: '100%',
    maxWidth: 900,
    borderRadius: 16,
    border: '1px solid var(--border)',
    background: 'var(--surface)',
    padding: 32,
    boxShadow: '0 18px 45px rgba(15,23,42,0.12)',
  },
  heroHeader: { marginBottom: 24 },
  title: { margin: 0, fontSize: 24, fontWeight: 700 },
  subtitle: { margin: '8px 0 0', fontSize: 14, color: 'var(--text-muted)' },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  hiddenInput: { display: 'none' },
  dropZone: {
    borderRadius: 14,
    border: '1px dashed #cbd5f5',
    background: '#f9fafb',
    padding: '32px 24px',
    cursor: 'pointer',
    display: 'block',
  },
  dropInner: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    textAlign: 'center',
  },
  dropIcon: { fontSize: 32, marginBottom: 4 },
  dropTitle: { fontSize: 16, fontWeight: 600 },
  dropHint: { fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 },
  primaryButton: {
    padding: '9px 18px',
    borderRadius: 999,
    border: 'none',
    background: 'var(--accent)',
    color: 'white',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: 4,
  },
  accepts: { fontSize: 12, color: 'var(--text-muted)', marginTop: 4 },
  fileRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: '10px 12px',
    borderRadius: 10,
    background: '#ffffff',
    border: '1px solid var(--border)',
  },
  fileName: { fontSize: 13, color: 'var(--text-muted)' },
  uploadButton: {
    padding: '8px 16px',
    borderRadius: 999,
    border: 'none',
    background: 'var(--accent)',
    color: 'white',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  error: { margin: '8px 0 0', color: 'var(--error)', fontSize: 14 },
}
