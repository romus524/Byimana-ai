
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

async function sendPrediction(endpoint, studentData) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ student: studentData }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(
        typeof result.detail === 'string'
          ? result.detail
          : JSON.stringify(result.detail)
      )
    }

    return result
  } catch (error) {
    throw new Error(error.message || 'Unable to connect to the Byimana API.')
  }
}

export function predictOLevel(studentData) {
  return sendPrediction('/predict/olevel', studentData)
}

export function predictALevel(studentData) {
  return sendPrediction('/predict/alevel', studentData)
}

export async function checkAPIHealth() {
  const response = await fetch(`${API_BASE_URL}/health`)

  if (!response.ok) {
    throw new Error('API health check failed.')
  }

  return response.json()
}

export async function getStudents({
  search = '',
  educationLevel = '',
  classLevel = '',
  page = 1,
  pageSize = 20,
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  })

  if (search.trim()) params.set('search', search.trim())
  if (educationLevel) params.set('education_level', educationLevel)
  if (classLevel) params.set('class_level', classLevel)

  const response = await fetch(
    `${API_BASE_URL}/students?${params.toString()}`
  )

  if (!response.ok) {
    throw new Error('Unable to load students.')
  }

  return response.json()
}

export async function getStudent(studentId) {
  const response = await fetch(
    `${API_BASE_URL}/students/${encodeURIComponent(studentId)}`
  )

  if (!response.ok) {
    throw new Error('Unable to load student details.')
  }

  return response.json()
}

export async function getDashboardAnalytics() {
  const response = await fetch(
    `${API_BASE_URL}/analytics/dashboard`
  )

  if (!response.ok) {
    throw new Error('Unable to load dashboard analytics.')
  }

  return response.json()
}
export async function getAcademicPerformance() {
  const response = await fetch(
    `${API_BASE_URL}/analytics/academic-performance`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch academic performance data.");
  }

  return response.json();
}
export async function getReportsAnalytics() {
  const response = await fetch(
    `${API_BASE_URL}/analytics/academic-performance`
  )

  if (!response.ok) {
    throw new Error('Unable to load reports and analytics.')
  }

  return response.json()
}
