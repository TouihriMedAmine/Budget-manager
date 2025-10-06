import { useState } from 'react'
import { api } from '@/lib/api'
import { useNavigate } from 'react-router-dom'

export default function ForgotPasswordPage() {
	const [email, setEmail] = useState('')
	const [msg, setMsg] = useState<string | null>(null)
	const [err, setErr] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const navigate = useNavigate()

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setMsg(null)
		setErr(null)
		setLoading(true)
		try {
			await api.post('auth/forgot-password/', { email })
			setMsg('Password reset successful. Check server terminal for the new password.')
		} catch (e: any) {
			setErr(e?.response?.data?.detail || 'Request failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center bg-base-200">
			<div className="card w-full max-w-sm bg-base-100 shadow">
				<div className="card-body">
					<h2 className="card-title">Forgot password</h2>
						<form onSubmit={onSubmit} className="space-y-3">
						<input className="input input-bordered w-full" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
						{err && <div className="text-error text-sm">{err}</div>}
							{msg && <div className="text-success text-sm">{msg}</div>}
						<button className="btn btn-primary w-full" type="submit" disabled={loading}>{loading ? '...' : 'Send'}</button>
					</form>
					<button className="btn w-full" type="button" onClick={() => navigate('/login')}>Return</button>
				</div>
			</div>
		</div>
	)
}
