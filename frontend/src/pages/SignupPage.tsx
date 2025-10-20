import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '@/lib/api'
import { saveToken, upsertAccount, setActiveUsername } from '@/lib/auth'

export default function SignupPage() {
	const [username, setUsername] = useState('')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [confirm, setConfirm] = useState('')
	const [show, setShow] = useState(false)
	const [show2, setShow2] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const navigate = useNavigate()

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setError(null)
		if (password !== confirm) { setError('Passwords do not match'); return }
		setLoading(true)
		try {
			const r = await api.post('auth/signup/', { username, email, password })
			// If verification is required (email provided), navigate to verify page
			if (email) {
				navigate('/verify', { state: { email, username, password } })
				return
			}
			// If no email, backend returns a token for immediate login
			if (r.data?.token) {
				saveToken(r.data.token)
				const login_username = r.data.login_username || r.data.username || username
				upsertAccount({ username: login_username, token: r.data.token })
				setActiveUsername(login_username)
				navigate('/planner')
			} else {
				// Fallback
				navigate('/login')
			}
		} catch (err: any) {
			setError(err?.response?.data?.detail || 'Signup failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="min-h-screen bg-base-200">
			<div className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-2 items-center gap-8">
				<div className="hidden md:block">
					<h1 className="text-5xl font-bold mb-4">AI Budget Planner</h1>
					<p className="text-lg opacity-80">Create your account and start planning smarter. Simple, fast, and free.</p>
				</div>
				<div>
					<div className="card w-full max-w-sm bg-base-100 shadow-xl ml-auto">
						<div className="card-body">
							<h2 className="card-title">Create a new account</h2>
							<form onSubmit={onSubmit} className="space-y-3">
								<input className="input input-bordered w-full" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
								<input className="input input-bordered w-full" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
								<div className="relative">
									<input className="input input-bordered w-full pr-10" placeholder="Password" type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} />
									<button
										type="button"
										className="btn btn-ghost btn-xs absolute right-1 top-1/2 -translate-y-1/2"
										onMouseDown={() => setShow(true)}
										onMouseUp={() => setShow(false)}
										onMouseLeave={() => setShow(false)}
										onTouchStart={() => setShow(true)}
										onTouchEnd={() => setShow(false)}
										aria-label={show ? 'Hide password' : 'Show password'}
									>
										{show ? (
											<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 7a5 5 0 1 1 0 10a5 5 0 0 1 0-10m0-3c7 0 11 6 11 8s-4 8-11 8S1 14 1 12S5 4 12 4m0 2C6.477 6 3.255 9.771 2.318 12C3.255 14.229 6.477 18 12 18s8.745-3.771 9.682-6C20.745 9.771 17.523 6 12 6"/></svg>
										) : (
											<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 4c7 0 11 6 11 8c0 1.021-.64 2.49-1.785 3.93l1.427 1.427l-1.414 1.415l-18-18l1.414-1.415L6.686 4.1C8.1 3.713 9.722 4 12 4M3.414 4.828L5.3 6.713C2.955 8.29 1.6 10.38 1 12c.6 1.62 2.312 4.08 5.02 5.79C8.695 19.635 10.482 20 12 20c1.03 0 2.26-.202 3.518-.628l1.813 1.814l-1.414 1.414l-18-18z"/></svg>
										)}
									</button>
								</div>
								<div className="relative">
									<input className="input input-bordered w-full pr-10" placeholder="Confirm password" type={show2 ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)} />
									<button
										type="button"
										className="btn btn-ghost btn-xs absolute right-1 top-1/2 -translate-y-1/2"
										onMouseDown={() => setShow2(true)}
										onMouseUp={() => setShow2(false)}
										onMouseLeave={() => setShow2(false)}
										onTouchStart={() => setShow2(true)}
										onTouchEnd={() => setShow2(false)}
										aria-label={show2 ? 'Hide password' : 'Show password'}
									>
										{show2 ? (
											<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 7a5 5 0 1 1 0 10a5 5 0 0 1 0-10m0-3c7 0 11 6 11 8s-4 8-11 8S1 14 1 12S5 4 12 4m0 2C6.477 6 3.255 9.771 2.318 12C3.255 14.229 6.477 18 12 18s8.745-3.771 9.682-6C20.745 9.771 17.523 6 12 6"/></svg>
										) : (
											<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 4c7 0 11 6 11 8c0 1.021-.64 2.49-1.785 3.93l1.427 1.427l-1.414 1.415l-18-18l1.414-1.415L6.686 4.1C8.1 3.713 9.722 4 12 4M3.414 4.828L5.3 6.713C2.955 8.29 1.6 10.38 1 12c.6 1.62 2.312 4.08 5.02 5.79C8.695 19.635 10.482 20 12 20c1.03 0 2.26-.202 3.518-.628l1.813 1.814l-1.414 1.414l-18-18z"/></svg>
										)}
									</button>
								</div>
								{error && <div className="text-error text-sm">{error}</div>}
								<button className="btn btn-primary w-full" disabled={loading} type="submit">{loading ? '...' : 'Create account'}</button>
							</form>
							<div className="text-sm opacity-70">Have an account? <Link className="link" to="/login">Log in</Link></div>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
