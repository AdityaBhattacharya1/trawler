'use client'

import Link from 'next/link'

const footerLinks = {
	explore: [
		{ label: 'What is Shivbhojan', href: '#shivbhojan' },
		{ label: 'Locations', href: '#locations' },
		{ label: 'TrawlerAI', href: '/chat' },
	],
	about: [
		{ label: 'About Us', href: '#' },
		{ label: 'Government Initiative', href: '#' },
		{ label: 'Contact', href: '#' },
	],
	help: [
		{ label: 'FAQ', href: '#' },
		{ label: 'Support', href: '#' },
		{ label: 'Feedback', href: '#' },
	],
}

export function FooterSection() {
	return (
		<footer className="bg-background">
			<div className="border-t border-border px-6 py-16 md:px-12 md:py-20 lg:px-20">
				<div className="grid grid-cols-2 gap-12 md:grid-cols-4 lg:grid-cols-5">
					<div className="col-span-2 md:col-span-1 lg:col-span-2">
						<Link
							href="/"
							className="text-lg font-medium text-foreground"
						>
							TRAWLER
						</Link>
						<p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
							Helping you find affordable Shivbhojan Thali meals
							across Maharashtra. Nutritious food for just Rs. 10.
						</p>
					</div>

					<div>
						<h4 className="mb-4 text-sm font-medium text-foreground">
							Explore
						</h4>
						<ul className="space-y-3">
							{footerLinks.explore.map((link) => (
								<li key={link.label}>
									<Link
										href={link.href}
										className="text-sm text-muted-foreground transition-colors hover:text-foreground"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h4 className="mb-4 text-sm font-medium text-foreground">
							About
						</h4>
						<ul className="space-y-3">
							{footerLinks.about.map((link) => (
								<li key={link.label}>
									<Link
										href={link.href}
										className="text-sm text-muted-foreground transition-colors hover:text-foreground"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h4 className="mb-4 text-sm font-medium text-foreground">
							Help
						</h4>
						<ul className="space-y-3">
							{footerLinks.help.map((link) => (
								<li key={link.label}>
									<Link
										href={link.href}
										className="text-sm text-muted-foreground transition-colors hover:text-foreground"
									>
										{link.label}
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
						2026 TRAWLER.
					</p>

					<div className="flex items-center gap-4">
						<Link
							href="#"
							className="text-xs text-muted-foreground transition-colors hover:text-foreground"
						>
							Twitter
						</Link>
						<Link
							href="#"
							className="text-xs text-muted-foreground transition-colors hover:text-foreground"
						>
							Facebook
						</Link>
					</div>
				</div>
			</div>
		</footer>
	)
}
