'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { useLanguage } from '@/contexts/language-context'
import { LanguageSwitcher } from '@/components/language-switcher'

export function Header() {
	const [isMenuOpen, setIsMenuOpen] = useState(false)
	const [isScrolled, setIsScrolled] = useState(false)
	const { t } = useLanguage()

	useEffect(() => {
		const handleScroll = () => {
			setIsScrolled(window.scrollY > 50)
		}

		window.addEventListener('scroll', handleScroll, { passive: true })
		return () => window.removeEventListener('scroll', handleScroll)
	}, [])

	return (
		<header
			className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-4xl transition-all duration-300 ${isScrolled ? 'bg-background/80 backdrop-blur-md rounded-full' : 'bg-transparent'}`}
			style={{
				boxShadow: isScrolled
					? 'rgba(14, 63, 126, 0.04) 0px 0px 0px 1px, rgba(42, 51, 69, 0.04) 0px 1px 1px -0.5px, rgba(42, 51, 70, 0.04) 0px 3px 3px -1.5px, rgba(42, 51, 70, 0.04) 0px 6px 6px -3px, rgba(14, 63, 126, 0.04) 0px 12px 12px -6px, rgba(14, 63, 126, 0.04) 0px 24px 24px -12px'
					: 'none',
			}}
		>
			<div className="flex items-center justify-between transition-all duration-300 px-2 pl-5 py-2">
				{/* Logo */}
				<Link
					href="/"
					className={`text-lg font-medium tracking-tight transition-colors duration-300 ${isScrolled ? 'text-foreground' : 'text-white'}`}
				>
					TRAWLER
				</Link>

				{/* Desktop Navigation */}
				<nav className="hidden items-center gap-10 md:flex">
					<Link
						href="#shivbhojan"
						className={`text-sm transition-colors ${isScrolled ? 'text-muted-foreground hover:text-foreground' : 'text-white/70 hover:text-white'}`}
					>
						{t('header.whatIsShivbhojan')}
					</Link>
					<Link
						href="#locations"
						className={`text-sm transition-colors ${isScrolled ? 'text-muted-foreground hover:text-foreground' : 'text-white/70 hover:text-white'}`}
					>
						{t('header.locations')}
					</Link>
					<Link
						href="/dashboard"
						className={`text-sm transition-colors ${isScrolled ? 'text-muted-foreground hover:text-foreground' : 'text-white/70 hover:text-white'}`}
					>
						{t('header.healthDashboard')}
					</Link>
					<Link
						href="/chat"
						className={`text-sm transition-colors ${isScrolled ? 'text-muted-foreground hover:text-foreground' : 'text-white/70 hover:text-white'}`}
					>
						{t('header.trawlerAI')}
					</Link>
				</nav>

				{/* CTA */}
				<div className="hidden items-center gap-6 md:flex">
					<LanguageSwitcher />
					<Link
						href="#locations"
						className={`px-4 py-2 text-sm font-medium transition-all rounded-full ${isScrolled ? 'bg-foreground text-background hover:opacity-80' : 'bg-white text-foreground hover:bg-white/90'}`}
					>
						{t('header.findRestaurant')}
					</Link>
				</div>

				{/* Mobile Menu Button */}
				<button
					type="button"
					onClick={() => setIsMenuOpen(!isMenuOpen)}
					className={`transition-colors md:hidden ${isScrolled ? 'text-foreground' : 'text-white'}`}
					aria-label="Toggle menu"
				>
					{isMenuOpen ? <X size={24} /> : <Menu size={24} />}
				</button>
			</div>

			{/* Mobile Menu */}
			{isMenuOpen && (
				<div className="border-t border-border bg-background px-6 py-8 md:hidden rounded-b-2xl">
					<nav className="flex flex-col gap-6">
						<Link
							href="#shivbhojan"
							className="text-lg text-foreground"
							onClick={() => setIsMenuOpen(false)}
						>
							{t('header.whatIsShivbhojan')}
						</Link>
						<Link
							href="#locations"
							className="text-lg text-foreground"
							onClick={() => setIsMenuOpen(false)}
						>
							{t('header.locations')}
						</Link>
						<Link
							href="/chat"
							className="text-lg text-foreground"
							onClick={() => setIsMenuOpen(false)}
						>
							{t('header.trawlerAI')}
						</Link>
						<Link
							href="/dashboard"
							className="text-lg text-foreground"
							onClick={() => setIsMenuOpen(false)}
						>
							{t('header.healthDashboard')}
						</Link>
						<Link
							href="#locations"
							className="mt-4 bg-foreground px-5 py-3 text-center text-sm font-medium text-background rounded-full"
							onClick={() => setIsMenuOpen(false)}
						>
							{t('header.findRestaurant')}
						</Link>
					</nav>
				</div>
			)}
		</header>
	)
}
