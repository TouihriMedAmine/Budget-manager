import { useEffect, useMemo, useState } from 'react'
import { api } from '@/lib/api'
import type { PaginatedResponse, PlannedItem, Category } from '@/types'
import { Pie } from 'react-chartjs-2'
import {
	Chart as ChartJS,
	ArcElement,
	Tooltip,
	Legend
} from 'chart.js'
import { formatTND } from '@/lib/currency'

ChartJS.register(ArcElement, Tooltip, Legend)

// Reusable color palettes
const categoryColors = ['#60a5fa','#34d399','#f472b6','#f59e0b','#a78bfa','#f87171','#10b981','#93c5fd']
const itemColors = ['#93c5fd','#86efac','#fda4af','#fbbf24','#c4b5fd','#fca5a5','#34d399','#60a5fa','#fde68a','#f5d0fe']

function toNumber(amount: string | number): number {
	const n = typeof amount === 'string' ? parseFloat(amount) : amount
	return Number.isFinite(n) ? n : 0
}

function computeMonthlyFromWeekly(weekly: number): number {
	return weekly * 4
}

export function PlannerPage() {
	const [items, setItems] = useState<PlannedItem[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [loading, setLoading] = useState<boolean>(true)
	const [newCategoryName, setNewCategoryName] = useState<string>('')
	const [newCategoryFreq, setNewCategoryFreq] = useState<'weekly' | 'monthly' | 'trimester' | 'semester'>('weekly')
	const [showWeekly, setShowWeekly] = useState<boolean>(() => { try { return localStorage.getItem('planner_show_weekly') !== '0' } catch { return true } })
	const [showMonthly, setShowMonthly] = useState<boolean>(() => { try { return localStorage.getItem('planner_show_monthly') !== '0' } catch { return true } })
	const [showYearly, setShowYearly] = useState<boolean>(() => { try { return localStorage.getItem('planner_show_yearly') !== '0' } catch { return true } })

	useEffect(() => {
		let isMounted = true
		setLoading(true)
		Promise.all([
			api.get<PaginatedResponse<PlannedItem>>('planned-items/'),
			api.get<PaginatedResponse<Category>>('categories/?page_size=1000'),
		])
			.then(([a, c]) => {
				if (!isMounted) return
				setItems(a.data.results)
				setCategories(c.data.results)
			})
			.finally(() => { if (isMounted) setLoading(false) })
		return () => { isMounted = false }
	}, [])

	const grouped = useMemo(() => {
		const g: Record<number, PlannedItem[]> = {}
		for (const it of items) {
			const key = it.category ?? -1
			g[key] ||= []
			g[key].push(it)
		}
		return g
	}, [items])

	const totals = useMemo(() => {
		let weekly = 0
		let monthly = 0
		let yearly = 0
		for (const it of items) {
			const amt = toNumber(it.amount ?? (toNumber(it.quantity || 1) * toNumber(it.unit_price || 0)))
			if (it.frequency === 'weekly') {
				weekly += amt
				const m = computeMonthlyFromWeekly(amt)
				monthly += m
				yearly += m * 12
			} else {
				monthly += amt
				yearly += amt * 12
			}
		}
		return { weekly, monthly, yearly }
	}, [items])

	const categoryNames = useMemo(() => {
		const map = new Map<number, string>()
		for (const c of categories) map.set(c.id, c.name)
		return map
	}, [categories])

	const weeklyPie = useMemo(() => {
		const totalsByCat = new Map<number, number>()
		for (const it of items) {
			const amt = toNumber(it.amount ?? (toNumber(it.quantity || 1) * toNumber(it.unit_price || 0)))
			if (it.frequency === 'weekly' && it.category != null) {
				totalsByCat.set(it.category, (totalsByCat.get(it.category) || 0) + amt)
			}
		}
		const labels: string[] = []
		const data: number[] = []
		totalsByCat.forEach((v, k) => { labels.push(categoryNames.get(k) || 'Uncategorized'); data.push(parseFloat(v.toFixed(3))) })
		return { labels, data }
	}, [items, categoryNames])

	const monthlyPie = useMemo(() => {
		const totalsByCat = new Map<number, number>()
		for (const it of items) {
			const base = toNumber(it.amount ?? (toNumber(it.quantity || 1) * toNumber(it.unit_price || 0)))
			const amt = it.frequency === 'weekly' ? computeMonthlyFromWeekly(base) : base
			if (it.category != null) {
				totalsByCat.set(it.category, (totalsByCat.get(it.category) || 0) + amt)
			}
		}
		const labels: string[] = []
		const data: number[] = []
		totalsByCat.forEach((v, k) => { labels.push(categoryNames.get(k) || 'Uncategorized'); data.push(parseFloat(v.toFixed(3))) })
		return { labels, data }
	}, [items, categoryNames])

	const yearlyPie = useMemo(() => {
		const totalsByCat = new Map<number, number>()
		for (const it of items) {
			const base = toNumber(it.amount ?? (toNumber(it.quantity || 1) * toNumber(it.unit_price || 0)))
			const monthly = it.frequency === 'weekly' ? computeMonthlyFromWeekly(base) : base
			const amt = monthly * 12
			if (it.category != null) {
				totalsByCat.set(it.category, (totalsByCat.get(it.category) || 0) + amt)
			}
		}
		const labels: string[] = []
		const data: number[] = []
		totalsByCat.forEach((v, k) => { labels.push(categoryNames.get(k) || 'Uncategorized'); data.push(parseFloat(v.toFixed(3))) })
		return { labels, data }
	}, [items, categoryNames])

	const weeklyItemsPie = useMemo(() => {
		const labels: string[] = []
		const data: number[] = []
		for (const it of items) {
			if (it.frequency !== 'weekly') continue
			const amt = toNumber(it.amount ?? (toNumber(it.quantity || 1) * toNumber(it.unit_price || 0)))
			labels.push(it.name)
			data.push(parseFloat(amt.toFixed(3)))
		}
		return { labels, data }
	}, [items])

	const monthlyItemsPie = useMemo(() => {
		const labels: string[] = []
		const data: number[] = []
		for (const it of items) {
			const base = toNumber(it.amount ?? (toNumber(it.quantity || 1) * toNumber(it.unit_price || 0)))
			const amt = it.frequency === 'weekly' ? computeMonthlyFromWeekly(base) : base
			labels.push(it.name)
			data.push(parseFloat(amt.toFixed(3)))
		}
		return { labels, data }
	}, [items])

	const yearlyItemsPie = useMemo(() => {
		const labels: string[] = []
		const data: number[] = []
		for (const it of items) {
			const base = toNumber(it.amount ?? (toNumber(it.quantity || 1) * toNumber(it.unit_price || 0)))
			const monthly = it.frequency === 'weekly' ? computeMonthlyFromWeekly(base) : base
			const amt = monthly * 12
			labels.push(it.name)
			data.push(parseFloat(amt.toFixed(3)))
		}
		return { labels, data }
	}, [items])

	const catTotals = useMemo(() => {
		const out = new Map<number, { weekly: number; monthly: number }>()
		for (const it of items) {
			const base = toNumber(it.amount ?? (toNumber(it.quantity || 1) * toNumber(it.unit_price || 0)))
			const catId = it.category
			if (catId == null) continue
			const entry = out.get(catId) || { weekly: 0, monthly: 0 }
			if (it.frequency === 'weekly') {
				entry.weekly += base
				entry.monthly += computeMonthlyFromWeekly(base)
			} else {
				entry.monthly += base
			}
			out.set(catId, entry)
		}
		return out
	}, [items])

	async function addCategory() {
		if (!newCategoryName.trim()) return
		const r = await api.post<Category>('categories/', { name: newCategoryName.trim(), parent: null, frequency: newCategoryFreq })
		setCategories(prev => [r.data, ...prev])
		setNewCategoryName('')
		setNewCategoryFreq('weekly')
	}

	async function deleteCategory(id: number) {
		await api.delete(`categories/${id}/`)
		setCategories(prev => prev.filter(c => c.id !== id))
		setItems(prev => prev.filter(i => i.category !== id))
	}

	async function renameCategory(id: number, name: string) {
		const r = await api.patch<Category>(`categories/${id}/`, { name })
		setCategories(prev => prev.map(c => c.id === id ? r.data : c))
	}

	async function updateCategoryFrequency(id: number, frequency: 'weekly' | 'monthly' | 'trimester' | 'semester') {
		const r = await api.patch<Category>(`categories/${id}/`, { frequency })
		setCategories(prev => prev.map(c => c.id === id ? r.data : c))
	}

	async function addItemInline(categoryId: number, name: string, quantity: string, unitPrice: string) {
		if (!name) return
		const cat = categories.find(c => c.id === categoryId)
		const freq = (cat?.frequency || 'weekly') as PlannedItem['frequency']
		const qn = Number.isFinite(parseFloat(quantity)) ? parseFloat(quantity) : 1
		const un = Number.isFinite(parseFloat(unitPrice)) ? parseFloat(unitPrice) : 0
		const an = qn * un
		const payload = {
			name,
			quantity: qn.toFixed(3),
			unit_price: un.toFixed(3),
			amount: an.toFixed(3),
			frequency: freq,
			category: categoryId,
		}
		const r = await api.post<PlannedItem>('planned-items/', payload)
		setItems(prev => [r.data, ...prev])
	}

	async function updateItemField(it: PlannedItem, field: 'name' | 'quantity' | 'unit_price', value: string) {
		try {
			if (field === 'name') {
				if (value && value !== it.name) {
					const r = await api.patch<PlannedItem>(`planned-items/${it.id}/`, { name: value })
					setItems(prev => prev.map(x => x.id === it.id ? r.data : x))
				}
				return
			}
			const qn = field === 'quantity' ? (Number.isFinite(parseFloat(value)) ? parseFloat(value) : toNumber(it.quantity || 1)) : toNumber(it.quantity || 1)
			const un = field === 'unit_price' ? (Number.isFinite(parseFloat(value)) ? parseFloat(value) : toNumber(it.unit_price || 0)) : toNumber(it.unit_price || 0)
			const payload = {
				quantity: qn.toFixed(3),
				unit_price: un.toFixed(3),
				amount: (qn * un).toFixed(3),
			}
			const r = await api.patch<PlannedItem>(`planned-items/${it.id}/`, payload)
			setItems(prev => prev.map(x => x.id === it.id ? r.data : x))
		} catch (e) {
			// no-op, keep previous values on error
		}
	}

	async function deleteItem(id: number) {
		await api.delete(`planned-items/${id}/`)
		setItems(prev => prev.filter(x => x.id !== id))
	}

	async function reorderItems(categoryId: number, fromIdx: number, toIdx: number) {
		const list = (grouped[categoryId] || []).slice()
		if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return
		const [moved] = list.splice(fromIdx, 1)
		list.splice(toIdx, 0, moved)
		// Reassign orders locally and persist sequentially
		const updates = list.map((it, idx) => ({ id: it.id, order: idx + 1 }))
		// Update UI optimistically
		setItems(prev => {
			const others = prev.filter(p => p.category !== categoryId)
			const reordered = list.map((it, idx) => ({ ...it, order: idx + 1 }))
			return [...others, ...reordered]
		})
		for (const u of updates) {
			await api.patch(`planned-items/${u.id}/`, { order: u.order })
		}
	}

	async function reorderCategories(fromIdx: number, toIdx: number) {
		if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return
		const list = categories.slice()
		const [moved] = list.splice(fromIdx, 1)
		list.splice(toIdx, 0, moved)
		// Update UI optimistically with new orders
		const updates = list.map((c, idx) => ({ id: c.id, order: idx + 1 }))
		setCategories(list.map((c, idx) => ({ ...c, order: idx + 1 })))
		for (const u of updates) {
			await api.patch(`categories/${u.id}/`, { order: u.order })
		}
	}

	return (
		<div className="space-y-6">
			<div className="md:flex md:items-start md:gap-4">
				<div className="flex-1">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:items-start">
						<div className="space-y-4">
							<div className="card bg-base-100 shadow">
								<div className="card-body relative">
									<h2 className="card-title">Weekly total</h2>
									<button className="btn btn-ghost btn-xs absolute right-2 top-2" onClick={() => { const v = !showWeekly; setShowWeekly(v); try { localStorage.setItem('planner_show_weekly', v ? '1' : '0') } catch {} }} aria-label="Toggle weekly section">
										{showWeekly ? (
											<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M19 13H5v-2h14v2Z"/></svg>
										) : (
											<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z"/></svg>
										)}
									</button>
									<p className="text-3xl font-bold">{formatTND(totals.weekly)}</p>
									<div className={`transition-all duration-500 ease-in-out overflow-hidden ${showWeekly ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
										{(weeklyPie.data.length > 0 || weeklyItemsPie.data.length > 0) && (
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
												<div>
													<div className="text-sm opacity-70 mb-1">By category</div>
													<div className="h-40">
														<Pie data={{
															labels: weeklyPie.labels,
															datasets: [{
																label: 'Weekly by category',
																data: weeklyPie.data,
																backgroundColor: categoryColors,
																borderWidth: 0,
															}] }} options={{ plugins: { legend: { display: false }}, maintainAspectRatio: false }} />
													</div>
													<div className="mt-2 max-h-24 overflow-y-auto text-sm">
														{weeklyPie.labels.map((label, idx) => (
															<div key={idx} className="flex items-center gap-2 py-0.5">
																<span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: categoryColors[idx % categoryColors.length] }} />
																<span className="truncate">{label}</span>
																<span className="whitespace-nowrap font-medium">{formatTND(weeklyPie.data[idx])}</span>
															</div>
														))}
													</div>
												</div>
												<div>
													<div className="text-sm opacity-70 mb-1">By item</div>
													<div className="h-40">
														<Pie data={{
															labels: weeklyItemsPie.labels,
															datasets: [{
																label: 'Weekly by item',
																data: weeklyItemsPie.data,
																backgroundColor: itemColors,
																borderWidth: 0,
															}] }} options={{ plugins: { legend: { display: false }}, maintainAspectRatio: false }} />
													</div>
													<div className="mt-2 max-h-24 overflow-y-auto text-sm">
														{weeklyItemsPie.labels.map((label, idx) => (
															<div key={idx} className="flex items-center gap-2 py-0.5">
																<span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: itemColors[idx % itemColors.length] }} />
																<span className="truncate">{label}</span>
																<span className="whitespace-nowrap font-medium">{formatTND(weeklyItemsPie.data[idx])}</span>
															</div>
														))}
													</div>
												</div>
											</div>
										)}
									</div>
								</div>
							</div>

							<div className="card bg-base-100 shadow">
								<div className="card-body relative">
									<h2 className="card-title">Yearly total</h2>
									<button className="btn btn-ghost btn-xs absolute right-2 top-2" onClick={() => { const v = !showYearly; setShowYearly(v); try { localStorage.setItem('planner_show_yearly', v ? '1' : '0') } catch {} }} aria-label="Toggle yearly section">
										{showYearly ? (
											<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M19 13H5v-2h14v2Z"/></svg>
										) : (
											<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z"/></svg>
										)}
									</button>
									<p className="text-3xl font-bold">{formatTND(totals.yearly)}</p>
									<div className={`transition-all duration-500 ease-in-out overflow-hidden ${showYearly ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
										{(yearlyPie.data.length > 0 || yearlyItemsPie.data.length > 0) && (
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
												<div>
													<div className="text-sm opacity-70 mb-1">By category</div>
													<div className="h-40">
														<Pie data={{
															labels: yearlyPie.labels,
															datasets: [{
																label: 'Yearly by category',
																data: yearlyPie.data,
																backgroundColor: categoryColors,
																borderWidth: 0,
															}] }} options={{ plugins: { legend: { display: false }}, maintainAspectRatio: false }} />
													</div>
													<div className="mt-2 max-h-24 overflow-y-auto text-sm">
														{yearlyPie.labels.map((label, idx) => (
															<div key={idx} className="flex items-center gap-2 py-0.5">
																<span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: categoryColors[idx % categoryColors.length] }} />
																<span className="truncate">{label}</span>
																<span className="whitespace-nowrap font-medium">{formatTND(yearlyPie.data[idx])}</span>
															</div>
														))}
													</div>
												</div>
												<div>
													<div className="text-sm opacity-70 mb-1">By item</div>
													<div className="h-40">
														<Pie data={{
															labels: yearlyItemsPie.labels,
															datasets: [{
																label: 'Yearly by item',
																data: yearlyItemsPie.data,
																backgroundColor: itemColors,
																borderWidth: 0,
															}] }} options={{ plugins: { legend: { display: false }}, maintainAspectRatio: false }} />
													</div>
													<div className="mt-2 max-h-24 overflow-y-auto text-sm">
														{yearlyItemsPie.labels.map((label, idx) => (
															<div key={idx} className="flex items-center gap-2 py-0.5">
																<span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: itemColors[idx % itemColors.length] }} />
																<span className="truncate">{label}</span>
																<span className="whitespace-nowrap font-medium">{formatTND(yearlyItemsPie.data[idx])}</span>
															</div>
														))}
													</div>
												</div>
											</div>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="card bg-base-100 shadow self-start">
							<div className="card-body relative">
								<h2 className="card-title">Monthly total</h2>
								<button className="btn btn-ghost btn-xs absolute right-2 top-2" onClick={() => { const v = !showMonthly; setShowMonthly(v); try { localStorage.setItem('planner_show_monthly', v ? '1' : '0') } catch {} }} aria-label="Toggle monthly section">
									{showMonthly ? (
										<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M19 13H5v-2h14v2Z"/></svg>
									) : (
										<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z"/></svg>
									)}
								</button>
								<p className="text-3xl font-bold">{formatTND(totals.monthly)}</p>
								<div className={`transition-all duration-500 ease-in-out overflow-hidden ${showMonthly ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
									{(monthlyPie.data.length > 0 || monthlyItemsPie.data.length > 0) && (
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
											<div>
												<div className="text-sm opacity-70 mb-1">By category</div>
												<div className="h-40">
													<Pie data={{
														labels: monthlyPie.labels,
														datasets: [{
															label: 'Monthly by category',
															data: monthlyPie.data,
															backgroundColor: categoryColors,
															borderWidth: 0,
														}] }} options={{ plugins: { legend: { display: false }}, maintainAspectRatio: false }} />
												</div>
												<div className="mt-2 max-h-24 overflow-y-auto text-sm">
													{monthlyPie.labels.map((label, idx) => (
														<div key={idx} className="flex items-center gap-2 py-0.5">
															<span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: categoryColors[idx % categoryColors.length] }} />
															<span className="truncate">{label}</span>
															<span className="whitespace-nowrap font-medium">{formatTND(monthlyPie.data[idx])}</span>
														</div>
													))}
												</div>
											</div>
											<div>
												<div className="text-sm opacity-70 mb-1">By item</div>
												<div className="h-40">
													<Pie data={{
														labels: monthlyItemsPie.labels,
														datasets: [{
															label: 'Monthly by item',
															data: monthlyItemsPie.data,
															backgroundColor: itemColors,
															borderWidth: 0,
														}] }} options={{ plugins: { legend: { display: false }}, maintainAspectRatio: false }} />
												</div>
												<div className="mt-2 max-h-24 overflow-y-auto text-sm">
													{monthlyItemsPie.labels.map((label, idx) => (
														<div key={idx} className="flex items-center gap-2 py-0.5">
															<span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: itemColors[idx % itemColors.length] }} />
															<span className="truncate">{label}</span>
															<span className="whitespace-nowrap font-medium">{formatTND(monthlyItemsPie.data[idx])}</span>
														</div>
													))}
												</div>
											</div>
										</div>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>
				<div className="card bg-base-100 shadow self-start md:w-80 shrink-0">
					<div className="card-body">
						<h2 className="card-title">Add Category</h2>
						<form className="form-control gap-3" onSubmit={(e) => { e.preventDefault(); addCategory(); }}>
							<div>
								<label className="label"><span className="label-text">Name</span></label>
								<input className="input input-bordered w-full" placeholder="Name" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} />
							</div>
							<div>
								<label className="label"><span className="label-text">Frequency</span></label>
								<div className="flex flex-col gap-2">
									<label className="label cursor-pointer justify-start gap-3">
										<input type="radio" name="new-cat-freq" className="radio" value="weekly" checked={newCategoryFreq === 'weekly'} onChange={() => setNewCategoryFreq('weekly')} />
										<span className="label-text">Weekly</span>
									</label>
									<label className="label cursor-pointer justify-start gap-3">
										<input type="radio" name="new-cat-freq" className="radio" value="monthly" checked={newCategoryFreq === 'monthly'} onChange={() => setNewCategoryFreq('monthly')} />
										<span className="label-text">Monthly</span>
									</label>
									<label className="label cursor-pointer justify-start gap-3">
										<input type="radio" name="new-cat-freq" className="radio" value="trimester" checked={newCategoryFreq === 'trimester'} onChange={() => setNewCategoryFreq('trimester')} />
										<span className="label-text">Trimester</span>
									</label>
									<label className="label cursor-pointer justify-start gap-3">
										<input type="radio" name="new-cat-freq" className="radio" value="semester" checked={newCategoryFreq === 'semester'} onChange={() => setNewCategoryFreq('semester')} />
										<span className="label-text">Semester</span>
									</label>
								</div>
							</div>
							<button className="btn btn-primary" type="submit">Add</button>
						</form>
					</div>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
				{categories.map((cat, catIdx) => (
					<div className="card bg-base-100 shadow" key={cat.id} draggable onDragStart={(e) => {
						e.dataTransfer.setData('text/plain', String(catIdx))
					}} onDragOver={(e) => e.preventDefault()} onDrop={(e) => {
						e.preventDefault()
						const fromIdx = parseInt(e.dataTransfer.getData('text/plain') || '-1', 10)
						reorderCategories(fromIdx, catIdx)
					}}>
						<div className="card-body">
							<div className="flex items-center justify-between gap-2">
								<input className="input input-ghost text-lg font-semibold flex-1 min-w-0 w-full" defaultValue={cat.name} onBlur={e => { const name = e.target.value.trim(); if (name && name !== cat.name) renameCategory(cat.id, name) }} />
								<select className="select select-bordered select-sm" defaultValue={cat.frequency || 'weekly'} onChange={e => updateCategoryFrequency(cat.id, e.target.value as 'weekly' | 'monthly' | 'trimester' | 'semester')}>
									<option value="weekly">Weekly</option>
									<option value="monthly">Monthly</option>
									<option value="trimester">Trimester</option>
									<option value="semester">Semester</option>
								</select>
								<button className="btn btn-ghost btn-sm" aria-label="Delete category" onClick={() => deleteCategory(cat.id)}>
									<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 glow-error"><path fill="currentColor" d="M9 3h6a1 1 0 0 1 1 1v1h3a1 1 0 1 1 0 2h-1v12a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V7H4a1 1 0 1 1 0-2h3V4a1 1 0 0 1 1-1Zm1 2v1h4V5h-4ZM7 7v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7H7Zm3 3a1 1 0 0 1 1 1v7a1 1 0 1 1-2 0v-7a1 1 0 0 1 1-1Zm4 0a1 1 0 0 1 1 1v7a1 1 0 1 1-2 0v-7a1 1 0 0 1 1-1Z"/></svg>
								</button>
							</div>
							{/* Fixed add row (not scrollable) */}
							<div className="mb-2">
								<div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-x-2 gap-y-1" data-addrow onKeyDown={(e) => {
									if (e.key === 'Enter') {
										const cont = (e.currentTarget as HTMLElement)
										const name = (cont.querySelector('[data-name]') as HTMLInputElement).value
										const qty = (cont.querySelector('[data-qty]') as HTMLInputElement).value
										const unit = (cont.querySelector('[data-unit]') as HTMLInputElement).value
										addItemInline(cat.id, name, qty, unit)
										;(cont.querySelector('[data-name]') as HTMLInputElement).value = ''
										;(cont.querySelector('[data-qty]') as HTMLInputElement).value = '1'
										;(cont.querySelector('[data-unit]') as HTMLInputElement).value = ''
										;(cont.querySelector('[data-total]') as HTMLSpanElement).textContent = 'TND 0.000'
									}
								}}>
									{/* Labels row */}
									<div className="text-xs opacity-70"></div>
									<div className="text-xs opacity-70">Quantity</div>
									<div className="text-xs opacity-70">Price</div>
									<div className="text-xs opacity-70">Total</div>
									<div></div>

									{/* Inputs row */}
									<input className="input input-bordered input-sm w-full" placeholder="Add item" data-name />
									<input className="input input-bordered input-xs w-16" placeholder="1" type="number" name="quantity" step="0.001" data-qty defaultValue="1" onInput={(e) => {
										const cont = e.currentTarget.closest('[data-addrow]') as HTMLElement | null
										if (!cont) return
										const qtyEl = cont.querySelector('[data-qty]') as HTMLInputElement | null
										const unitEl = cont.querySelector('[data-unit]') as HTMLInputElement | null
										const quantityNumber = qtyEl && qtyEl.value ? Number.parseFloat(qtyEl.value) : 0
										const unitPriceNumber = unitEl && unitEl.value ? Number.parseFloat(unitEl.value) : 0
										const totalText = `TND ${(quantityNumber * unitPriceNumber).toFixed(3)}`
										const totalEl = cont.querySelector('[data-total]') as HTMLSpanElement | null
										if (totalEl) totalEl.textContent = totalText
									}} />
									<input className="input input-bordered input-xs w-16" placeholder="0.000" type="number" name="unit_price" step="0.001" data-unit onInput={(e) => {
										const cont = e.currentTarget.closest('[data-addrow]') as HTMLElement | null
										if (!cont) return
										const qtyEl = cont.querySelector('[data-qty]') as HTMLInputElement | null
										const unitEl = cont.querySelector('[data-unit]') as HTMLInputElement | null
										const quantityNumber = qtyEl && qtyEl.value ? Number.parseFloat(qtyEl.value) : 0
										const unitPriceNumber = unitEl && unitEl.value ? Number.parseFloat(unitEl.value) : 0
										const totalText = `TND ${(quantityNumber * unitPriceNumber).toFixed(3)}`
										const totalEl = cont.querySelector('[data-total]') as HTMLSpanElement | null
										if (totalEl) totalEl.textContent = totalText
									}} />
									<span className="text-sm" data-total>TND 0.000</span>
									<div></div>
								</div>
							</div>

							<div className="overflow-x-auto max-h-72 overflow-y-auto">
								<table className="table table-auto w-full">
									<thead>
										<tr>
											<th className="whitespace-nowrap">Name</th>
											<th className="whitespace-nowrap">Qty</th>
											<th className="whitespace-nowrap">U.P</th>
											<th className="whitespace-nowrap">Total</th>
											<th></th>
										</tr>
									</thead>
									<tbody>
										{/* Removed inline add <tr>; only existing items scroll */}
										{(grouped[cat.id] || []).map((it, idx) => {
											const qty = toNumber(it.quantity || 1)
											const unit = toNumber(it.unit_price || 0)
											const total = toNumber(it.amount) || qty * unit
											return (
												<tr key={it.id} data-row draggable onDragStart={(e) => {
													e.dataTransfer.setData('text/plain', String(idx))
												}} onDragOver={(e) => e.preventDefault()} onDrop={(e) => {
													e.preventDefault()
													const fromIdx = parseInt(e.dataTransfer.getData('text/plain') || '-1', 10)
													reorderItems(cat.id, fromIdx, idx)
												}}>
													<td className="align-middle whitespace-nowrap w-[12ch]">
														<input className="input input-ghost input-sm w-[12ch] text-sm truncate" defaultValue={it.name} title={it.name} onBlur={(e) => updateItemField(it, 'name', e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }} />
													</td>
													<td className="whitespace-nowrap min-w-[4rem] w-[4.5rem]">
														<input className="input input-bordered input-xs no-spin w-14" type="number" step="0.001" defaultValue={qty} onInput={(e) => {
									const row = e.currentTarget.closest('tr') as HTMLTableRowElement | null
									if (!row) return
									const newQtyNumber = Number.parseFloat((e.currentTarget as HTMLInputElement).value || '0') || 0
									const unitEl = row.querySelector('[data-unitprice]') as HTMLInputElement | null
									const currentUnitNumber = unitEl && unitEl.value ? Number.parseFloat(unitEl.value) : 0
									const totalEl = row.querySelector('[data-total-item]') as HTMLSpanElement | null
									if (totalEl) totalEl.textContent = `TND ${(newQtyNumber * currentUnitNumber).toFixed(3)}`
														}} onBlur={(e) => updateItemField(it, 'quantity', (e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }} />
													</td>
													<td className="whitespace-nowrap min-w-[4rem] w-[4.5rem]">
														<input className="input input-bordered input-xs no-spin w-14" data-unitprice type="number" step="0.001" defaultValue={unit} onInput={(e) => {
									const row = e.currentTarget.closest('tr') as HTMLTableRowElement | null
									if (!row) return
									const newUnitNumber = Number.parseFloat((e.currentTarget as HTMLInputElement).value || '0') || 0
									const qtyEl = row.querySelector('input[type=number]') as HTMLInputElement | null
									const currentQtyNumber = qtyEl && qtyEl.value ? Number.parseFloat(qtyEl.value) : 0
									const totalEl = row.querySelector('[data-total-item]') as HTMLSpanElement | null
									if (totalEl) totalEl.textContent = `TND ${(currentQtyNumber * newUnitNumber).toFixed(3)}`
														}} onBlur={(e) => updateItemField(it, 'unit_price', (e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }} />
													</td>
													<td className="whitespace-nowrap min-w-[6rem]">
														<span data-total-item>{formatTND(total)}</span>
													</td>
													<td className="w-0">
														<button className="btn btn-ghost btn-xs" aria-label="Delete" onClick={() => deleteItem(it.id)}>
															<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 glow-error"><path fill="currentColor" d="M9 3h6a1 1 0 0 1 1 1v1h3a1 1 0 1 1 0 2h-1v12a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V7H4a1 1 0 1 1 0-2h3V4a1 1 0 0 1 1-1Zm1 2v1h4V5h-4ZM7 7v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7H7Zm3 3a1 1 0 0 1 1 1v7a1 1 0 1 1-2 0v-7a1 1 0 0 1 1-1Zm4 0a1 1 0 0 1 1 1v7a1 1 0 1 1-2 0v-7a1 1 0 0 1 1-1Z"/></svg>
														</button>
													</td>
												</tr>
											)
										})}
									</tbody>
								</table>
							</div>
							<div className="mt-2 border-t pt-2 flex items-center justify-between text-sm">
								<span className="opacity-60 text-xs">U.P = Unite Price</span>
								<div className="flex items-center gap-6">
									{cat.frequency === 'weekly' ? (
										<>
											<span className="opacity-70">Weekly total:</span>
											<strong>{formatTND(catTotals.get(cat.id)?.weekly || 0)}</strong>
										</>
									) : (
										<>
											<span className="opacity-70">Monthly total:</span>
											<strong>{formatTND(catTotals.get(cat.id)?.monthly || 0)}</strong>
										</>
									)}
								</div>
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	)
}