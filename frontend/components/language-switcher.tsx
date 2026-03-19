'use client'

import { Globe } from 'lucide-react'
import { useLanguage } from '@/contexts/language-context'
import { useEffect, useState } from 'react'

export function LanguageSwitcher() {
	const { language, setLanguage } = useLanguage()
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])

	const languages = [
		{ code: 'en', label: 'English' },
		{ code: 'hi', label: 'हिन्दी' },
		{ code: 'mr', label: 'मराठी' },
	]

	if (!mounted) {
		return (
			<div className="flex items-center gap-2 w-32 h-10">
				<Globe className="h-4 w-4 text-muted-foreground" />
			</div>
		)
	}

	return (
		<div className="flex items-center gap-2">
			<Globe className="h-4 w-4 text-muted-foreground" />
			<select
				value={language}
				onChange={(e) => setLanguage(e.target.value as any)}
				className="bg-transparent text-black text-sm border-0 rounded px-2 py-1 cursor-pointer focus:outline-none focus:ring-0"
			>
				{languages.map((lang) => (
					<option
						key={lang.code}
						value={lang.code}
						className="bg-background text-foreground"
					>
						{lang.label}
					</option>
				))}
			</select>
		</div>
	)
}
