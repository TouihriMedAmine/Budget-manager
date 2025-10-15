export default function Footer() {
	return (
		<footer className="mt-16 border-t bg-base-100">
			<div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
				<section>
					<h3 className="font-semibold mb-3">About</h3>
					<p className="text-sm opacity-80">
						AI Budget Planner helps you plan spending, track transactions, and visualize budgets.
					</p>
				</section>
				<section>
					<h3 className="font-semibold mb-3">Contact</h3>
					<ul className="text-sm space-y-1">
						<li><a className="link" href="mailto:contact@laformatik.ai">contact@laformatik.ai</a></li>
						<li><a className="link" href="https://laformatik.ai" target="_blank" rel="noreferrer">laformatik.ai</a></li>
					</ul>
				</section>
				<section>
					<h3 className="font-semibold mb-3">Resources</h3>
					<ul className="text-sm space-y-1">
						<li><a className="link" href="/">Home</a></li>
						<li><a className="link" href="/planner">Planner</a></li>
						<li><a className="link" href="/settings">Settings</a></li>
					</ul>
				</section>
				<section>
					<h3 className="font-semibold mb-3">Legal</h3>
					<ul className="text-sm space-y-1">
						<li><a className="link" href="#">Privacy</a></li>
						<li><a className="link" href="#">Terms</a></li>
					</ul>
				</section>
			</div>
			<div className="border-t">
				<div className="max-w-6xl mx-auto px-4 py-6 text-sm flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
					<p>© {new Date().getFullYear()} Laformatik.ai. All rights reserved.</p>
					<p>Powered by <a className="link" href="https://laformatik.ai" target="_blank" rel="noreferrer">Laformatik.ai</a></p>
				</div>
			</div>
		</footer>
	)
}



