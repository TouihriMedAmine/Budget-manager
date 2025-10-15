import axios from 'axios'

const configuredBaseUrl = (import.meta as any)?.env?.VITE_API_BASE_URL as string | undefined
// Fallback for GitHub Pages if env isn't injected at build time
const pagesFallback = typeof window !== 'undefined' && window.location.host.endsWith('github.io')
	? 'https://budget-manager-dy4k.onrender.com/api/'
	: undefined
const baseURL = (configuredBaseUrl && configuredBaseUrl.trim().length > 0)
	? configuredBaseUrl
	: (pagesFallback || '/api/')

export const api = axios.create({
	baseURL,
})

// Global 401 handler: clear invalid token and redirect to login
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status
        if (status === 401) {
            try { localStorage.removeItem('auth_token') } catch {}
            // Remove header for future requests
            delete api.defaults.headers.common['Authorization']
            try { window.dispatchEvent(new Event('auth:token-changed')) } catch {}
        }
        return Promise.reject(error)
    }
)

