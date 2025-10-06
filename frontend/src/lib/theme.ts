type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

function getSystemTheme(): Theme {
	if (typeof window === 'undefined' || !window.matchMedia) return 'light'
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme) {
	document.documentElement.dataset.theme = theme
}

export function initTheme() {
	const stored = (typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null) as Theme | null
	const theme = stored ?? getSystemTheme()
	applyTheme(theme)
	// If no stored preference, follow system changes live
	if (!stored && typeof window !== 'undefined' && window.matchMedia) {
		const mql = window.matchMedia('(prefers-color-scheme: dark)')
		const listener = () => applyTheme(mql.matches ? 'dark' : 'light')
		try {
			mql.addEventListener('change', listener)
		} catch {
			// Safari fallback
			// @ts-ignore
			mql.addListener(listener)
		}
	}
}

export function toggleTheme() {
	const current = (document.documentElement.dataset.theme as Theme) || getSystemTheme()
	const next: Theme = current === 'dark' ? 'light' : 'dark'
	applyTheme(next)
	try { localStorage.setItem(STORAGE_KEY, next) } catch {}
}

export function getEffectiveTheme(): Theme {
	return (document.documentElement.dataset.theme as Theme) || getSystemTheme()
}
