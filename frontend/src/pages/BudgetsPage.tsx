export function BudgetsPage() {
	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h1 className="text-2xl font-semibold">Budgets</h1>
				<button className="btn btn-primary">New</button>
			</div>
			<div className="card bg-base-100 shadow">
				<div className="card-body">
					<p>No budgets yet.</p>
				</div>
			</div>
		</div>
	)
}

