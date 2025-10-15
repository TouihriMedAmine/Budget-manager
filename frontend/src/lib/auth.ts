import { api } from '@/lib/api'

const TOKEN_KEY = 'auth_token'
const ACCOUNTS_KEY = 'auth_accounts'
export type SavedAccount = { username: string; token: string; avatar?: string | null }
const ACTIVE_USER_KEY = 'auth_active_username'

export function saveToken(token: string) {
	try { localStorage.setItem(TOKEN_KEY, token) } catch {}
	api.defaults.headers.common['Authorization'] = `Token ${token}`
    try { window.dispatchEvent(new Event('auth:token-changed')) } catch {}
}

export function loadToken(): string | null {
	const t = typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null
	if (t) api.defaults.headers.common['Authorization'] = `Token ${t}`
	return t
}

export function clearToken() {
	try { localStorage.removeItem(TOKEN_KEY) } catch {}
	delete api.defaults.headers.common['Authorization']
	try { window.dispatchEvent(new Event('auth:token-changed')) } catch {}
}

// Initialize on import
loadToken()

// Multi-account helpers
function readAccounts(): SavedAccount[] {
    try {
        const raw = localStorage.getItem(ACCOUNTS_KEY)
        return raw ? (JSON.parse(raw) as SavedAccount[]) : []
    } catch { return [] }
}

function writeAccounts(list: SavedAccount[]) {
    try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list)) } catch {}
    try { window.dispatchEvent(new Event('auth:accounts-changed')) } catch {}
}

export function getSavedAccounts(): SavedAccount[] {
    return readAccounts()
}

export function upsertAccount(account: SavedAccount) {
    const list = readAccounts()
    const idx = list.findIndex(a => a.username === account.username)
    if (idx >= 0) list[idx] = { ...list[idx], ...account }
    else list.push(account)
    writeAccounts(list)
}

export function removeAccount(username: string) {
    const list = readAccounts().filter(a => a.username !== username)
    writeAccounts(list)
}

export function setActiveAccount(username: string) {
    const a = readAccounts().find(x => x.username === username)
    if (!a) return
    saveToken(a.token)
    setActiveUsername(username)
}

export function updateAccountAvatar(username: string, avatar: string | null) {
    const list = readAccounts()
    const idx = list.findIndex(a => a.username === username)
    if (idx >= 0) {
        list[idx] = { ...list[idx], avatar }
        writeAccounts(list)
    }
}

export function setActiveUsername(username: string) {
    try { localStorage.setItem(ACTIVE_USER_KEY, username) } catch {}
    try { window.dispatchEvent(new Event('auth:active-changed')) } catch {}
}

export function getActiveUsername(): string | null {
    try { return localStorage.getItem(ACTIVE_USER_KEY) } catch { return null }
}
