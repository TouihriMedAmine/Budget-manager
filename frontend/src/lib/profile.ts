export const AVATAR_KEY = 'profile_avatar_dataurl'
export const AVATAR_CHANGED_EVENT = 'profile:avatar-changed'
export const USERNAME_KEY = 'profile_username'
export const USERNAME_CHANGED_EVENT = 'profile:username-changed'

export function saveAvatarDataUrl(dataUrl: string) {
	try { localStorage.setItem(AVATAR_KEY, dataUrl) } catch {}
	// notify same-tab listeners
	try { window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT)) } catch {}
}

export function loadAvatarDataUrl(): string | null {
	try { return localStorage.getItem(AVATAR_KEY) } catch { return null }
}

export function clearAvatar() {
	try { localStorage.removeItem(AVATAR_KEY) } catch {}
	try { window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT)) } catch {}
}

export function saveUsername(username: string) {
	try { localStorage.setItem(USERNAME_KEY, username) } catch {}
	try { window.dispatchEvent(new Event(USERNAME_CHANGED_EVENT)) } catch {}
}

export function loadUsername(): string | null {
	try { return localStorage.getItem(USERNAME_KEY) } catch { return null }
}


