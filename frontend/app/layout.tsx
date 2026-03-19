import React from 'react'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { RootProviders } from '@/components/root-providers'
import './globals.css'

export const revalidate = 0

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
	title: 'Trawler | Locate Safest Shivbhojan Thali Eateries Near You',
	description:
		'Affordable, nutritious meals for everyone in Maharashtra through the Shivbhojan Thali scheme.',
	icons: {
		icon: [
			{
				url: '/icon-light-32x32.png',
				media: '(prefers-color-scheme: light)',
			},
			{
				url: '/icon-dark-32x32.png',
				media: '(prefers-color-scheme: dark)',
			},
			{
				url: '/icon.svg',
				type: 'image/svg+xml',
			},
		],
		apple: '/apple-icon.png',
	},
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="en">
			<body className={`${inter.variable} font-sans antialiased`}>
				<RootProviders>{children}</RootProviders>
			</body>
		</html>
	)
}
