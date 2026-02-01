'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

const word = 'TRAWLER'

const sideImages = [
	{
		src: '/images/shivbhojan.png',
		alt: 'Shiv Bhojan Scheme Image',
		position: 'left',
		span: 1,
	},
	{
		src: '/images/thali_sample.webp',
		alt: 'Sample Shiv Bhojan Thali',
		position: 'left',
		span: 1,
	},
	{
		src: '/images/shivbhojan-2.jpg',
		alt: 'People eating Shiv Bhojan thali',
		position: 'right',
		span: 1,
	},
	{
		src: '/images/food-sample.avif',
		alt: 'Just some food, random',
		position: 'right',
		span: 1,
	},
]

export function HeroSection() {
	const sectionRef = useRef<HTMLElement>(null)
	const [scrollProgress, setScrollProgress] = useState(0)

	useEffect(() => {
		const handleScroll = () => {
			if (!sectionRef.current) return

			const rect = sectionRef.current.getBoundingClientRect()
			const scrollableHeight = window.innerHeight * 2
			const scrolled = -rect.top
			const progress = Math.max(
				0,
				Math.min(1, scrolled / scrollableHeight),
			)

			setScrollProgress(progress)
		}

		window.addEventListener('scroll', handleScroll, { passive: true })
		handleScroll()

		return () => {
			window.removeEventListener('scroll', handleScroll)
		}
	}, [])

	const textOpacity = Math.max(0, 1 - scrollProgress / 0.2)

	const imageProgress = Math.max(0, Math.min(1, (scrollProgress - 0.2) / 0.8))

	// Smooth interpolations
	const centerWidth = 100 - imageProgress * 58 // 100% to 42%
	const centerHeight = 100 - imageProgress * 30 // 100% to 70%
	const sideWidth = imageProgress * 22 // 0% to 22%
	const sideOpacity = imageProgress
	const sideTranslateLeft = -100 + imageProgress * 100 // -100% to 0%
	const sideTranslateRight = 100 - imageProgress * 100 // 100% to 0%
	const borderRadius = imageProgress * 24 // 0px to 24px
	const gap = imageProgress * 16 // 0px to 16px

	// Vertical offset for side columns to move them up on mobile
	const sideTranslateY = -(imageProgress * 15) // Move up by 15% when fully expanded

	return (
		<section ref={sectionRef} className="relative bg-background">
			<div className="sticky top-0 h-screen overflow-hidden">
				<div className="flex h-full w-full items-center justify-center">
					<div
						className="relative flex h-full w-full items-stretch justify-center"
						style={{
							gap: `${gap}px`,
							padding: `${imageProgress * 16}px`,
							paddingBottom: `${60 + imageProgress * 40}px`,
						}}
					>
						<div
							className="flex flex-col will-change-transform"
							style={{
								width: `${sideWidth}%`,
								gap: `${gap}px`,
								transform: `translateX(${sideTranslateLeft}%) translateY(${sideTranslateY}%)`,
								opacity: sideOpacity,
							}}
						>
							{sideImages
								.filter((img) => img.position === 'left')
								.map((img, idx) => (
									<div
										key={idx}
										className="relative overflow-hidden will-change-transform"
										style={{
											flex: img.span,
											borderRadius: `${borderRadius}px`,
										}}
									>
										<Image
											src={img.src || '/placeholder.svg'}
											alt={img.alt}
											fill
											className="object-cover"
										/>
									</div>
								))}
						</div>

						<div
							className="relative overflow-hidden will-change-transform"
							style={{
								width: `${centerWidth}%`,
								height: `${centerHeight}%`,
								flex: '0 0 auto',
								borderRadius: `${borderRadius}px`,
							}}
						>
							<Image
								src="/images/hero.avif"
								alt="Mountain landscape with camping tent at sunset"
								fill
								className="object-cover brightness-50"
								priority
							/>

							<div
								className="absolute inset-0 flex items-end overflow-hidden"
								style={{ opacity: textOpacity }}
							>
								<h1 className="w-full text-[22vw] font-medium leading-[0.8] tracking-tighter text-white">
									{word.split('').map((letter, index) => (
										<span
											key={index}
											className="inline-block animate-[slideUp_0.8s_ease-out_forwards] opacity-0"
											style={{
												animationDelay: `${index * 0.08}s`,
												transition: 'all 1.5s',
												transitionTimingFunction:
													'cubic-bezier(0.86, 0, 0.07, 1)',
											}}
										>
											{letter}
										</span>
									))}
								</h1>
							</div>
						</div>

						<div
							className="flex flex-col will-change-transform"
							style={{
								width: `${sideWidth}%`,
								gap: `${gap}px`,
								transform: `translateX(${sideTranslateRight}%) translateY(${sideTranslateY}%)`,
								opacity: sideOpacity,
							}}
						>
							{sideImages
								.filter((img) => img.position === 'right')
								.map((img, idx) => (
									<div
										key={idx}
										className="relative overflow-hidden will-change-transform"
										style={{
											flex: img.span,
											borderRadius: `${borderRadius}px`,
										}}
									>
										<Image
											src={img.src || '/placeholder.svg'}
											alt={img.alt}
											fill
											className="object-cover"
										/>
									</div>
								))}
						</div>
					</div>
				</div>
			</div>

			<div className="h-[200vh]" />

			<div className="px-6 pt-32 pb-28 md:pt-48 md:px-12 md:pb-36 lg:px-20 lg:pt-56 lg:pb-44">
				<p className="mx-auto max-w-2xl text-center text-2xl leading-relaxed text-muted-foreground md:text-3xl lg:text-[2.5rem] lg:leading-snug">
					Affordable, nutritious meals
					<br />
					for everyone in Maharashtra.
				</p>
			</div>
		</section>
	)
}
