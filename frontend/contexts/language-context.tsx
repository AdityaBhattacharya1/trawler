'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

type Language = 'en' | 'hi' | 'mr'

interface Translations {
	[key: string]: any
}

interface LanguageContextType {
	language: Language
	setLanguage: (lang: Language) => void
	t: (path: string) => string
	isLoading: boolean
}

const LanguageContext = createContext<LanguageContextType | undefined>(
	undefined,
)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
	const [language, setLanguageState] = useState<Language>('en')
	const [translations, setTranslations] = useState<Translations>({})
	const [isLoading, setIsLoading] = useState(true)
	const [isInitialized, setIsInitialized] = useState(false)
	const [isMounted, setIsMounted] = useState(false)

	// Load translations for a language
	const loadTranslations = async (lang: Language) => {
		try {
			const response = await fetch(`/locales/${lang}.json`)
			const data = await response.json()
			setTranslations(data)
		} catch (error) {
			console.error(`Failed to load translations for ${lang}:`, error)
		}
	}

	// Initialize language from localStorage and load translations
	useEffect(() => {
		if (typeof window === 'undefined') return

		setIsMounted(true)
		const savedLanguage =
			(localStorage.getItem('language') as Language) || 'en'
		setLanguageState(savedLanguage)
		loadTranslations(savedLanguage).then(() => {
			setIsLoading(false)
			setIsInitialized(true)
		})
		// Update document lang attribute
		document.documentElement.lang =
			savedLanguage === 'hi' ? 'hi' : savedLanguage === 'mr' ? 'mr' : 'en'
	}, [])

	// Handle language changes
	const setLanguage = (lang: Language) => {
		setLanguageState(lang)
		if (typeof window !== 'undefined') {
			localStorage.setItem('language', lang)
			// Update document lang attribute
			document.documentElement.lang =
				lang === 'hi' ? 'hi' : lang === 'mr' ? 'mr' : 'en'
		}
		loadTranslations(lang)
	}

	// Translation function using dot notation
	const t = (path: string): string => {
		const keys = path.split('.')
		let value: any = translations

		for (const key of keys) {
			if (value && typeof value === 'object' && key in value) {
				value = value[key]
			} else {
				return path // Return the path itself if translation not found
			}
		}

		return typeof value === 'string' ? value : path
	}

	// Show loading state until mounted
	if (!isMounted) {
		return <>{children}</>
	}

	return (
		<LanguageContext.Provider
			value={{
				language,
				setLanguage,
				t,
				isLoading,
			}}
		>
			{children}
		</LanguageContext.Provider>
	)
}

export function useLanguage() {
	const context = useContext(LanguageContext)
	if (context === undefined) {
		// Return a default context for SSR to avoid breaking the build
		return {
			language: 'en' as Language,
			setLanguage: () => {},
			t: (path: string) => path,
			isLoading: true,
		}
	}
	return context
}
