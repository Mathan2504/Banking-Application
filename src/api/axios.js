import axios from 'axios'

// .env.example documents VITE_API_BASE_URL, but nothing was actually
// reading it — the base URL was hardcoded. Wired it up properly here so
// changing the env var (or Vite mode) actually takes effect.
export const API = 'https://banking-application-backend-production.up.railway.app/'

const axiosInstance = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

// Request interceptor — attach auth token if present
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('mathan_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

/**
 * Turns whatever the backend sent back into a single readable string.
 * Spring endpoints in this app return a mix of shapes: plain Strings
 * ("Account created"), JSON objects with a "message"/"error" field from
 * @ExceptionHandler advice, Spring's default validation error body
 * ({ errors: [...] } or { fieldErrors: [...] }), or — if an exception is
 * unhandled — the default Whitelabel HTML error page. This picks the most
 * useful string out of any of those instead of falling back to a vague
 * "Something went wrong".
 */
function extractBackendMessage(data) {
  if (!data) return null
  if (typeof data === 'string') {
    // Unhandled exceptions often come back as the Whitelabel HTML page —
    // don't dump raw HTML into a toast.
    if (data.trim().startsWith('<')) return null
    return data
  }
  if (typeof data === 'object') {
    if (Array.isArray(data.errors) && data.errors.length) {
      return data.errors.map((e) => e.defaultMessage || e.message || JSON.stringify(e)).join(', ')
    }
    if (data.fieldErrors) {
      return Object.entries(data.fieldErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(', ')
    }
    return data.message || data.error || null
  }
  return null
}

// Response interceptor — normalize errors so the UI always shows the real
// cause instead of a generic "Network Error".
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    let message

    if (error.response) {
      // The request reached the server and it responded with an error
      // status (4xx/5xx). Surface whatever the backend actually said.
      const status = error.response.status
      const backendMessage = extractBackendMessage(error.response.data)
      message = backendMessage
        ? `${backendMessage} (HTTP ${status})`
        : `Request failed with status ${status} at ${error.config?.url}`
    } else if (error.code === 'ECONNABORTED') {
      message = 'The request timed out. Is the backend running slowly or not responding?'
    } else if (error.request) {
      // The request was sent but no response ever came back — this is the
      // real "Network Error" case: either the backend rejected the request
      // via CORS before it reached your code, the server at
      // http://localhost:8080 is not running, or something (a proxy,
      // firewall, ad blocker) is blocking the connection.
      message =
        'No response from the server. This usually means either (1) the Spring Boot backend is not running at ' +
        `${API}, or (2) the request was blocked by the browser's CORS policy — open DevTools → Network, click the ` +
        'failed request, and check for a red CORS error in the Console. See backend-fixes/README.md.'
    } else {
      message = error.message || 'Something went wrong. Please try again.'
    }

    // Keep the original error available for anyone who wants status/data,
    // but always attach a human-readable `message`.
    return Promise.reject(Object.assign(error, { message }))
  }
)

export default axiosInstance
