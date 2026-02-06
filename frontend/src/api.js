// Point the frontend to the Django API via Vite dev proxy.
// Vite proxies /api to the Django server in vite.config.js.
const BASE = '/api'

const fetchOptions = {
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
}

async function ensureCsrf() {
  // Hit an endpoint that sets the CSRF cookie before making POSTs
  await fetch(`${BASE}/auth/csrf/`, { credentials: 'include' })
}

function getCSRFToken() {
  // Extract CSRF token from csrftoken cookie
  const cookies = document.cookie.split('; ')
  for (const cookie of cookies) {
    const [name, value] = cookie.split('=')
    if (name === 'csrftoken') {
      return decodeURIComponent(value)
    }
  }
  return ''
}

function getPostOptions(body) {
  // Include CSRF token in POST headers
  return {
    credentials: 'include',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCSRFToken(),
    },
    body: JSON.stringify(body),
  }
}

export const api = {
  async signUp(username, email, password) {
    await ensureCsrf()
    const res = await fetch(`${BASE}/auth/signup/`, getPostOptions({ username, email, password }))
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || res.statusText)
    }
    return res.json()
  },

  async signIn(username, password) {
    await ensureCsrf()
    const res = await fetch(`${BASE}/auth/signin/`, getPostOptions({ username, password }))
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || res.statusText)
    }
    return res.json()
  },

  async signOut() {
    const res = await fetch(`${BASE}/auth/signout/`, getPostOptions({}))
    if (!res.ok) throw new Error('Failed to sign out')
    return res.json()
  },

  async getCurrentUser() {
    const res = await fetch(`${BASE}/auth/me/`, fetchOptions)
    if (!res.ok) return null
    return res.json()
  },

  async upload(file) {
    await ensureCsrf()
    const form = new FormData()
    form.append('file', file)
    const res = await fetch(`${BASE}/upload/`, {
      credentials: 'include',
      method: 'POST',
      headers: {
        'X-CSRFToken': getCSRFToken(),
      },
      body: form,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || res.statusText)
    }
    return res.json()
  },

  async getSummary(datasetId = null) {
    const url = datasetId ? `${BASE}/summary/${datasetId}/` : `${BASE}/summary/`
    const res = await fetch(url, fetchOptions)
    if (!res.ok) throw new Error('Failed to load summary')
    return res.json()
  },

  async getSummaryWithData(datasetId = null) {
    const url = datasetId
      ? `${BASE}/summary-with-data/?dataset_id=${datasetId}`
      : `${BASE}/summary-with-data/`
    const res = await fetch(url, fetchOptions)
    if (!res.ok) throw new Error('Failed to load data')
    return res.json()
  },

  async getHistory() {
    const res = await fetch(`${BASE}/history/`, fetchOptions)
    if (!res.ok) throw new Error('Failed to load history')
    return res.json()
  },

  async downloadReport(datasetId = null) {
    const path = datasetId ? `${BASE}/report/${datasetId}/` : `${BASE}/report/`
    const res = await fetch(path, { credentials: 'include' })
    if (!res.ok) throw new Error('Failed to download report')
    const blob = await res.blob()
    const name = res.headers.get('Content-Disposition')?.match(/filename="?([^";]+)"?/)?.[1] || 'report.pdf'
    return { blob, name }
  },
}
