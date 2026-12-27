export function formatShortMonthYear(dateString) {
  if (!dateString) return 'Undated'
  const date = new Date(dateString + (dateString.length === 10 ? 'T00:00:00' : ''))
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })
}

export function formatFullDate(dateString) {
  if (!dateString) return 'Undated'
  const date = new Date(dateString + (dateString.length === 10 ? 'T00:00:00' : ''))
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getTodayISO() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
