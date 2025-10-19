import { Route, Routes, useNavigate, Navigate } from 'react-router-dom'
import { PlannerPage } from './pages/PlannerPage'
import { getEffectiveTheme, toggleTheme } from '@/lib/theme'
import LoginPage from '@/pages/LoginPage'
import SettingsPage from './pages/SettingsPage'
import SignupPage from '@/pages/SignupPage'
// import VerifyPage from '@/pages/VerifyPage'
import ForgotPasswordPage from '@/pages/ForgotPasswordPage'
import { clearToken, loadToken, getSavedAccounts, setActiveAccount, removeAccount, updateAccountAvatar, getActiveUsername, setActiveUsername } from '@/lib/auth'
import { useEffect, useState } from 'react'
import { AVATAR_CHANGED_EVENT, USERNAME_CHANGED_EVENT, loadAvatarDataUrl, loadUsername } from '@/lib/profile'
import { api } from '@/lib/api'
import Footer from '@/components/Footer'

export default function App() {
	const isDark = getEffectiveTheme() === 'dark'
	const navigate = useNavigate()
	const [isLoggedIn, setIsLoggedIn] = useState(!!loadToken())
	const [avatarUrl, setAvatarUrl] = useState<string | null>(loadAvatarDataUrl())
	const [username, setUsername] = useState<string | null>(getActiveUsername() || loadUsername())
	const [accounts, setAccounts] = useState(getSavedAccounts())
	const [showSwitch, setShowSwitch] = useState(false)
	function RequireLoggedOut({ children }: { children: JSX.Element }) {
		return isLoggedIn ? <Navigate to="/planner" replace /> : children
	}
	function RequireAuth({ children }: { children: JSX.Element }) {
		return isLoggedIn ? children : <Navigate to="/login" replace />
	}

	useEffect(() => {
		function onAvatarChange() { setAvatarUrl(loadAvatarDataUrl()) }
		function onUsernameChange() { setUsername(loadUsername()) }
		function onAccountsChange() { setAccounts(getSavedAccounts()) }
        function refetchMeLocal() {
			if (!loadToken()) return
            api.get<{ username: string; email: string; first_name: string; avatar?: string | null; avatar_data_url?: string | null }>('auth/me/').then(r => {
				const serverName = r.data.first_name || r.data.username
				if (serverName) setUsername(serverName)
                const displayAvatar = r.data.avatar_data_url || r.data.avatar || null
                if (displayAvatar) setAvatarUrl(displayAvatar)
                updateAccountAvatar(r.data.username, displayAvatar)
			}).catch(() => {})
		}
		function onTokenChanged() { setIsLoggedIn(!!loadToken()) }
		window.addEventListener(AVATAR_CHANGED_EVENT, onAvatarChange)
		window.addEventListener(USERNAME_CHANGED_EVENT, onUsernameChange)
		window.addEventListener('auth:accounts-changed', onAccountsChange)
		window.addEventListener('auth:active-changed', onUsernameChange)
		window.addEventListener('auth:token-changed', refetchMeLocal)
		window.addEventListener('auth:token-changed', onTokenChanged)
		// fetch from backend if logged in
        if (isLoggedIn) {
            api.get<{ username: string; email: string; first_name: string; avatar?: string | null; avatar_data_url?: string | null }>('auth/me/')
				.then(r => {
					const serverName = r.data.first_name || r.data.username
					if (serverName) setUsername(serverName)
                    const displayAvatar = r.data.avatar_data_url || r.data.avatar || null
                    if (displayAvatar) setAvatarUrl(displayAvatar)
				})
				.catch(() => {})
		}
		return () => {
			window.removeEventListener(AVATAR_CHANGED_EVENT, onAvatarChange)
			window.removeEventListener(USERNAME_CHANGED_EVENT, onUsernameChange)
			window.removeEventListener('auth:accounts-changed', onAccountsChange)
			window.removeEventListener('auth:active-changed', onUsernameChange)
			window.removeEventListener('auth:token-changed', refetchMeLocal)
			window.removeEventListener('auth:token-changed', onTokenChanged)
		}
	}, [])

	function handleSwitchAccounts() {
		clearToken()
		navigate('/login')
	}

	function handleLogout() {
		clearToken()
		navigate('/login')
	}

	return (
		<div className="min-h-screen bg-base-200">
			<div className="drawer">
				<input id="app-drawer" type="checkbox" className="drawer-toggle" />
				<div className="drawer-content flex flex-col">
						<div className="navbar bg-base-100 border-b">
							<div className="flex-none">
							{/* <label htmlFor="app-drawer" className="btn btn-ghost btn-square">
								<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
							</label> */}
						</div>
							<div className="flex-1 px-4">
								<button
									className="btn btn-ghost normal-case text-lg mx-auto block"
									onClick={() => navigate(isLoggedIn ? '/planner' : '/login')}
								>
									AI Budget Planner
								</button>
							</div>
						<div className="flex-none gap-2 px-4 flex items-center">
							<label className="swap swap-rotate">
								<input type="checkbox" defaultChecked={isDark} onChange={toggleTheme} />
								<svg className="swap-off fill-current w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M5.64,17l-.71.71a1,1,0,0,0,1.41,1.41L7,18.36A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7,7,5.64A1,1,0,1,0,5.64,4.93L4.93,5.64A1,1,0,1,0,5.64,7ZM12,19a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM19,11H20a1,1,0,0,0,0-2H19a1,1,0,0,0,0,2Zm-1.64-6.36a1,1,0,1,0-1.41-1.41L15.64,5.64A1,1,0,0,0,17.05,7.05ZM18.36,17A1,1,0,0,0,17,18.36L18.36,17ZM12,6.5A5.5,5.5,0,1,0,17.5,12,5.51,5.51,0,0,0,12,6.5Z"/></svg>
								<svg className="swap-on fill-current w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,22,14.05,1,1,0,0,0,21.64,13Z"/></svg>
							</label>
								{isLoggedIn && (
								<div className="dropdown dropdown-end">
									<label tabIndex={0} className="btn btn-ghost btn-circle avatar p-0">
										<div className="w-9 h-9 rounded-full bg-base-300 flex items-center justify-center overflow-hidden shrink-0">
											{avatarUrl ? (
												<img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
											) : (
												<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 block"><path fill="currentColor" d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5Zm0 2c-4.337 0-8 2.163-8 4.833V22h16v-3.167C20 16.163 16.337 14 12 14Z"/></svg>
											)}
										</div>
									</label>
										<ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
											<li className="menu-title"><span>{username || 'User'}</span></li>
											<li><button onClick={() => navigate('/settings')}>Settings</button></li>
											<li><button onClick={() => setShowSwitch(true)}>Switch accounts</button></li>
											<li><button className="text-error" onClick={handleLogout}>Logout</button></li>
										</ul>
								</div>
							)}
						</div>
					</div>
						<div className="p-6">
								<Routes>
									<Route path="/" element={<Navigate to={isLoggedIn ? '/planner' : '/login'} replace />} />
									<Route path="/login" element={<RequireLoggedOut><LoginPage /></RequireLoggedOut>} />
									<Route path="/signup" element={<RequireLoggedOut><SignupPage /></RequireLoggedOut>} />
                                    {/** Verification temporarily disabled
                                    <Route path="/verify" element={<RequireLoggedOut><VerifyPage /></RequireLoggedOut>} />
                                    */}
									<Route path="/forgot" element={<RequireLoggedOut><ForgotPasswordPage /></RequireLoggedOut>} />
									<Route path="/planner" element={<RequireAuth><PlannerPage /></RequireAuth>} />
									<Route path="/add-account" element={<LoginPage />} />
									<Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
								</Routes>
					</div>
				</div>
				<div className="drawer-side">
					<label htmlFor="app-drawer" aria-label="close sidebar" className="drawer-overlay"></label>
					<aside className="w-64 min-h-full bg-base-100 border-r">
						<div className="p-4 text-xl font-semibold">💰 Budget Manager</div>
						{/* <ul className="menu p-2">
							<li><a href="/planner">Planner</a></li>
						</ul> */}
					</aside>
				</div>
				{showSwitch && (
					<div className="fixed inset-0 z-50 bg-base-300/50 flex items-center justify-center p-4" onClick={() => setShowSwitch(false)}>
						<div className="card bg-base-100 shadow max-w-sm w-full" onClick={e => e.stopPropagation()}>
							<div className="card-body">
								<h3 className="card-title">Switch accounts</h3>
								<ul className="menu">
									{accounts.length === 0 && <li className="opacity-70 text-sm">No saved accounts</li>}
									{accounts.filter(acc => acc.username !== (username || '')).map(acc => (
										<li key={acc.username} className="flex items-center justify-between">
											<button className="flex items-center gap-4 flex-1 text-left" onClick={() => { setActiveAccount(acc.username); window.dispatchEvent(new Event('auth:token-changed')); setShowSwitch(false); navigate('/planner') }}>
												<div className="w-12 h-12 rounded-full overflow-hidden bg-base-200 flex items-center justify-center">
													{acc.avatar ? <img src={acc.avatar} className="w-full h-full object-cover" /> : <div className="avatar placeholder"><div className="bg-base-300 text-base-content rounded-full w-12"><span className="text-sm">{acc.username[0]?.toUpperCase() || '?'}</span></div></div>}
												</div>
												<span>{acc.username}</span>
											</button>
											<button className="btn btn-ghost btn-xs text-error" onClick={() => removeAccount(acc.username)}>Remove</button>
										</li>
									))}
								</ul>
								<div className="flex justify-between pt-2">
									<button className="btn" onClick={() => setShowSwitch(false)}>Close</button>
									<button className="btn btn-primary" onClick={() => { setShowSwitch(false); navigate('/add-account') }}>Add account</button>
								</div>
							</div>
						</div>
						<Footer />
					</div>
				)}
			</div>
		</div>
	)
}

