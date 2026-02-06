import React, { useMemo, useState } from 'react'

export default function DataTable({ columns = [], rows = [] }) {
  const [query, setQuery] = useState('')

  const equipmentCol = useMemo(() => {
    const lower = columns.map((c) => [c, String(c).toLowerCase()])
    return (
      lower.find(([, c]) => c === 'equipment')?.[0] ||
      lower.find(([, c]) => c.includes('equipment_name'))?.[0] ||
      lower.find(([, c]) => c.includes('equipment'))?.[0] ||
      null
    )
  }, [columns])

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    if (equipmentCol) {
      return rows.filter((r) => String(r?.[equipmentCol] ?? '').toLowerCase().includes(q))
    }
    return rows.filter((r) =>
      columns.some((c) => String(r?.[c] ?? '').toLowerCase().includes(q))
    )
  }, [rows, columns, query, equipmentCol])

  return (
    <section style={styles.section}>
      <div style={styles.headerRow}>
        <h2 style={styles.title}>Chemical Equipment Data</h2>
        <div style={styles.headerMeta}>
          <span style={styles.count}>
            Showing <b>{filteredRows.length}</b> of <b>{rows.length}</b> items
          </span>
        </div>
      </div>

      <div style={styles.toolbar}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={equipmentCol ? `Search by ${equipmentCol}…` : 'Search equipment…'}
          style={styles.search}
        />
      </div>
      <div style={styles.wrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col} style={styles.th}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row, i) => (
              <tr key={i}>
                {columns.map((col) => (
                  <td key={col} style={styles.td}>{String(row[col] ?? '')}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

const styles = {
  section: { marginTop: 32 },
  headerRow: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, marginBottom: 10 },
  title: { margin: 0, fontSize: 18, fontWeight: 700 },
  headerMeta: { display: 'flex', alignItems: 'center', gap: 12 },
  count: { color: 'var(--text-muted)', fontSize: 12 },
  toolbar: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 },
  search: {
    width: 'min(520px, 100%)',
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'var(--surface)',
    outline: 'none',
    fontSize: 13,
  },
  wrapper: { overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 12, background: 'var(--surface)' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 14 },
  th: {
    textAlign: 'left',
    padding: '12px 14px',
    background: 'var(--surface)',
    borderBottom: '1px solid var(--border)',
    fontWeight: 600,
  },
  td: {
    padding: '10px 14px',
    borderBottom: '1px solid var(--border)',
  },
}
