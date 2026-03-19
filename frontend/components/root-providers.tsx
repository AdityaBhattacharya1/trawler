'use client'

import dynamic from 'next/dynamic'
import { LanguageProvider } from '@/contexts/language-context'
import { Analytics } from '@vercel/analytics/next'

const LanguageSelectionModal = dynamic(
	() =>
		import('@/components/language-selection-modal').then((m) => ({
			default: m.LanguageSelectionModal,
		})),
	{ ssr: false },
)

export function RootProviders({ children }: { children: React.ReactNode }) {
	return (
		<LanguageProvider>
			<LanguageSelectionModal />
			{children}
			<Analytics />
		</LanguageProvider>
	)
}
