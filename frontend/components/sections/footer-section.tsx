'use client'

import Link from 'next/link'
import { useLanguage } from '@/contexts/language-context'

const footerLinksStructure = {
	explore: [
		{ labelKey: 'header.whatIsShivbhojan', href: '#shivbhojan' },
		{ labelKey: 'header.locations', href: '#locations' },
		{ labelKey: 'header.trawlerAI', href: '/chat' },
	],
	about: [
		{ labelKey: 'footer.aboutUs', href: '#' },
		{ labelKey: 'header.whatIsShivbhojan', href: '#' },
		{ labelKey: 'footer.contact', href: '#' },
	],
	help: [
		{ labelKey: 'footer.privacy', href: '#' },
		{ labelKey: 'footer.contact', href: '#' },
		{ labelKey: 'footer.terms', href: '#' },
	],
}

export function FooterSection() {
	const { t } = useLanguage()

	return (
		<footer className="bg-accent">
			<div className="border-t border-border px-6 py-16 md:px-12 md:py-20 lg:px-20">
				<div className="grid grid-cols-2 gap-12 md:grid-cols-4 lg:grid-cols-5">
					<div className="col-span-2 md:col-span-1 lg:col-span-2">
						<Link
							href="/"
							className="text-4xl font-medium text-white"
						>
							TRAWLER
						</Link>
					</div>

					<div>
						<h4 className="mb-4 text-sm font-medium text-white">
							{t('header.whatIsShivbhojan')}
						</h4>
						<ul className="space-y-3">
							{footerLinksStructure.explore.map((link) => (
								<li key={link.labelKey}>
									<Link
										href={link.href}
										className="text-sm text-muted-foreground transition-colors hover:text-foreground"
									>
										{t(link.labelKey)}
									</Link>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h4 className="mb-4 text-sm font-medium text-foreground">
							{t('footer.aboutUs')}
						</h4>
						<ul className="space-y-3">
							{footerLinksStructure.about.map((link) => (
								<li key={link.labelKey}>
									<Link
										href={link.href}
										className="text-sm text-muted-foreground transition-colors hover:text-foreground"
									>
										{t(link.labelKey)}
									</Link>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h4 className="mb-4 text-sm font-medium text-foreground">
							{t('footer.contact')}
						</h4>
						<ul className="space-y-3">
							{footerLinksStructure.help.map((link) => (
								<li key={link.labelKey}>
									<Link
										href={link.href}
										className="text-sm text-muted-foreground transition-colors hover:text-foreground"
									>
										{t(link.labelKey)}
									</Link>
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>

			<div className="border-t border-border px-6 py-6 md:px-12 lg:px-20">
				<div className="flex flex-col items-center justify-between gap-4 md:flex-row">
					<p className="text-xs text-muted-foreground">
						{t('footer.copyright')}
					</p>
				</div>
			</div>
		</footer>
	)
}
