'use client'

import React, { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import {
	ArrowLeft,
	Activity,
	Info,
	ChevronUp,
	ChevronDown,
	ChevronsUpDown,
	Search,
	SlidersHorizontal,
} from 'lucide-react'

type DashboardData = {
	district: string
	population: number | null
	centre_count: number
	centres_per_lakh: number | null
	avg_safety_score: number | null
	sanitation_percent: number | null
	diarrhea_percent: number | null
	stunting_percent: number | null
	wasting_percent: number | null
	anaemia_women_percent: number | null
	anaemia_children_percent: number | null
	open_defecation_percent: number | null
	vulnerability_index: number | null
	coverage_gap_score: number | null
	priority_tier: string
}

const TIER_META: Record<
	string,
	{ color: string; bg: string; dot: string; label: string }
> = {
	Critical: {
		color: 'text-red-700',
		bg: 'bg-red-50 border-red-200',
		dot: 'bg-red-500',
		label: 'Critical',
	},
	High: {
		color: 'text-orange-700',
		bg: 'bg-orange-50 border-orange-200',
		dot: 'bg-orange-400',
		label: 'High',
	},
	Moderate: {
		color: 'text-amber-700',
		bg: 'bg-amber-50 border-amber-200',
		dot: 'bg-amber-400',
		label: 'Moderate',
	},
	Low: {
		color: 'text-emerald-700',
		bg: 'bg-emerald-50 border-emerald-200',
		dot: 'bg-emerald-500',
		label: 'Low',
	},
	Unknown: {
		color: 'text-zinc-500',
		bg: 'bg-zinc-50 border-zinc-200',
		dot: 'bg-zinc-400',
		label: 'Unknown',
	},
}

const COLUMN_INFO: Record<string, { short: string; explanation: string }> = {
	district: { short: 'District', explanation: 'Maharashtra district name.' },
	priority_tier: {
		short: 'Priority',
		explanation:
			'Overall urgency for expanding Shivbhojan centres — derived from vulnerability index and how underserved the district is relative to its population.',
	},
	coverage_gap_score: {
		short: 'Gap Score',
		explanation:
			'A 0–10 score combining how vulnerable the population is (60%) and how few centres exist per lakh people (40%). Higher = more urgent need for new centres.',
	},
	vulnerability_index: {
		short: 'Vulnerability',
		explanation:
			"A 0–10 score averaging five NFHS-5 health indicators: poor sanitation, diarrhoea rate, child stunting, women's anaemia, and open defecation. Higher = more at-risk population.",
	},
	centre_count: {
		short: 'Centres',
		explanation:
			'Number of Shivbhojan kendras currently operating in this district.',
	},
	centres_per_lakh: {
		short: 'Per Lakh',
		explanation:
			'Centres per 1,00,000 people. ⚠ Currently showing N/A — the Census 2011 shapefile population column could not be matched reliably. Fix the population column in the backend to enable this metric.',
	},
	avg_safety_score: {
		short: 'Safety Score',
		explanation:
			'Average food safety score (0–10) for eateries in this district, based on Swachh Survekshan rankings, sanitation access, and diarrhoea prevalence.',
	},
	sanitation_percent: {
		short: 'Sanitation',
		explanation:
			'Percentage of households with access to an improved sanitation facility (NFHS-5). Higher is better.',
	},
	diarrhea_percent: {
		short: 'Diarrhoea',
		explanation:
			'Prevalence of diarrhoea in children under 5 in the 2 weeks before the survey (NFHS-5). Lower is better.',
	},
	stunting_percent: {
		short: 'Stunting',
		explanation:
			'Children under 5 who are stunted (low height-for-age), indicating chronic malnutrition (NFHS-5). Lower is better.',
	},
	anaemia_women_percent: {
		short: 'Anaemia (W)',
		explanation:
			'Women aged 15–49 who are anaemic (NFHS-5). Anaemia is linked to poor nutrition and food insecurity. Lower is better.',
	},
	open_defecation_percent: {
		short: 'Open Defecation',
		explanation:
			'Percentage of households with no sanitation facility, practising open defecation (NFHS-5). Lower is better.',
	},
}

type SortKey = keyof DashboardData
type SortDir = 'asc' | 'desc'

function Tooltip({ text }: { text: string }) {
	const [visible, setVisible] = useState(false)
	return (
		<span
			className="relative inline-flex items-center ml-1"
			onMouseEnter={() => setVisible(true)}
			onMouseLeave={() => setVisible(false)}
		>
			<Info className="h-3 w-3 text-zinc-400 cursor-help" />
			{visible && (
				<span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-56 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600 shadow-lg leading-relaxed pointer-events-none">
					{text}
					<span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-200" />
				</span>
			)}
		</span>
	)
}

function ScoreBadge({
	value,
	invert = false,
	max = 10,
}: {
	value: number | null
	invert?: boolean
	max?: number
}) {
	if (value === null || value === undefined)
		return <span className="text-zinc-400 text-xs">N/A</span>
	const ratio = value / max
	const bad = invert ? ratio < 0.33 : ratio > 0.66
	const mid = invert ? ratio < 0.66 : ratio > 0.33
	const cls = bad
		? 'bg-red-100 text-red-800 border-red-200'
		: mid
			? 'bg-amber-100 text-amber-800 border-amber-200'
			: 'bg-emerald-100 text-emerald-800 border-emerald-200'
	return (
		<span
			className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
		>
			{typeof value === 'number' ? value.toFixed(1) : value}
		</span>
	)
}

function Bar({
	value,
	max,
	invert = false,
}: {
	value: number | null
	max: number
	invert?: boolean
}) {
	if (value === null || value === undefined)
		return <span className="text-zinc-400 text-xs">—</span>
	const pct = Math.min((value / max) * 100, 100)
	const bad = invert ? pct < 33 : pct > 66
	const mid = invert ? pct < 66 : pct > 33
	const color = bad ? 'bg-red-400' : mid ? 'bg-amber-400' : 'bg-emerald-400'
	return (
		<div className="flex items-center gap-2">
			<div className="w-20 h-1.5 rounded-full bg-zinc-100 overflow-hidden flex-shrink-0">
				<div
					className={`h-full rounded-full ${color} transition-all`}
					style={{ width: `${pct}%` }}
				/>
			</div>
			<span className="text-xs text-zinc-700 tabular-nums">
				{value.toFixed(1)}
			</span>
		</div>
	)
}

function SortIcon({
	col,
	sortKey,
	sortDir,
}: {
	col: string
	sortKey: string
	sortDir: SortDir
}) {
	if (col !== sortKey)
		return (
			<ChevronsUpDown className="h-3 w-3 text-zinc-300 ml-1 flex-shrink-0" />
		)
	return sortDir === 'asc' ? (
		<ChevronUp className="h-3 w-3 text-zinc-600 ml-1 flex-shrink-0" />
	) : (
		<ChevronDown className="h-3 w-3 text-zinc-600 ml-1 flex-shrink-0" />
	)
}

function SummaryCard({
	label,
	value,
	sub,
	color,
}: {
	label: string
	value: string | number
	sub?: string
	color?: string
}) {
	return (
		<div className="rounded-xl border border-zinc-200 bg-white p-4 flex flex-col gap-1">
			<span className="text-xs text-zinc-500 font-medium uppercase tracking-wide">
				{label}
			</span>
			<span
				className={`text-2xl font-bold tabular-nums ${color ?? 'text-zinc-800'}`}
			>
				{value}
			</span>
			{sub && <span className="text-xs text-zinc-400">{sub}</span>}
		</div>
	)
}

export default function DashboardPage() {
	const [data, setData] = useState<DashboardData[]>([])
	const [loading, setLoading] = useState(true)
	const [search, setSearch] = useState('')
	const [tierFilter, setTierFilter] = useState<string>('All')
	const [sortKey, setSortKey] = useState<SortKey>('coverage_gap_score')
	const [sortDir, setSortDir] = useState<SortDir>('desc')
	const [expanded, setExpanded] = useState<string | null>(null)

	useEffect(() => {
		fetch('/api/dashboard')
			.then((r) => r.json())
			.then((d) => {
				if (Array.isArray(d)) setData(d)
			})
			.catch(() => {})
			.finally(() => setLoading(false))
	}, [])

	const summary = useMemo(
		() => ({
			total: data.length,
			critical: data.filter((d) => d.priority_tier === 'Critical').length,
			avgGap: data.length
				? (
						data.reduce(
							(s, d) => s + (d.coverage_gap_score ?? 0),
							0,
						) / data.length
					).toFixed(1)
				: '—',
			zeroCentres: data.filter((d) => d.centre_count === 0).length,
		}),
		[data],
	)

	const filtered = useMemo(() => {
		let rows = [...data]
		if (search)
			rows = rows.filter((r) =>
				r.district.toLowerCase().includes(search.toLowerCase()),
			)
		if (tierFilter !== 'All')
			rows = rows.filter((r) => r.priority_tier === tierFilter)
		rows.sort((a, b) => {
			const av = a[sortKey] ?? (sortDir === 'asc' ? Infinity : -Infinity)
			const bv = b[sortKey] ?? (sortDir === 'asc' ? Infinity : -Infinity)
			if (typeof av === 'string' && typeof bv === 'string')
				return sortDir === 'asc'
					? av.localeCompare(bv)
					: bv.localeCompare(av)
			return sortDir === 'asc'
				? (av as number) - (bv as number)
				: (bv as number) - (av as number)
		})
		return rows
	}, [data, search, tierFilter, sortKey, sortDir])

	function toggleSort(key: SortKey) {
		if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
		else {
			setSortKey(key)
			setSortDir('desc')
		}
	}

	function ColHeader({ col, label }: { col: SortKey; label: string }) {
		return (
			<th
				className="px-3 py-3 text-left cursor-pointer select-none group whitespace-nowrap"
				onClick={() => toggleSort(col)}
			>
				<span className="flex items-center gap-0.5 text-xs font-semibold uppercase tracking-wide text-zinc-500 group-hover:text-zinc-700 transition-colors">
					{label}
					<Tooltip text={COLUMN_INFO[col]?.explanation ?? ''} />
					<SortIcon col={col} sortKey={sortKey} sortDir={sortDir} />
				</span>
			</th>
		)
	}

	return (
		<div className="min-h-screen bg-zinc-50 font-sans">
			<style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500&display=swap'); * { font-family: 'DM Sans', sans-serif; } h1, h2, .syne { font-family: 'Syne', sans-serif; }`}</style>

			<header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/90 backdrop-blur-md">
				<div className="flex items-center justify-between px-5 py-3.5 max-w-screen-xl mx-auto">
					<Link
						href="/"
						className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800 transition-colors"
					>
						<ArrowLeft className="h-4 w-4" />
						<span>Back</span>
					</Link>
					<div className="flex items-center gap-2">
						<Activity className="h-4 w-4 text-zinc-800" />
						<span className="syne font-semibold text-sm text-zinc-800 tracking-wide">
							Public Health Dashboard
						</span>
					</div>
					<div className="w-16" />
				</div>
			</header>

			<main className="mx-auto max-w-screen-xl px-4 py-8 md:px-6">
				<div className="mb-8">
					<h1 className="syne text-3xl font-bold text-zinc-900 mb-1">
						District Health Overview
					</h1>
					<p className="text-sm text-zinc-500 max-w-2xl leading-relaxed">
						Each district is scored on{' '}
						<strong>vulnerability</strong> (how at-risk its
						population is based on NFHS-5 data) and{' '}
						<strong>coverage gap</strong> (how underserved it is by
						the Shivbhojan scheme). Districts are sorted by urgency
						— those at the top need the most attention.
					</p>
				</div>

				{loading ? (
					<div className="flex items-center gap-3 text-zinc-400 py-16 justify-center">
						<div className="h-5 w-5 rounded-full border-2 border-zinc-200 border-t-zinc-500 animate-spin" />
						<span className="text-sm">Loading district data…</span>
					</div>
				) : (
					<>
						<div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
							<SummaryCard
								label="Total Districts"
								value={summary.total}
								sub="across Maharashtra"
							/>
							<SummaryCard
								label="Critical Priority"
								value={summary.critical}
								sub="urgently underserved"
								color="text-red-600"
							/>
							<SummaryCard
								label="Avg Gap Score"
								value={summary.avgGap}
								sub="out of 10"
								color="text-amber-600"
							/>
							<SummaryCard
								label="No Centres"
								value={summary.zeroCentres}
								sub="districts with 0 kendras"
								color="text-zinc-600"
							/>
						</div>

						<div className="flex flex-col sm:flex-row gap-3 mb-4">
							<div className="relative flex-1 max-w-xs">
								<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
								<input
									type="text"
									placeholder="Search district…"
									value={search}
									onChange={(e) => setSearch(e.target.value)}
									className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-300 placeholder:text-zinc-400"
								/>
							</div>
							<div className="flex items-center gap-2">
								<SlidersHorizontal className="h-3.5 w-3.5 text-zinc-400" />
								{[
									'All',
									'Critical',
									'High',
									'Moderate',
									'Low',
								].map((tier) => (
									<button
										key={tier}
										onClick={() => setTierFilter(tier)}
										className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
											tierFilter === tier
												? 'bg-zinc-900 text-white border-zinc-900'
												: 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
										}`}
									>
										{tier}
									</button>
								))}
							</div>
						</div>

						<div className="text-xs text-zinc-400 mb-3">
							{filtered.length} district
							{filtered.length !== 1 ? 's' : ''} shown · click a
							row to expand health indicators · click column
							headers to sort
						</div>

						<div className="rounded-xl border border-zinc-200 bg-white overflow-hidden shadow-sm">
							<div className="overflow-x-auto">
								<table className="w-full text-sm">
									<thead className="bg-zinc-50 border-b border-zinc-200">
										<tr>
											<ColHeader
												col="district"
												label="District"
											/>
											<ColHeader
												col="priority_tier"
												label="Priority"
											/>
											<ColHeader
												col="coverage_gap_score"
												label="Gap Score"
											/>
											<ColHeader
												col="vulnerability_index"
												label="Vulnerability"
											/>
											<ColHeader
												col="centre_count"
												label="Centres"
											/>
											<ColHeader
												col="centres_per_lakh"
												label="Per Lakh"
											/>
											<ColHeader
												col="avg_safety_score"
												label="Safety"
											/>
											<ColHeader
												col="sanitation_percent"
												label="Sanitation"
											/>
											<ColHeader
												col="diarrhea_percent"
												label="Diarrhoea"
											/>
										</tr>
									</thead>
									<tbody className="divide-y divide-zinc-100">
										{filtered.map((row, idx) => {
											const tier =
												TIER_META[row.priority_tier] ??
												TIER_META['Unknown']
											const isOpen =
												expanded === row.district
											return (
												<React.Fragment
													key={row.district + idx}
												>
													<tr
														className="hover:bg-zinc-50 transition-colors cursor-pointer"
														onClick={() =>
															setExpanded(
																isOpen
																	? null
																	: row.district,
															)
														}
													>
														<td className="px-3 py-3">
															<div className="flex items-center gap-2">
																<span
																	className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${tier.dot}`}
																/>
																<span className="font-medium text-zinc-800 capitalize">
																	{row.district
																		.toLowerCase()
																		.replace(
																			/\b\w/g,
																			(
																				c,
																			) =>
																				c.toUpperCase(),
																		)}
																</span>
															</div>
														</td>
														<td className="px-3 py-3">
															<span
																className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border ${tier.bg} ${tier.color}`}
															>
																<span
																	className={`h-1.5 w-1.5 rounded-full ${tier.dot}`}
																/>
																{
																	row.priority_tier
																}
															</span>
														</td>
														<td className="px-3 py-3">
															<ScoreBadge
																value={
																	row.coverage_gap_score
																}
																invert
																max={10}
															/>
														</td>
														<td className="px-3 py-3">
															<ScoreBadge
																value={
																	row.vulnerability_index
																}
																invert
																max={10}
															/>
														</td>
														<td className="px-3 py-3">
															<span
																className={`text-sm font-semibold tabular-nums ${row.centre_count === 0 ? 'text-red-600' : 'text-zinc-800'}`}
															>
																{
																	row.centre_count
																}
															</span>
														</td>
														<td className="px-3 py-3">
															<span
																className="text-zinc-300 text-xs italic"
																title="Population data from Census shapefile appears incorrect; this metric is unreliable."
															>
																N/A*
															</span>
														</td>
														<td className="px-3 py-3">
															<ScoreBadge
																value={
																	row.avg_safety_score
																}
																max={10}
															/>
														</td>
														<td className="px-3 py-3">
															<Bar
																value={
																	row.sanitation_percent
																}
																max={100}
															/>
														</td>
														<td className="px-3 py-3">
															<Bar
																value={
																	row.diarrhea_percent
																}
																max={30}
																invert
															/>
														</td>
													</tr>
													{isOpen && (
														<tr className="bg-zinc-50 border-b border-zinc-200">
															<td
																colSpan={9}
																className="px-5 py-4"
															>
																<div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">
																	NFHS-5
																	Health
																	Indicators —{' '}
																	{
																		row.district
																	}
																</div>
																<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
																	{[
																		{
																			key: 'stunting_percent',
																			val: row.stunting_percent,
																			label: 'Child Stunting',
																			desc: 'Children under 5 with low height-for-age (chronic malnutrition). Lower is better.',
																			invert: true,
																			max: 60,
																		},
																		{
																			key: 'wasting_percent',
																			val: row.wasting_percent,
																			label: 'Child Wasting',
																			desc: 'Children under 5 with low weight-for-height (acute malnutrition). Lower is better.',
																			invert: true,
																			max: 30,
																		},
																		{
																			key: 'anaemia_women_percent',
																			val: row.anaemia_women_percent,
																			label: 'Anaemia (Women)',
																			desc: 'Women aged 15–49 who are anaemic. Linked to food insecurity. Lower is better.',
																			invert: true,
																			max: 80,
																		},
																		{
																			key: 'anaemia_children_percent',
																			val: row.anaemia_children_percent,
																			label: 'Anaemia (Children)',
																			desc: 'Children aged 6–59 months who are anaemic. Lower is better.',
																			invert: true,
																			max: 80,
																		},
																	].map(
																		({
																			key,
																			val,
																			label,
																			desc,
																			invert,
																			max,
																		}) => (
																			<div
																				key={
																					key
																				}
																				className="bg-white rounded-lg border border-zinc-200 p-3"
																			>
																				<div className="flex items-center gap-1 mb-1">
																					<span className="text-xs font-semibold text-zinc-700">
																						{
																							label
																						}
																					</span>
																					<Tooltip
																						text={
																							desc
																						}
																					/>
																				</div>
																				<div className="mb-2">
																					{val !==
																						null &&
																					val !==
																						undefined ? (
																						<span className="text-lg font-bold text-zinc-800 tabular-nums">
																							{val.toFixed(
																								1,
																							)}
																							<span className="text-xs font-normal text-zinc-400">
																								%
																							</span>
																						</span>
																					) : (
																						<span className="text-zinc-400 text-sm">
																							No
																							data
																						</span>
																					)}
																				</div>
																				<Bar
																					value={
																						val
																					}
																					max={
																						max
																					}
																					invert={
																						invert
																					}
																				/>
																			</div>
																		),
																	)}
																</div>
															</td>
														</tr>
													)}
												</React.Fragment>
											)
										})}
										{filtered.length === 0 && (
											<tr>
												<td
													colSpan={9}
													className="px-4 py-12 text-center text-sm text-zinc-400"
												>
													No districts match your
													filters.
												</td>
											</tr>
										)}
									</tbody>
								</table>
							</div>
						</div>

						<div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="rounded-xl border border-zinc-200 bg-white p-4">
								<div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">
									How to read this table
								</div>
								<ul className="text-xs text-zinc-600 space-y-1.5 leading-relaxed">
									<li>
										<span className="font-semibold text-zinc-800">
											Gap Score
										</span>{' '}
										— urgency for new Shivbhojan centres.
										Sort by this to find where investment is
										needed most.
									</li>
									<li>
										<span className="font-semibold text-zinc-800">
											Vulnerability
										</span>{' '}
										— population health risk from NFHS-5.
										High = more people in need of subsidised
										nutrition.
									</li>
									<li>
										<span className="font-semibold text-zinc-800">
											Per Lakh
										</span>{' '}
										— scheme reach per 1,00,000 people.
										Currently unavailable (N/A*) because the
										Census shapefile population column needs
										to be verified in the backend.
									</li>
									<li>
										<span className="font-semibold text-zinc-800">
											Expand a row
										</span>{' '}
										to see detailed malnutrition and health
										indicators from NFHS-5.
									</li>
								</ul>
							</div>
							<div className="rounded-xl border border-zinc-200 bg-white p-4">
								<div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">
									Priority Tier Legend
								</div>
								<div className="space-y-2">
									{(
										[
											'Critical',
											'High',
											'Moderate',
											'Low',
										] as const
									).map((tier) => {
										const t = TIER_META[tier]
										const desc: Record<string, string> = {
											Critical:
												'Gap score ≥ 7. Highly vulnerable, severely underserved.',
											High: 'Gap score ≥ 5. Significant unmet need.',
											Moderate:
												'Gap score ≥ 3. Some gaps but manageable.',
											Low: 'Gap score < 3. Relatively well-covered.',
										}
										return (
											<div
												key={tier}
												className="flex items-start gap-2"
											>
												<span
													className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${t.dot}`}
												/>
												<div>
													<span
														className={`text-xs font-semibold ${t.color}`}
													>
														{tier}
													</span>
													<span className="text-xs text-zinc-500 ml-1">
														— {desc[tier]}
													</span>
												</div>
											</div>
										)
									})}
								</div>
							</div>
						</div>
					</>
				)}
			</main>
		</div>
	)
}
