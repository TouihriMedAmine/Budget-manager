import axios from 'axios'

const configuredBaseUrl = (import.meta as any)?.env?.VITE_API_BASE_URL as string | undefined
const baseURL = configuredBaseUrl && configuredBaseUrl.trim().length > 0 ? configuredBaseUrl : '/api/'

export const api = axios.create({
	baseURL,
})

