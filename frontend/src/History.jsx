import React from 'react'

export default function History({ items = [], selectedId, onSelect }) {
  // Limit to last 5 items (defensive, backend already does this)
  const displayItems = items.slice(0, 5)
  
  if (displayItems.length === 0) return null

  return (
    <section style={styles.section}>
      <h2 style={styles.title}>Last 5 uploads</h2>
      <div style={styles.list}>
        {displayItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            style={{
              ...styles.item,
              ...(selectedId === item.id ? styles.itemActive : {}),
            }}
          >
            <span style={styles.name}>{item.name}</span>
            <span style={styles.meta}>{item.total_count} records · {new Date(item.created_at).toLocaleString()}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

const styles = {
  section: { flex: 1, minHeight: 0 },
  title: { margin: '0 0 8px', fontSize: 14, fontWeight: 600, color: 'var(--text-muted)' },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    maxHeight: 'calc(100vh - 140px)',
    overflowY: 'auto',
    paddingRight: 4,
  },
  item: {
    padding: '10px 14px',
    borderRadius: 8,
    border: '1px solid var(--border)',
    background: 'var(--surface)',
    color: 'var(--text)',
    textAlign: 'left',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  itemActive: { borderColor: 'var(--accent)', background: 'rgba(99, 102, 241, 0.15)' },
  name: { fontWeight: 600, fontSize: 14 },
  meta: { fontSize: 12, color: 'var(--text-muted)', marginTop: 2 },
}
