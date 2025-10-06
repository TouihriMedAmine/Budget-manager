export function ReportsPage() {
	return (
		<div className="space-y-4">
			<h1 className="text-2xl font-semibold">Reports</h1>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div className="card bg-base-100 shadow">
					<div className="card-body">
						<h2 className="card-title">Spending by Category</h2>
						<div className="h-64 flex items-center justify-center text-base-content/60">Chart placeholder</div>
					</div>
				</div>
				<div className="card bg-base-100 shadow">
					<div className="card-body">
						<h2 className="card-title">Monthly Trend</h2>
						<div className="h-64 flex items-center justify-center text-base-content/60">Chart placeholder</div>
					</div>
				</div>
			</div>
		</div>
	)
}

