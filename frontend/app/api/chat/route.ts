import { NextResponse } from 'next/server'
import { BACKEND_URL } from '@/config/config'

type Body = { text?: string; lat?: number; lon?: number; radius_km?: number; image?: string }

export async function POST(req: Request) {
	try {
		const body: Body = await req.json()
		const text = body.text || ''
		const lat = body.lat
		const lon = body.lon
		const radius_km = body.radius_km
		const image = body.image

		const res = await fetch(`${BACKEND_URL}/api/chat`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ text, lat, lon, radius_km, image }),
		})

		if (!res.ok) {
			return NextResponse.json(
				{ reply: 'Could not reach backend service.' },
				{ status: 502 },
			)
		}

		const data = await res.json()
		return NextResponse.json({ reply: data.reply })
	} catch (err) {
		return NextResponse.json(
			{ reply: 'Error processing request.' },
			{ status: 500 },
		)
	}
}
