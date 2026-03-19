'use client'

import { useState, useEffect, useRef } from 'react'
import { MapPin, Navigation, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import L from 'leaflet'
import { useLanguage } from '@/contexts/language-context'

// Sample Shivbhojan restaurant locations in Maharashtra
const restaurants = [
	{
		id: 1,
		name: 'Shivbhojan Center - Dadar',
		lat: 19.0178,
		lng: 72.8478,
		address: 'Dadar East, Mumbai',
	},
	{
		id: 2,
		name: 'Shivbhojan Center - Thane',
		lat: 19.2183,
		lng: 72.9781,
		address: 'Thane Station Road, Thane',
	},
	{
		id: 3,
		name: 'Shivbhojan Center - Pune',
		lat: 18.5204,
		lng: 73.8567,
		address: 'Shivaji Nagar, Pune',
	},
	{
		id: 4,
		name: 'Shivbhojan Center - Nashik',
		lat: 19.9975,
		lng: 73.7898,
		address: 'CBS, Nashik',
	},
	{
		id: 5,
		name: 'Shivbhojan Center - Nagpur',
		lat: 21.1458,
		lng: 79.0882,
		address: 'Sitabuldi, Nagpur',
	},
	{
		id: 6,
		name: 'Shivbhojan Center - Aurangabad',
		lat: 19.8762,
		lng: 75.3433,
		address: 'City Chowk, Aurangabad',
	},
	{
		id: 7,
		name: 'Shivbhojan Center - Kolhapur',
		lat: 16.705,
		lng: 74.2433,
		address: 'Mahadwar Road, Kolhapur',
	},
	{
		id: 8,
		name: 'Shivbhojan Center - Solapur',
		lat: 17.6599,
		lng: 75.9064,
		address: 'Main Road, Solapur',
	},
	{
		id: 9,
		name: 'Shivbhojan Center - Navi Mumbai',
		lat: 19.033,
		lng: 73.0297,
		address: 'Vashi, Navi Mumbai',
	},
	{
		id: 10,
		name: 'Shivbhojan Center - Kalyan',
		lat: 19.2403,
		lng: 73.1305,
		address: 'Kalyan West, Kalyan',
	},
]

export function MapSection() {
	const { t } = useLanguage()
	const mapRef = useRef<HTMLDivElement>(null)
	const mapInstanceRef = useRef<L.Map | null>(null)
	const markersRef = useRef<L.Marker[]>([])
	const [isLocating, setIsLocating] = useState(false)
	const [userLocation, setUserLocation] = useState<{
		lat: number
		lng: number
	} | null>(null)
	const [nearestRestaurant, setNearestRestaurant] = useState<
		(typeof restaurants)[0] | null
	>(null)
	const [mapLoaded, setMapLoaded] = useState(false)

	// Load Leaflet dynamically
	useEffect(() => {
		if (typeof window === 'undefined') return

		const loadLeaflet = async () => {
			// Add Leaflet CSS
			if (!document.getElementById('leaflet-css')) {
				const link = document.createElement('link')
				link.id = 'leaflet-css'
				link.rel = 'stylesheet'
				link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
				link.integrity =
					'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='
				link.crossOrigin = ''
				document.head.appendChild(link)
			}

			if (mapRef.current && !mapInstanceRef.current) {
				// Center on Maharashtra
				const map = L.map(mapRef.current).setView([19.7515, 75.7139], 7)

				L.tileLayer(
					'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
					{
						attribution:
							'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
					},
				).addTo(map)

				// Custom marker icon
				const restaurantIcon = L.divIcon({
					className: 'custom-marker',
					html: `<div style="background-color: #0A0A0A; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
          </div>`,
					iconSize: [32, 32],
					iconAnchor: [16, 32],
				})

				// Add markers for all restaurants
				restaurants.forEach((restaurant) => {
					const marker = L.marker([restaurant.lat, restaurant.lng], {
						icon: restaurantIcon,
					}).addTo(map).bindPopup(`
              <div style="font-family: system-ui, sans-serif; padding: 4px;">
                <strong style="font-size: 14px;">${restaurant.name}</strong>
                <p style="margin: 4px 0 0; color: #666; font-size: 12px;">${restaurant.address}</p>
                <p style="margin: 4px 0 0; color: #0A0A0A; font-weight: 600; font-size: 13px;">Rs. 10 per Thali</p>
              </div>
            `)
					markersRef.current.push(marker)
				})

				mapInstanceRef.current = map
				setMapLoaded(true)
			}
		}

		loadLeaflet()

		return () => {
			if (mapInstanceRef.current) {
				mapInstanceRef.current.remove()
				mapInstanceRef.current = null
			}
		}
	}, [])

	// Calculate distance between two points
	const calculateDistance = (
		lat1: number,
		lng1: number,
		lat2: number,
		lng2: number,
	) => {
		const R = 6371 // Radius of the earth in km
		const dLat = (lat2 - lat1) * (Math.PI / 180)
		const dLng = (lng2 - lng1) * (Math.PI / 180)
		const a =
			Math.sin(dLat / 2) * Math.sin(dLat / 2) +
			Math.cos(lat1 * (Math.PI / 180)) *
				Math.cos(lat2 * (Math.PI / 180)) *
				Math.sin(dLng / 2) *
				Math.sin(dLng / 2)
		const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
		return R * c // Distance in km
	}

	// Find nearest restaurant
	const findNearestRestaurant = (lat: number, lng: number) => {
		let nearest = restaurants[0]
		let minDistance = calculateDistance(lat, lng, nearest.lat, nearest.lng)

		restaurants.forEach((restaurant) => {
			const distance = calculateDistance(
				lat,
				lng,
				restaurant.lat,
				restaurant.lng,
			)
			if (distance < minDistance) {
				minDistance = distance
				nearest = restaurant
			}
		})

		return { restaurant: nearest, distance: minDistance }
	}

	// Handle locate me
	const handleLocateMe = async () => {
		if (!navigator.geolocation) {
			alert('Geolocation is not supported by your browser')
			return
		}

		setIsLocating(true)

		navigator.geolocation.getCurrentPosition(
			async (position) => {
				const { latitude, longitude } = position.coords
				setUserLocation({ lat: latitude, lng: longitude })

				const { restaurant } = findNearestRestaurant(
					latitude,
					longitude,
				)
				setNearestRestaurant(restaurant)

				if (mapInstanceRef.current) {
					// Add user location marker
					const userIcon = L.divIcon({
						className: 'user-marker',
						html: `<div style="background-color: #3B82F6; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(59,130,246,0.5);"></div>`,
						iconSize: [24, 24],
						iconAnchor: [12, 12],
					})

					L.marker([latitude, longitude], { icon: userIcon })
						.addTo(mapInstanceRef.current)
						.bindPopup('Your Location')
						.openPopup()

					// Fly to nearest restaurant
					mapInstanceRef.current.flyTo(
						[restaurant.lat, restaurant.lng],
						14,
						{
							duration: 1.5,
						},
					)

					// Open the nearest restaurant popup
					const nearestMarker = markersRef.current.find(
						(m) =>
							m.getLatLng().lat === restaurant.lat &&
							m.getLatLng().lng === restaurant.lng,
					)
					if (nearestMarker) {
						setTimeout(() => nearestMarker.openPopup(), 1600)
					}
				}

				setIsLocating(false)
			},
			(error) => {
				console.error('Error getting location:', error)
				alert(
					'Unable to retrieve your location. Please enable location services.',
				)
				setIsLocating(false)
			},
			{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
		)
	}

	return (
		<section id="locations" className="bg-background">
			{/* Section Title */}
			<div className="px-6 py-20 text-center md:px-12 md:py-28 lg:px-20 lg:py-32 lg:pb-12">
				<h2 className="text-3xl font-medium tracking-tight text-foreground md:text-4xl lg:text-5xl text-balance">
					{t('map.title')}
				</h2>
				<p className="mx-auto mt-6 max-w-md text-sm text-muted-foreground">
					{t('map.subtitle')}
				</p>
			</div>

			{/* Map Container */}
			<div className="px-6 pb-8 md:px-12 lg:px-20">
				<div className="relative overflow-hidden rounded-3xl border border-border">
					<div
						ref={mapRef}
						className="h-[500px] md:h-[600px] w-full bg-muted"
						style={{ zIndex: 1 }}
					/>

					{/* Locate Button */}
					<div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
						<Button
							onClick={handleLocateMe}
							disabled={isLocating || !mapLoaded}
							className="rounded-full px-6 py-6 text-base font-medium shadow-lg cursor-pointer"
						>
							{isLocating ? (
								<>
									<Loader2 className="mr-2 h-5 w-5 animate-spin" />
									Locating...
								</>
							) : (
								<>
									<Navigation className="mr-2 h-5 w-5" />
									Locate Nearest Restaurant
								</>
							)}
						</Button>
					</div>
				</div>
			</div>

			{/* Nearest Restaurant Info */}
			{nearestRestaurant && userLocation && (
				<div className="px-6 pb-20 md:px-12 lg:px-20">
					<div className="mx-auto max-w-2xl rounded-2xl border border-border bg-muted/50 p-6 md:p-8">
						<div className="flex items-start gap-4">
							<div className="rounded-full bg-foreground p-3">
								<MapPin className="h-5 w-5 text-background" />
							</div>
							<div>
								<p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
									Nearest Center
								</p>
								<h3 className="text-lg font-semibold text-foreground">
									{nearestRestaurant.name}
								</h3>
								<p className="text-sm text-muted-foreground mt-1">
									{nearestRestaurant.address}
								</p>
								<p className="text-sm font-medium text-foreground mt-2">
									{calculateDistance(
										userLocation.lat,
										userLocation.lng,
										nearestRestaurant.lat,
										nearestRestaurant.lng,
									).toFixed(1)}{' '}
									km away
								</p>
							</div>
						</div>
					</div>
				</div>
			)}
		</section>
	)
}
