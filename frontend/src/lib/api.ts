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

