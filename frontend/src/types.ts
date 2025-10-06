export type Account = {
	id: number
	name: string
	type: 'cash' | 'checking' | 'credit'
	is_active: boolean
	created_at: string
}

export type Category = {
	id: number
	name: string
	parent: number | null
	frequency?: 'weekly' | 'monthly' | 'trimester' | 'semester'
}

export type Transaction = {
	id: number
	date: string
	amount: string
	account: number
	category: number | null
	merchant: string
	notes: string
	created_at: string
}

export type Budget = {
	id: number
	month: string
	category: number
	limit_amount: string
}

export type PlannedItem = {
	id: number
	name: string
	quantity?: string
	unit_price?: string
	amount: string
	frequency: 'weekly' | 'monthly'
	category: number | null
	order?: number
	notes: string
	created_at: string
}

export type PaginatedResponse<T> = {
	count: number
	next: string | null
	previous: string | null
	results: T[]
}

