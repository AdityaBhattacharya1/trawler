'use client'

import { FadeImage } from '@/components/fade-image'
import { useLanguage } from '@/contexts/language-context'

const features = [
	{
		titleKey: 'shivbhojan.features.balancedNutrition',
		descriptionKey: 'shivbhojan.features.nutritionHealth',
		image: 'https://www.shutterstock.com/image-photo/healthy-food-pie-chart-isolated-600nw-1675475479.jpg',
	},
	{
		titleKey: 'shivbhojan.features.riceRoti',
		descriptionKey: 'shivbhojan.features.staples',
		image: 'https://img.freepik.com/premium-photo/indian-flatbread-chapati-roti-with-cooked-plain-rice-selective-focus_466689-6242.jpg',
	},
	{
		titleKey: 'shivbhojan.features.dalVegetables',
		descriptionKey: 'shivbhojan.features.protein',
		image: 'https://media.istockphoto.com/id/1130228942/photo/indian-dal-traditional-indian-soup-lentils-indian-dhal-spicy-curry-in-bowl-spices-herbs.jpg?s=612x612&w=0&k=20&c=ciPGZR4hkLeUL-nRxY4iAh539zYLgUkNz82GG_nJG5A=',
	},
	{
		titleKey: 'shivbhojan.features.homelyFood',
		descriptionKey: 'shivbhojan.features.hygiene',
		image: 'https://thumbs.dreamstime.com/b/south-indian-food-8175393.jpg',
	},
	{
		titleKey: 'shivbhojan.features.affordablePrice',
		descriptionKey: '',
		image: 'https://media.istockphoto.com/id/515050673/photo/india-ten-rupees-coin.jpg?s=612x612&w=0&k=20&c=rFpSbWT9KXWLlF9RWL7sSUn2boaBMi87M3_D9cdiM0s=',
	},
	{
		titleKey: 'shivbhojan.features.governmentBacked',
		descriptionKey: 'shivbhojan.features.trust',
		image: 'https://staticprintenglish.theprint.in/wp-content/uploads/2022/04/ShivBhojan-696x392.jpg',
	},
]

export function ShivbhojanSection() {
	const { t } = useLanguage()

	return (
		<section id="shivbhojan" className="bg-background">
			<div className="px-6 py-20 text-center md:px-12 md:py-28 lg:px-20 lg:py-32 lg:pb-20">
				<h2 className="text-3xl font-medium tracking-tight text-foreground md:text-4xl lg:text-5xl text-balance">
					{t('shivbhojan.title')}
				</h2>
				<p className="mx-auto mt-6 max-w-md text-sm text-muted-foreground">
					{t('shivbhojan.subtitle')}
				</p>
			</div>

			<div className="grid grid-cols-1 gap-4 px-6 pb-12 md:grid-cols-3 md:px-12 lg:px-20">
				{features.map((feature) => (
					<div key={feature.titleKey} className="group">
						<div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
							<FadeImage
								src={feature.image || '/placeholder.svg'}
								alt={t(feature.titleKey)}
								fill
								className="object-cover group-hover:scale-105"
							/>
						</div>

						<div className="py-6">
							{feature.descriptionKey && (
								<p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
									{t(feature.descriptionKey)}
								</p>
							)}
							<h3 className="text-foreground text-xl font-semibold">
								{t(feature.titleKey)}
							</h3>
						</div>
					</div>
				))}
			</div>

			<div className="px-6 pb-28 md:px-12 lg:px-20">
				<div className="mx-auto max-w-4xl rounded-3xl bg-muted/50 p-8 md:p-12 lg:p-16">
					<h3 className="text-2xl font-medium text-foreground md:text-3xl mb-6">
						{t('shivbhojan.nourishing')}
					</h3>
					<div className="space-y-4 text-muted-foreground leading-relaxed">
						<p>
							{t('shivbhojan.description1')}
						</p>
						<p>
							{t('shivbhojan.description2')}
						</p>
						<p>
							{t('shivbhojan.description3')}
						</p>
					</div>
				</div>
			</div>
		</section>
	)
}
