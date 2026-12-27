export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'
).replace(/\/$/, '')

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  const isFormData = options.body instanceof FormData
  if (options.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  if (response.status === 204) return null

  let payload
  try {
    payload = await response.json()
  } catch {
    throw new Error(
      response.ok
        ? 'The server returned an invalid response.'
        : `The request failed with status ${response.status}.`,
    )
  }

  if (!response.ok) {
    throw new Error(payload?.error?.message || `The request failed with status ${response.status}.`)
  }

  return payload
}

export function createMediaFormData(files) {
  const formData = new FormData()
  Array.from(files || []).forEach((file) => formData.append('media', file))
  return formData
}

export function getMediaCrossOrigin(url) {
  return typeof url === 'string' && url.startsWith(`${API_BASE_URL}/api/media/`)
    ? 'use-credentials'
    : undefined
}
