export function formatTND(value: number | string): string {
	const n = typeof value === 'string' ? parseFloat(value) : value
	const amount = Number.isFinite(n) ? n : 0
	return `TND ${amount.toFixed(3)}`
}
