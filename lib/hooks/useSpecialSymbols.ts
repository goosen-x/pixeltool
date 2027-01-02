import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import {
	symbolCategories,
	type SymbolCategories
} from '@/lib/data/special-symbols-data'
import {
	readStorage,
	removeStorage,
	writeStorage
} from '@/lib/utils/safe-storage'

interface UseSpecialSymbolsProps {
	maxRecentSymbols?: number
}

export function useSpecialSymbols({
	maxRecentSymbols = 30
}: UseSpecialSymbolsProps = {}) {
	const [mounted, setMounted] = useState(false)
	const [recentSymbols, setRecentSymbols] = useState<string[]>([])
	const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null)

	// Load recent symbols from localStorage
	useEffect(() => {
		const saved = readStorage('local', 'recentSpecialSymbols')
		if (saved) {
			setRecentSymbols(JSON.parse(saved))
		}
		setMounted(true)
	}, [])

	// Save recent symbols to localStorage
	const saveRecentSymbols = useCallback((symbols: string[]) => {
		writeStorage('local', 'recentSpecialSymbols', JSON.stringify(symbols))
		setRecentSymbols(symbols)
	}, [])

	// Copy symbol to clipboard
	const copySymbol = useCallback(
		async (symbol: string) => {
			try {
				await navigator.clipboard.writeText(symbol)
				setCopiedSymbol(symbol)
				toast.success(`Скопировано: ${symbol}`)

				// Add to recent symbols
				const newRecent = [
					symbol,
					...recentSymbols.filter(s => s !== symbol)
				].slice(0, maxRecentSymbols)
				saveRecentSymbols(newRecent)

				// Reset copied state after 2 seconds
				setTimeout(() => setCopiedSymbol(null), 2000)

				return true
			} catch (error) {
				console.error('Failed to copy symbol:', error)
				toast.error('Не удалось скопировать символ')
				return false
			}
		},
		[recentSymbols, maxRecentSymbols, saveRecentSymbols]
	)

	// Filter symbols by search term and category
	const getFilteredSymbols = useCallback(
		(searchTerm: string, selectedCategory: string | 'all' | 'recent') => {
			const query = searchTerm.toLocaleLowerCase('ru-RU')
			const matches = (symbol: string) =>
				symbol.toLocaleLowerCase('ru-RU').includes(query)
			if (selectedCategory === 'recent') return recentSymbols.filter(matches)

			const categories =
				selectedCategory === 'all'
					? Object.values(symbolCategories)
					: [symbolCategories[selectedCategory]].filter(Boolean)

			return categories.flatMap(category =>
				category.name.toLocaleLowerCase('ru-RU').includes(query)
					? category.symbols
					: category.symbols.filter(matches)
			)
		},
		[recentSymbols]
	)

	// Clear recent symbols
	const clearRecentSymbols = useCallback(() => {
		removeStorage('local', 'recentSpecialSymbols')
		setRecentSymbols([])
	}, [])

	// Get category icons (simple mapping)
	const getCategoryIcon = useCallback((categoryId: string) => {
		const iconMap: Record<string, string> = {
			popular: '★',
			arrows: '→',
			math: '∞',
			currency: '$',
			greek: 'Ω',
			punctuation: '•',
			shapes: '■',
			stars: '✦',
			nature: '☀',
			objects: '✂',
			religious: '☪',
			games: '♛'
		}
		return iconMap[categoryId] || '◦'
	}, [])

	return {
		// State
		mounted,
		recentSymbols,
		copiedSymbol,

		// Actions
		copySymbol,
		getFilteredSymbols,
		clearRecentSymbols,
		getCategoryIcon,

		// Data
		symbolCategories: Object.entries(symbolCategories).map(
			([id, category]) => ({
				id,
				name: category.name,
				symbols: category.symbols
			})
		)
	}
}
