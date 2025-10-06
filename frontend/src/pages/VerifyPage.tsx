import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { api } from '@/lib/api'
import { saveToken } from '@/lib/auth'

export default function VerifyPage() {
	const location = useLocation() as any
	const navigate = useNavigate()
	const defaultEmail = location?.state?.email || ''
	const username = location?.state?.username || ''
	const password = location?.state?.password || ''
	const [email, setEmail] = useState(defaultEmail)
	const [code, setCode] = useState('')
	const [msg, setMsg] = useState<string | null>(null)
	const [err, setErr] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setErr(null)
		setLoading(true)
		try {
			await api.post('auth/verify-code/', { email, code })
			setMsg('Verified! Logging you in...')
			// login automatically then go to planner
			const r = await api.post('auth/login/', { username, password })
			saveToken(r.data.token)
			navigate('/planner')
		} catch (e: any) {
			setErr(e?.response?.data?.detail || 'Verification failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center bg-base-200">
			<div className="card w-full max-w-sm bg-base-100 shadow">
				<div className="card-body">
					<h2 className="card-title">Enter verification code</h2>
					<form onSubmit={onSubmit} className="space-y-3">
						<input className="input input-bordered w-full" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
						<input className="input input-bordered w-full" placeholder="6-digit code" value={code} onChange={e => setCode(e.target.value)} />
						{err && <div className="text-error text-sm">{err}</div>}
						{msg && <div className="text-success text-sm">{msg}</div>}
						<button className="btn btn-primary w-full" type="submit" disabled={loading}>{loading ? '...' : 'Verify'}</button>
					</form>
				</div>
			</div>
		</div>
	)
}
