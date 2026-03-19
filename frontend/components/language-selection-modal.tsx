'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/language-context'

type Language = 'en' | 'hi' | 'mr'

interface LanguageOption {
	code: Language
	label: string
	nativeLabel: string
}

const languages: LanguageOption[] = [
	{ code: 'en', label: 'English', nativeLabel: 'English' },
	{ code: 'hi', label: 'हिन्दी', nativeLabel: 'हिन्दी (Hindi)' },
	{ code: 'mr', label: 'मराठी', nativeLabel: 'मराठी (Marathi)' },
]

export function LanguageSelectionModal() {
	const { language, setLanguage, isLoading } = useLanguage()
	const [isOpen, setIsOpen] = useState(false)
	const [hasShown, setHasShown] = useState(false)

	const getTranslation = (key: string): string => {
		const translations: { [key: string]: { [key: string]: string } } = {
			en: {
				title: 'Select Your Language',
				subtitle: 'Choose your preferred language to continue',
			},
			hi: {
				title: 'अपनी भाषा चुनें',
				subtitle: 'जारी रखने के लिए अपनी पसंदीदा भाषा चुनें',
			},
			mr: {
				title: 'आपली भाषा निवडा',
				subtitle: 'सुरू ठेवण्यासाठी आपली पसंदीची भाषा निवडा',
			},
		}
		return translations[language]?.[key] || translations.en[key]
	}

	useEffect(() => {
		if (isLoading) return

		const hasSelectedLanguage = localStorage.getItem('hasSelectedLanguage')
		if (!hasSelectedLanguage && !hasShown) {
			setIsOpen(true)
			setHasShown(true)
		}
	}, [isLoading, hasShown])

	const handleLanguageSelect = (lang: Language) => {
		setLanguage(lang)
		localStorage.setItem('hasSelectedLanguage', 'true')
		setIsOpen(false)
	}

	if (!isOpen || isLoading) return null

	return (
		<>
			<div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300" />

			<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
				<div className="bg-background rounded-2xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in-95 duration-300">
					<div className="mb-8 text-center">
						<h1 className="text-3xl font-bold text-foreground mb-2">
							{getTranslation('title')}
						</h1>
						<p className="text-muted-foreground text-sm">
							{getTranslation('subtitle')}
						</p>
					</div>

					<div className="grid gap-3 mb-8">
						{languages.map((lang) => (
							<button
								key={lang.code}
								onClick={() => handleLanguageSelect(lang.code)}
								className={`w-full p-4 rounded-lg border-2 transition-all duration-200 font-medium cursor-pointer ${
									language === lang.code
										? 'border-blue-500 bg-blue-500/10 text-slate-900'
										: 'border-border hover:border-blue-300 hover:bg-slate-700 text-slate-900 hover:text-white'
								}`}
							>
								<span className="block">
									{lang.nativeLabel}
								</span>
							</button>
						))}
					</div>

					{/* Decorative text */}
					<div className="text-center">
						<p className="text-xs text-muted-foreground">
							You can change the language anytime from the
							settings
						</p>
					</div>
				</div>
			</div>
		</>
	)
}
