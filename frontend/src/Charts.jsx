import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const CHART_COLORS = [
  '#2563eb',
  '#60a5fa',
  '#93c5fd',
  '#bfdbfe',
  '#1e293b',
]

export default function Charts({ summary, rawData = [] }) {
  const dist = summary?.equipment_type_distribution || {}
  const rawColumns = summary?.raw_columns || []
  const distEntries = Object.entries(dist)
    .sort((a, b) => (b[1] || 0) - (a[1] || 0))
  const labels = distEntries.map(([k]) => k)
  const values = distEntries.map(([, v]) => v)

  const distributionData = labels.length
    ? {
        labels,
        datasets: [{
          label: 'Count',
          data: values,
          backgroundColor: labels.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]),
          borderWidth: 0,
          borderRadius: 6,
        }],
      }
    : null

  // Create parameter by equipment charts
  const normalize = (s) => String(s || '').toLowerCase().replace(/[_\s\-]/g, '')

  const findColumn = (candidates) => {
    const cols = rawColumns || []
    const norm = cols.reduce((acc, c) => {
      acc[normalize(c)] = c
      return acc
    }, {})
    for (const cand of candidates) {
      const n = normalize(cand)
      if (n in norm) return norm[n]
    }
    return null
  }

  const createParameterByEquipment = (paramCandidates, color) => {
    if (!rawData.length) return null
    const equipmentCol = findColumn(['equipment_type', 'equipment type', 'equipment', 'type', 'equipmenttype'])
    if (!equipmentCol) return null
    const paramCol = findColumn(paramCandidates)
    if (!paramCol) return null

    const equipmentTypes = [...new Set(rawData.map(r => r[equipmentCol]).filter(v => v && String(v).trim()))]
    if (!equipmentTypes.length) return null

    const data = equipmentTypes.map(type => {
      const values = rawData
        .filter(r => String(r[equipmentCol]).trim() === String(type).trim())
        .map(r => {
          const val = r[paramCol]
          if (val === null || val === undefined || val === '') return NaN
          const num = typeof val === 'string' ? parseFloat(val) : val
          return isNaN(num) ? NaN : num
        })
        .filter(v => !isNaN(v))
      if (!values.length) return 0
      const avg = values.reduce((a, b) => a + b, 0) / values.length
      return Math.round(avg * 100) / 100
    })

    return {
      labels: equipmentTypes,
      datasets: [{
        label: paramCol.charAt(0).toUpperCase() + paramCol.slice(1),
        data,
        backgroundColor: color,
        borderRadius: 6,
      }],
    }
  }

  const flowrateByEquipmentData = createParameterByEquipment(['flowrate', 'flow_rate', 'flow rate', 'flow'], '#06b6d4')
  const tempByEquipmentData = createParameterByEquipment(['temp', 'temperature', 'temperature_c', 'temp_c'], '#f59e0b')
  const pressureByEquipmentData = createParameterByEquipment(['pressure', 'press'], '#ec4899')

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#4b5563' } },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#f9fafb',
        bodyColor: '#e5e7eb',
      },
    },
    scales: {
      y: {
        ticks: { 
          color: '#6b7280',
          stepSize: 1,
          callback: (value) => Number.isInteger(value) ? value : ''
        },
        grid: { color: '#e5e7eb' },
        beginAtZero: true,
      },
      x: {
        ticks: { color: '#6b7280' },
        grid: { display: false },
      },
    },
  }

  return (
    <section style={styles.section}>
      <h2 style={styles.title}>Visualization</h2>
      <div style={styles.grid}>
        {distributionData && (
          <div style={styles.chartBox}>
            <h3 style={styles.chartTitle}>Equipment type distribution</h3>
            <div style={styles.chartHeight}>
              <Bar data={distributionData} options={chartOptions} />
            </div>
          </div>
        )}
        {flowrateByEquipmentData && (
          <div style={styles.chartBox}>
            <h3 style={styles.chartTitle}>Flowrate by Equipment</h3>
            <div style={styles.chartHeight}>
              <Bar data={flowrateByEquipmentData} options={chartOptions} />
            </div>
          </div>
        )}
        {pressureByEquipmentData && (
          <div style={styles.chartBox}>
            <h3 style={styles.chartTitle}>Pressure by Equipment</h3>
            <div style={styles.chartHeight}>
              <Bar data={pressureByEquipmentData} options={chartOptions} />
            </div>
          </div>
        )}
        {tempByEquipmentData && (
          <div style={styles.chartBox}>
            <h3 style={styles.chartTitle}>Temperature by Equipment</h3>
            <div style={styles.chartHeight}>
              <Bar data={tempByEquipmentData} options={chartOptions} />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

const styles = {
  section: { marginBottom: 32 },
  title: { margin: '0 0 16px', fontSize: 18, fontWeight: 600 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(320px, 1fr))', gap: 24 },
  chartBox: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: 20,
    boxShadow: '0 12px 30px rgba(15,23,42,0.06)',
  },
  chartTitle: { margin: '0 0 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-muted)' },
  chartHeight: { height: 280 },
}
