'use client'

import React from 'react'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Send, Bot, User, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BACKEND_URL } from '@/config/config'




export default function ChatPage() {
	const [input, setInput] = useState('')
	const messagesEndRef = useRef<HTMLDivElement>(null)

	const [messages, setMessages] = useState<
		Array<{ id: string; role: string; parts: string[] }>
	>([])
	const [status, setStatus] = useState<'idle' | 'loading'>('idle')
	const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(
		null,
	)

	const isLoading = status === 'loading'

	useEffect(() => {
		if (!navigator || !navigator.geolocation) return
		navigator.geolocation.getCurrentPosition(
			(pos) =>
				setCoords({
					lat: pos.coords.latitude,
					lon: pos.coords.longitude,
				}),
			() => undefined,
		)
	}, [])

	// Auto-scroll to bottom when new messages arrive
	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
	}, [messages])

	const appendMessage = (role: 'user' | 'assistant', text: string) => {
		const m = { id: `${Date.now()}-${Math.random()}`, role, parts: [text] }
		setMessages((s) => [...s, m])
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!input.trim() || isLoading) return

		const text = input.trim()
		appendMessage('user', text)
		setInput('')
		setStatus('loading')

		try {
			const payload: any = { text }
			if (coords) {
				payload.lat = coords.lat
				payload.lon = coords.lon
			}

			const res = await fetch(`${BACKEND_URL}/api/chat`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			})
			const json = await res.json()
			const reply = json?.reply ?? 'Sorry, something went wrong.'
			appendMessage('assistant', reply)
		} catch (err) {
			appendMessage('assistant', 'Error contacting chat service.')
		} finally {
			setStatus('idle')
		}
	}

	return (
		<div className="min-h-screen bg-background flex flex-col">
			{/* Header */}
			<header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
				<div className="flex items-center justify-between px-4 py-4 md:px-8">
					<Link
						href="/"
						className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
					>
						<ArrowLeft className="h-4 w-4" />
						Back to Home
					</Link>
					<div className="flex items-center gap-2">
						<div className="h-8 w-8 rounded-full bg-foreground flex items-center justify-center">
							<Bot className="h-4 w-4 text-background" />
						</div>
						<span className="font-medium text-foreground">
							TrawlerAI
						</span>
					</div>
					<div className="w-24" /> {/* Spacer for centering */}
				</div>
			</header>

			{/* Chat Area */}
			<main className="flex-1 overflow-y-auto">
				<div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
					{/* Welcome Message */}
					{messages.length === 0 && (
						<div className="flex flex-col items-center justify-center py-16 text-center">
							<div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-6">
								<Bot className="h-8 w-8 text-muted-foreground" />
							</div>
							<h1 className="text-2xl font-medium text-foreground mb-2">
								Welcome to TrawlerAI
							</h1>
							<p className="text-muted-foreground max-w-md mb-8">
								I can help you find Shivbhojan centers, answer
								questions about the scheme, and provide
								information about affordable meals in
								Maharashtra.
							</p>
							<div className="flex flex-wrap justify-center gap-2">
								{[
									'What is Shivbhojan?',
									'Find nearest center in Mumbai',
									'What does the thali include?',
									'Timings of Shivbhojan centers',
								].map((suggestion) => (
									<button
										type="button"
										key={suggestion}
										onClick={() => {
											setInput(suggestion)
										}}
										className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
									>
										{suggestion}
									</button>
								))}
							</div>
						</div>
					)}

					{/* Messages */}
					<div className="space-y-6">
						{messages.map((message) => (
							<div
								key={message.id}
								className={`flex gap-4 ${
									message.role === 'user'
										? 'justify-end'
										: 'justify-start'
								}`}
							>
								{message.role === 'assistant' && (
									<div className="flex-shrink-0 h-8 w-8 rounded-full bg-foreground flex items-center justify-center">
										<Bot className="h-4 w-4 text-background" />
									</div>
								)}
								<div
									className={`max-w-[80%] rounded-2xl px-4 py-3 ${
										message.role === 'user'
											? 'bg-foreground text-background'
											: 'bg-muted text-foreground'
									}`}
								>
									{message.role === 'assistant' ? (
										<div
											dangerouslySetInnerHTML={{
												__html: (() => {
													const escapeHtml = (
														s: string,
													) =>
														s
															.replace(
																/&/g,
																'&amp;',
															)
															.replace(
																/</g,
																'&lt;',
															)
															.replace(
																/>/g,
																'&gt;',
															)

													let md = escapeHtml(
														message.parts.join(' '),
													)
													md = md.replace(
														/\*\*(.+?)\*\*/g,
														'<strong>$1</strong>',
													)
													md = md.replace(
														/`([^`]+)`/g,
														'<code>$1</code>',
													)
													const lines = md.split(/\n/)
													let out = ''
													let inUl = false
													let inOl = false
													for (const line of lines) {
														if (
															/^\s*-\s+/.test(
																line,
															)
														) {
															if (!inUl) {
																if (inOl) {
																	out +=
																		'</ol>'
																	inOl = false
																}
																out += '<ul>'
																inUl = true
															}
															out += `<li>${line.replace(/^\s*-\s+/, '')}</li>`
														} else if (
															/^\s*\d+\.\s+/.test(
																line,
															)
														) {
															if (!inOl) {
																if (inUl) {
																	out +=
																		'</ul>'
																	inUl = false
																}
																out += '<ol>'
																inOl = true
															}
															out += `<li>${line.replace(/^\s*\d+\.\s+/, '')}</li>`
														} else if (
															line.trim() === ''
														) {
															if (inUl) {
																out += '</ul>'
																inUl = false
															}
															if (inOl) {
																out += '</ol>'
																inOl = false
															}
															out += '<p></p>'
														} else {
															if (inUl) {
																out += '</ul>'
																inUl = false
															}
															if (inOl) {
																out += '</ol>'
																inOl = false
															}
															out += `<p>${line}</p>`
														}
													}
													if (inUl) out += '</ul>'
													if (inOl) out += '</ol>'
													return out
												})(),
											}}
										/>
									) : (
										<span>{message.parts.join(' ')}</span>
									)}
								</div>
								{message.role === 'user' && (
									<div className="flex-shrink-0 h-8 w-8 rounded-full bg-muted flex items-center justify-center">
										<User className="h-4 w-4 text-muted-foreground" />
									</div>
								)}
							</div>
						))}

						{/* Loading indicator */}
						{isLoading &&
							messages[messages.length - 1]?.role === 'user' && (
								<div className="flex gap-4 justify-start">
									<div className="flex-shrink-0 h-8 w-8 rounded-full bg-foreground flex items-center justify-center">
										<Bot className="h-4 w-4 text-background" />
									</div>
									<div className="bg-muted rounded-2xl px-4 py-3">
										<Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
									</div>
								</div>
							)}

						<div ref={messagesEndRef} />
					</div>
				</div>
			</main>

			{/* Input Area */}
			<div className="sticky bottom-0 border-t border-border bg-background/80 backdrop-blur-md">
				<form
					onSubmit={handleSubmit}
					className="mx-auto max-w-3xl px-4 py-4 md:px-8"
				>
					<div className="flex items-center gap-3">
						<input
							type="text"
							value={input}
							onChange={(e) => setInput(e.target.value)}
							placeholder="Ask about Shivbhojan..."
							className="flex-1 rounded-full border border-border bg-muted px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
							disabled={isLoading}
						/>
						<Button
							type="submit"
							disabled={!input.trim() || isLoading}
							className="rounded-full h-12 w-12 p-0"
						>
							{isLoading ? (
								<Loader2 className="h-5 w-5 animate-spin" />
							) : (
								<Send className="h-5 w-5" />
							)}
							<span className="sr-only">Send message</span>
						</Button>
					</div>
					<p className="mt-2 text-center text-xs text-muted-foreground">
						TrawlerAI can help you find Shivbhojan centers and
						answer questions about the scheme.
					</p>
				</form>
			</div>
		</div>
	)
}
