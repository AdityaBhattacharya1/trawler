'use client'

import { FadeImage } from '@/components/fade-image'

const features = [
	{
		title: 'Balanced Nutrition',
		description: 'Health',
		image: 'https://www.shutterstock.com/image-photo/healthy-food-pie-chart-isolated-600nw-1675475479.jpg',
	},
	{
		title: 'Rice & Roti',
		description: 'Staples',
		image: 'https://img.freepik.com/premium-photo/indian-flatbread-chapati-roti-with-cooked-plain-rice-selective-focus_466689-6242.jpg',
	},
	{
		title: 'Dal & Vegetables',
		description: 'Protein',
		image: 'https://media.istockphoto.com/id/1130228942/photo/indian-dal-traditional-indian-soup-lentils-indian-dhal-spicy-curry-in-bowl-spices-herbs.jpg?s=612x612&w=0&k=20&c=ciPGZR4hkLeUL-nRxY4iAh539zYLgUkNz82GG_nJG5A=',
	},
	{
		title: 'Homely Food',
		description: 'Hygiene',
		image: 'https://thumbs.dreamstime.com/b/south-indian-food-8175393.jpg',
	},
	{
		title: 'Affordable Price',
		description: '',
		image: 'https://media.istockphoto.com/id/515050673/photo/india-ten-rupees-coin.jpg?s=612x612&w=0&k=20&c=rFpSbWT9KXWLlF9RWL7sSUn2boaBMi87M3_D9cdiM0s=',
	},
	{
		title: 'Government Backed',
		description: 'Trust',
		image: 'https://staticprintenglish.theprint.in/wp-content/uploads/2022/04/ShivBhojan-696x392.jpg',
	},
]

export function ShivbhojanSection() {
	return (
		<section id="shivbhojan" className="bg-background">
			<div className="px-6 py-20 text-center md:px-12 md:py-28 lg:px-20 lg:py-32 lg:pb-20">
				<h2 className="text-3xl font-medium tracking-tight text-foreground md:text-4xl lg:text-5xl text-balance">
					What is Shivbhojan?
				</h2>
				<p className="mx-auto mt-6 max-w-md text-sm text-muted-foreground">
					Maharashtra Government Initiative
				</p>
			</div>

			<div className="grid grid-cols-1 gap-4 px-6 pb-12 md:grid-cols-3 md:px-12 lg:px-20">
				{features.map((feature) => (
					<div key={feature.title} className="group">
						<div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
							<FadeImage
								src={feature.image || '/placeholder.svg'}
								alt={feature.title}
								fill
								className="object-cover group-hover:scale-105"
							/>
						</div>

						<div className="py-6">
							<p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
								{feature.description}
							</p>
							<h3 className="text-foreground text-xl font-semibold">
								{feature.title}
							</h3>
						</div>
					</div>
				))}
			</div>

			<div className="px-6 pb-28 md:px-12 lg:px-20">
				<div className="mx-auto max-w-4xl rounded-3xl bg-muted/50 p-8 md:p-12 lg:p-16">
					<h3 className="text-2xl font-medium text-foreground md:text-3xl mb-6">
						Nourishing Maharashtra, One Meal at a Time
					</h3>
					<div className="space-y-4 text-muted-foreground leading-relaxed">
						<p>
							Shivbhojan Thali is a flagship initiative by the
							Government of Maharashtra to provide nutritious,
							hygienic, and affordable meals to every citizen.
							Launched with the vision of ensuring no one goes
							hungry, this scheme offers a complete thali meal for
							just Rs. 10.
						</p>
						<p>
							Each Shivbhojan Thali includes rice, roti, dal,
							vegetables, and pickle - a wholesome meal that meets
							daily nutritional requirements. With hundreds of
							Shivbhojan centers across the state, finding your
							nearest affordable meal is now easier than ever.
						</p>
						<p>
							The scheme primarily benefits daily wage workers,
							laborers, students, and economically weaker sections
							of society. Government-subsidized and
							quality-controlled, Shivbhojan represents
							Maharashtra&apos;s commitment to food security and
							social welfare.
						</p>
					</div>
				</div>
			</div>
		</section>
	)
}
