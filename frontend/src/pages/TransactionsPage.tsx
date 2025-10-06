import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { PaginatedResponse, Transaction } from '@/types'
import { formatTND } from '@/lib/currency'

export function TransactionsPage() {
	const [data, setData] = useState<PaginatedResponse<Transaction> | null>(null)
	const [loading, setLoading] = useState<boolean>(true)
	const [page, setPage] = useState<number>(1)

	useEffect(() => {
		let isMounted = true
		setLoading(true)
		api.get<PaginatedResponse<Transaction>>(`transactions/?page=${page}`)
			.then(r => { if (isMounted) setData(r.data) })
			.finally(() => { if (isMounted) setLoading(false) })
		return () => { isMounted = false }
	}, [page])

	const rows = (data?.results ?? []).length === 0
		? (
			<tr><td colSpan={6} className="text-center">No data</td></tr>
		)
		: (
			(data!.results).map(t => (
				<tr key={t.id}>
					<td>{t.date}</td>
					<td>{formatTND(t.amount)}</td>
					<td>{t.account}</td>
					<td>{t.category ?? '—'}</td>
					<td>{t.merchant || '—'}</td>
					<td><button className="btn btn-ghost btn-xs">Edit</button></td>
				</tr>
			))
		)

	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h1 className="text-2xl font-semibold">Transactions</h1>
				<button className="btn btn-primary">Add</button>
			</div>
			<div className="card bg-base-100 shadow">
				<div className="card-body p-0 overflow-x-auto">
					{loading ? (
						<div className="p-6"><span className="loading loading-spinner"></span></div>
					) : (
						<table className="table">
							<thead>
								<tr>
									<th>Date</th>
									<th>Amount</th>
									<th>Account</th>
									<th>Category</th>
									<th>Merchant</th>
									<th></th>
								</tr>
							</thead>
							<tbody>
								{rows}
							</tbody>
						</table>
					)}
				</div>
			</div>
			<div className="flex justify-end gap-2">
				<button className="btn" disabled={!data?.previous} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</button>
				<button className="btn" disabled={!data?.next} onClick={() => setPage(p => p + 1)}>Next</button>
			</div>
		</div>
	)
}
