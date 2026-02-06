import React, { useMemo, useState, useEffect, useCallback } from 'react'
import { api } from './api'
import Upload from './Upload'
import DataTable from './DataTable'
import Charts from './Charts'
import History from './History'

function downloadCsv({ columns, rows, filename = 'equipment_data.csv' }) {
  const esc = (v) => {
    const s = String(v ?? '')
    if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`
    return s
  }
  const header = columns.map(esc).join(',')
  const lines = rows.map((r) => columns.map((c) => esc(r?.[c])).join(','))
  const csv = [header, ...lines].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Dashboard({ user, onSignOut }) {
  const [summary, setSummary] = useState(null)
  const [fullData, setFullData] = useState(null)
  const [history, setHistory] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [downloadingPdf, setDownloadingPdf] = useState(false)

  const loadSummary = useCallback(async (id = null) => {
    try {
      const data = await api.getSummaryWithData(id)
      // Only set data if we actually have valid data
      if (data && data.total_count > 0 && (data.numeric_stats || data.averages)) {
        setFullData(data)
        setSummary(data)
        setError('')
      } else {
        // No valid data - clear everything
        setFullData(null)
        setSummary(null)
        setError('')
      }
    } catch (e) {
      // If API returns error (like 404 for no dataset), clear data
      setFullData(null)
      setSummary(null)
      setError('')
    }
  }, [])

  const loadHistory = useCallback(async () => {
    try {
      const list = await api.getHistory()
      setHistory(list)
    } catch (e) {
      setHistory([])
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const tasks = [loadHistory()]
    // Only load summary when the user has interacted (selected history or uploaded)
    if (hasInteracted) tasks.push(loadSummary(selectedId))
    Promise.all(tasks).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [selectedId, loadSummary, loadHistory, hasInteracted])

  const onUploadDone = () => {
    setHasInteracted(true)
    loadSummary(null)
    loadHistory()
  }

  const onSelectHistory = (id) => {
    setSelectedId(id)
    setHasInteracted(true)
    loadSummary(id)
  }

  const clearSelection = () => {
    setSelectedId(null)
    loadSummary(null)
  }

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true)
    try {
      const { blob, name } = await api.downloadReport(selectedId)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError(e.message)
    }
    setDownloadingPdf(false)
  }

  const displayName = user?.email || user?.username || 'User'

  const numericCards = useMemo(() => {
    const stats = summary?.numeric_stats
    if (stats && Object.keys(stats).length > 0) {
      return Object.entries(stats).map(([key, v]) => ({
        key,
        avg: v?.avg,
        min: v?.min,
        max: v?.max,
      }))
    }
    const avgs = summary?.averages || {}
    return Object.entries(avgs).map(([key, avg]) => ({ key, avg, min: null, max: null }))
  }, [summary])

  const typePills = useMemo(() => {
    const dist = summary?.equipment_type_distribution || {}
    return Object.entries(dist).sort((a, b) => (b[1] || 0) - (a[1] || 0))
  }, [summary])

  const handleDownloadCsv = () => {
    if (!fullData?.raw_columns?.length || !fullData?.raw_data?.length) return
    const base = (fullData?.name || 'equipment_data').replaceAll(/\s+/g, '_')
    downloadCsv({
      columns: fullData.raw_columns,
      rows: fullData.raw_data,
      filename: `${base}.csv`,
    })
  }

  const handleSignOut = async () => {
    try {
      await api.signOut()
    } catch (e) {
      // Even if API call fails, clear local state
      console.error('Sign out error:', e)
    } finally {
      // Always clear state and redirect
      setSummary(null)
      setFullData(null)
      setHistory([])
      setSelectedId(null)
      setError('')
      onSignOut()
    }
  }

  return (
    <div style={styles.wrapper}>
      <header style={styles.header}>
        <h1 style={styles.logo}>Chemical Equipment Analyzer</h1>
        <div style={styles.actions}>
          <span style={styles.user}>{displayName}</span>
          <button type="button" onClick={handleDownloadCsv} disabled={!fullData?.raw_data?.length} style={styles.ghostBtn}>
            CSV
          </button>
          <button type="button" onClick={handleDownloadPdf} disabled={downloadingPdf} style={styles.primaryBtn}>
            {downloadingPdf ? 'Downloading…' : 'Report'}
          </button>
          <button type="button" onClick={handleSignOut} style={styles.logoutBtn}>
            Sign Out
          </button>
        </div>
      </header>

      <main style={styles.main}>
        <Upload onDone={onUploadDone} />

        {selectedId != null && (
          <button type="button" onClick={clearSelection} style={styles.clearBtn}>
            Show latest dataset
          </button>
        )}

        {error && <p style={styles.error}>{error}</p>}
        {loading && !fullData && <p style={styles.loading}>Loading…</p>}

        {/* Show stats only if we have valid data */}
        {summary && fullData && summary.total_count > 0 && numericCards.length > 0 && (
          <>
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Statistics Summary</h2>

              <div style={styles.statsGrid}>
                {numericCards.slice(0, 3).map((card) => (
                  <div key={card.key} style={styles.statCard}>
                    <div style={styles.statTitleRow}>
                      <span style={styles.statTitle}>{card.key}</span>
                    </div>
                    <div style={styles.statRows}>
                      <div style={styles.statRow}>
                        <span style={styles.statLabel}>Average</span>
                        <span style={styles.statValue}>{card.avg ?? 'N/A'}</span>
                      </div>
                      <div style={styles.statRow}>
                        <span style={styles.statLabel}>Min</span>
                        <span style={styles.statValue}>{card.min ?? 'N/A'}</span>
                      </div>
                      <div style={styles.statRow}>
                        <span style={styles.statLabel}>Max</span>
                        <span style={styles.statValue}>{card.max ?? 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                ))}

                <div style={styles.statCard}>
                  <div style={styles.statTitleRow}>
                    <span style={styles.statTitle}>Total Equipment</span>
                  </div>
                  <div style={styles.statRows}>
                    <div style={styles.statRow}>
                      <span style={styles.statLabel}>Count</span>
                      <span style={styles.statValue}>{summary.total_count}</span>
                    </div>
                    <div style={styles.statRow}>
                      <span style={styles.statLabel}>Types</span>
                      <span style={styles.statValue}>{typePills.length}</span>
                    </div>
                    <div style={styles.statRow}>
                      <span style={styles.statLabel}>Dataset</span>
                      <span style={styles.statValueSmall}>{fullData?.name || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {typePills.length > 0 && (
                <div style={styles.pillsWrap}>
                  <div style={styles.pillsTitle}>Equipment Type Distribution</div>
                  <div style={styles.pillsRow}>
                    {typePills.map(([k, v]) => (
                      <div key={k} style={styles.pill}>
                        <span style={styles.pillText}>{k}</span>
                        <span style={styles.pillBadge}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <Charts summary={summary} rawData={fullData?.raw_data || []} />

            {fullData.raw_data && fullData.raw_data.length > 0 && (
              <DataTable columns={fullData.raw_columns} rows={fullData.raw_data} />
            )}
          </>
        )}

        {/* Show empty message only if no data and not loading */}
        {!loading && !error && (!summary || !fullData || summary.total_count === 0 || numericCards.length === 0) && (
          <p style={styles.empty}>Upload a CSV to see summary and charts.</p>
        )}

        {/* Always show history if there are items */}
        {history.length > 0 && (
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>History</h2>
            <History
              items={history}
              selectedId={selectedId}
              onSelect={onSelectHistory}
            />
          </section>
        )}
      </main>
    </div>
  )
}

const styles = {
  wrapper: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    borderBottom: '1px solid var(--border)',
    background: 'var(--surface)',
  },
  logo: { margin: 0, fontSize: 20, fontWeight: 700 },
  actions: { display: 'flex', alignItems: 'center', gap: 12 },
  user: {
    color: 'var(--text-muted)',
    fontSize: 13,
    maxWidth: 260,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  primaryBtn: {
    height: 36,
    padding: '0 14px',
    borderRadius: 10,
    background: 'var(--accent)',
    color: 'white',
    fontSize: 13,
    fontWeight: 700,
    border: '1px solid transparent',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    cursor: 'pointer',
  },
  ghostBtn: {
    height: 36,
    padding: '0 14px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text)',
    fontSize: 13,
    fontWeight: 600,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    cursor: 'pointer',
  },
  logoutBtn: {
    height: 36,
    padding: '0 14px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text)',
    fontSize: 13,
    fontWeight: 600,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    cursor: 'pointer',
  },
  main: {
    flex: 1,
    padding: 32,
    maxWidth: 1200,
    width: '100%',
    margin: '0 auto',
  },
  clearBtn: {
    marginBottom: 16,
    padding: '8px 14px',
    borderRadius: 8,
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text)',
    fontSize: 14,
    cursor: 'pointer',
  },
  section: { marginBottom: 32 },
  sectionTitle: { margin: '0 0 16px', fontSize: 18, fontWeight: 600 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 },
  statCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: 16,
    boxShadow: '0 12px 30px rgba(15,23,42,0.04)',
  },
  statTitleRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  statTitle: { fontSize: 13, fontWeight: 700, color: 'var(--text)' },
  statRows: { display: 'grid', rowGap: 6 },
  statRow: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  statLabel: { fontSize: 12, color: 'var(--text-muted)' },
  statValue: { fontSize: 14, fontWeight: 800, color: 'var(--text)' },
  statValueSmall: { fontSize: 12, fontWeight: 700, color: 'var(--text)' },
  pillsWrap: { marginTop: 14 },
  pillsTitle: { fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10 },
  pillsRow: { display: 'flex', flexWrap: 'wrap', gap: 10 },
  pill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    padding: '8px 10px',
    borderRadius: 999,
    border: '1px solid var(--border)',
    background: 'var(--surface)',
  },
  pillText: { fontSize: 12, color: 'var(--text)', fontWeight: 600 },
  pillBadge: {
    minWidth: 22,
    height: 18,
    padding: '0 6px',
    borderRadius: 999,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(37, 99, 235, 0.10)',
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: 800,
  },
  error: { color: 'var(--error)', marginBottom: 16 },
  loading: { color: 'var(--text-muted)' },
  empty: { color: 'var(--text-muted)' },
}
