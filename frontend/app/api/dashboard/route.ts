import { NextResponse } from 'next/server'
import { BACKEND_URL } from '@/config/config'

export async function GET() {
	try {
		const res = await fetch(`${BACKEND_URL}/api/health-dashboard`)
		if (!res.ok) {
			return NextResponse.json(
				{ error: 'Could not reach backend service.' },
				{ status: 502 },
			)
		}
		const data = await res.json()
		return NextResponse.json(data)
	} catch (err) {
		return NextResponse.json(
			{ error: 'Error processing request.' },
			{ status: 500 },
		)
	}
}
