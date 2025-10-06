import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { PaginatedResponse, Transaction } from '@/types'
import { formatTND } from '@/lib/currency'

export function DashboardPage() {
	const [transactionCount, setTransactionCount] = useState<number>(0)
	const [loading, setLoading] = useState<boolean>(true)

	useEffect(() => {
		let isMounted = true
		setLoading(true)
		api.get<PaginatedResponse<Transaction>>('transactions/')
			.then(r => {
				if (!isMounted) return
				setTransactionCount(r.data.count)
			})
			.catch(() => {
				if (!isMounted) return
				setTransactionCount(0)
			})
			.finally(() => isMounted && setLoading(false))
		return () => { isMounted = false }
	}, [])

	return (
		<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
			<div className="card bg-base-100 shadow">
				<div className="card-body">
					<h2 className="card-title">This Month Spend</h2>
					<p className="text-3xl font-bold">{formatTND(0)}</p>
					<p className="text-base-content/60">Coming soon</p>
				</div>
			</div>
			<div className="card bg-base-100 shadow">
				<div className="card-body">
					<h2 className="card-title">Budget Used</h2>
					<progress className="progress progress-primary w-full" value={25} max={100}></progress>
					<p className="text-base-content/60">Sample data</p>
				</div>
			</div>
			<div className="card bg-base-100 shadow">
				<div className="card-body">
					<h2 className="card-title">Transactions</h2>
					{loading ? <span className="loading loading-spinner"></span> : <p>{transactionCount} total</p>}
				</div>
			</div>
		</div>
	)
}
