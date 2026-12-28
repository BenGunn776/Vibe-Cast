import express from 'express'
import dns from 'node:dns'
import net from 'node:net'
import tls from 'node:tls'
import { Readable } from 'node:stream'
import zlib from 'node:zlib'
import path from 'path'
import { fileURLToPath } from 'url'
import { syncWww } from '../prepare-build.js'

dns.setDefaultResultOrder('ipv4first')

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')

const app = express()
const envPort = Number(process.env.PORT)
const nginxPort = Number(process.env.NGINX_PORT)
const PORT =
	nginxPort && envPort === nginxPort
		? Number(process.env.DEFAULT_APP_PORT) || 3000
		: envPort || Number(process.env.DEFAULT_APP_PORT) || 3000
const HOST = '0.0.0.0'

// Enable CORS for all API endpoints
app.use((req, res, next) => {
	res.setHeader('Access-Control-Allow-Origin', '*')
	res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
	res.setHeader(
		'Access-Control-Allow-Headers',
		'Origin, X-Requested-With, Content-Type, Accept, Range',
	)
	if (req.method === 'OPTIONS') {
		return res.sendStatus(204)
	}
	next()
})

// Enable Brotli / Gzip text compression for PageSpeed performance
app.use((req, res, next) => {
	if (
		req.method === 'HEAD' ||
		req.headers.range ||
		req.path.includes('proxy-stream') ||
		req.path.includes('proxy-image')
	) {
		return next()
	}
	const acceptEncoding = String(req.headers['accept-encoding'] || '')
	const encoding = acceptEncoding.includes('br')
		? 'br'
		: acceptEncoding.includes('gzip')
			? 'gzip'
			: ''
	if (!encoding) return next()

	const origWrite = res.write.bind(res)
	const origEnd = res.end.bind(res)
	const origWriteHead = res.writeHead.bind(res)
	let compressor = null
	let decided = false

	function initCompression(explicitHeaders, explicitStatusCode) {
		if (decided) return
		decided = true
		const code = explicitStatusCode || res.statusCode
		if (code === 204 || code === 304) return
		if (res.getHeader('Content-Encoding')) return
		const ctHeader =
			res.getHeader('Content-Type') ||
			(explicitHeaders && (explicitHeaders['Content-Type'] || explicitHeaders['content-type'])) ||
			''
		const ct = String(ctHeader).toLowerCase()
		const isCompressible =
			!ct ||
			ct.includes('text/') ||
			ct.includes('javascript') ||
			ct.includes('json') ||
			ct.includes('xml') ||
			ct.includes('svg')
		if (!isCompressible) return

		res.removeHeader('Content-Length')
		if (explicitHeaders && typeof explicitHeaders === 'object') {
			delete explicitHeaders['Content-Length']
			delete explicitHeaders['content-length']
		}
		res.setHeader('Content-Encoding', encoding)
		res.setHeader('Vary', 'Accept-Encoding')

		compressor =
			encoding === 'br'
				? zlib.createBrotliCompress({
						params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
					})
				: zlib.createGzip({ level: 6 })

		compressor.on('data', chunk => {
			if (!res.writableEnded && !origWrite(chunk)) {
				compressor.pause()
			}
		})
		res.on('drain', () => {
			if (compressor) compressor.resume()
		})
		compressor.on('drain', () => {
			res.emit('drain')
		})
		compressor.on('end', () => {
			if (!res.writableEnded) origEnd()
		})
		compressor.on('error', () => {
			compressor = null
		})
		res.on('close', () => {
			if (compressor && !compressor.destroyed) {
				compressor.destroy()
			}
		})
	}

	res.writeHead = function (...args) {
		const statusCode = typeof args[0] === 'number' ? args[0] : res.statusCode
		const hdrs =
			typeof args[1] === 'object'
				? args[1]
				: typeof args[2] === 'object'
					? args[2]
					: undefined
		initCompression(hdrs, statusCode)
		return origWriteHead.apply(res, args)
	}

	res.write = function (chunk, enc, cb) {
		initCompression()
		if (compressor) {
			return compressor.write(chunk, enc, cb)
		}
		return origWrite(chunk, enc, cb)
	}

	res.end = function (chunk, enc, cb) {
		initCompression()
		if (compressor) {
			if (typeof chunk === 'function') {
				compressor.once('end', chunk)
				compressor.end()
			} else {
				if (typeof cb === 'function') compressor.once('end', cb)
				if (chunk !== undefined && chunk !== null) {
					compressor.end(chunk, enc)
				} else {
					compressor.end()
				}
			}
			return res
		}
		return origEnd(chunk, enc, cb)
	}

	next()
})

// Health check endpoint
app.get(['/api/health', '/health'], (req, res) => {
	res.json({ status: 'ok' })
})

// In-memory cache for Radio Browser API queries to ensure ultra-fast responses and offline resiliency
const radioApiCache = new Map()
const RADIO_CACHE_TTL_MS = 30 * 60 * 1000 // 30 minutes

const ACTIVE_RADIO_MIRRORS = [
	'https://de1.api.radio-browser.info',
	'https://all.api.radio-browser.info',
]

function isBlockedRadioStation(station) {
	if (!station) return false
	const name = (station.name || '').toLowerCase().trim()
	const uuid = station.stationuuid || ''

	// Радио Ваня
	if (
		uuid === 'radio-vanya-ru' ||
		station.changeuuid === 'custom-vanya-1' ||
		name.includes('радио ваня') ||
		name.includes('radio vanya') ||
		name.includes('радио-ваня') ||
		(name.includes('ваня') &&
			(name.includes('радио') ||
				name.includes('radio') ||
				name.includes('fm') ||
				name.includes('фм')))
	) {
		return true
	}

	// 100% Radio 80
	if (
		uuid === '9614204b-0601-11e8-ae97-52543be04c81' ||
		uuid === 'd74136e8-23e4-4397-90a4-6355005b3d73' ||
		name.includes('100% radio 80') ||
		name.includes('100 % radio 80') ||
		(name.includes('100%') && name.includes('radio') && name.includes('80'))
	) {
		return true
	}

	// РАДIПIХОТА / РАДІОПІХОТА
	if (
		uuid === 'a978a096-5b89-4212-a751-b825e50ee6c1' ||
		name.includes('піхота') ||
		name.includes('пiхота') ||
		name.includes('пехота') ||
		name.includes('радіопіхота') ||
		name.includes('радiпiхота') ||
		name.includes('радиопехота') ||
		name.includes('radiopikhota')
	) {
		return true
	}

	// Quran / Religious stations excluded by user
	const normalizedAr = name
		.replace(/[\u064B-\u065F\u0670]/g, '')
		.replace(/[إأآٱ]/g, 'ا')
		.replace(/\s+/g, ' ')
		.trim()
	if (
		uuid === 'a2c020ae-97b4-4466-9d23-b594d6412e25' ||
		uuid === '0e39d9f4-8d44-409e-87c9-be51c7f91f67' ||
		uuid === 'd3434153-afc3-4bdc-a98b-51ddca3990f1' ||
		uuid === '8a753c11-ee4a-42bf-8e4d-6d852cac9030' ||
		uuid === 'a9bee505-526e-4c7c-bf03-9797bbc8e28b' ||
		uuid === '92722b77-b256-4b95-8e24-b264982eb9d3' ||
		uuid === '12a6599c-f8bf-47c6-9f92-19b2dd189ebb' ||
		uuid === 'a996e9f4-b01e-4881-8fc7-7e034c8ae996' ||
		uuid === '0a736e14-6d95-4250-ae3a-4959ce91041c' ||
		normalizedAr.includes('اذاعة القران الكريم') ||
		normalizedAr.includes('القارئ محمد ايوب') ||
		normalizedAr.includes('القارئ علي الحذيفي') ||
		normalizedAr.includes('علي الحذيفي رواية قالون') ||
		normalizedAr.includes('تراتيل') ||
		normalizedAr.includes('ميراث الانبياء') ||
		name.includes('radio coran') ||
		name.includes('สถานีวิทยุจังหวัดทหารบกลพบุรี') ||
		name.includes('tafsir by al-sa`di in russian') ||
		name.includes("tafsir by al-sa'di in russian") ||
		name.includes('tafsir by al-sa’di in russian') ||
		(name.includes('tafsir') && name.includes('al-sa') && name.includes('russian'))
	) {
		return true
	}

	return false
}

function sanitizeRadioStation(station) {
	if (!station || typeof station !== 'object') return station
	if (typeof station.name === 'string') {
		const trimmed = station.name.trim()
		if (
			/\?{3,}.*\(russian wave\)/i.test(trimmed) ||
			station.stationuuid === 'e908a184-eed9-11e9-a96c-52543be04c81'
		) {
			station.name = 'RUSSIAN WAVE'
		}
	}
	return station
}

async function fetchFromUpstreamRadio(subPath, queryString) {
	const fullPath = `/${subPath}${queryString}`
	for (const mirror of ACTIVE_RADIO_MIRRORS) {
		try {
			const response = await fetch(`${mirror}${fullPath}`, {
				headers: {
					'User-Agent': 'Vibe-Cast-Radio/1.0',
					Accept: 'application/json',
				},
				signal: AbortSignal.timeout(4000),
			})
			if (response.ok) {
				const data = await response.json()
				if (data && (Array.isArray(data) ? data.length > 0 : true)) {
					const sanitized = Array.isArray(data)
						? data.filter(s => !isBlockedRadioStation(s)).map(sanitizeRadioStation)
						: sanitizeRadioStation(data)
					return sanitized
				}
			}
		} catch {
			// Try next mirror
		}
	}
	return null
}

// Pre-warm all genres in background so user clicks are instant cache-hits
async function preWarmRadioCache() {
	const warmEndpoints = [
		// Lo-Fi Radio: Lo-Fi Hip Hop, Chillhop
		'json/stations/bytag/lo-fi%20hip%20hop?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/lofi?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/chillhop?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/lo-fi?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		// Chill Radio: Chillout, Lounge
		'json/stations/bytag/chillout?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/lounge?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/chill?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		// Ambient Radio: Ambient, Drone
		'json/stations/bytag/ambient?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/drone?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/dark%20ambient?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/space%20ambient?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		// Deep Radio: Deep House, Organic House
		'json/stations/bytag/deep%20house?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/organic%20house?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/deephouse?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		// Night Radio: Future Garage, Downtempo
		'json/stations/bytag/future%20garage?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/downtempo?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/chillstep?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		// Jazz Radio: Smooth Jazz, Jazzhop
		'json/stations/bytag/smooth%20jazz?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/jazzhop?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/nu%20jazz?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
		'json/stations/bytag/jazz?limit=80&order=clickcount&reverse=true&https=true&hidebroken=true',
	]

	for (const ep of warmEndpoints) {
		try {
			const qIndex = ep.indexOf('?')
			const subPath = qIndex >= 0 ? ep.slice(0, qIndex) : ep
			const qs = qIndex >= 0 ? ep.slice(qIndex) : ''
			const data = await fetchFromUpstreamRadio(subPath, qs)
			if (data) {
				radioApiCache.set(`${subPath}${qs}`, { timestamp: Date.now(), data })
			}
		} catch {
			// ignore
		}
	}
}

// Radio Browser API Proxy
app.get(['/api/radio/*', '/radio/*'], async (req, res) => {
	const subPath = req.params[0] || ''
	const queryString = req.url.includes('?')
		? req.url.slice(req.url.indexOf('?'))
		: ''
	const cacheKey = `${subPath}${queryString}`

	const cached = radioApiCache.get(cacheKey)
	const isFresh = cached && Date.now() - cached.timestamp < RADIO_CACHE_TTL_MS

	if (isFresh) {
		res.setHeader('X-Cache', 'HIT')
		return res.json(cached.data)
	}

	const freshData = await fetchFromUpstreamRadio(subPath, queryString)
	if (freshData) {
		radioApiCache.set(cacheKey, { timestamp: Date.now(), data: freshData })
		res.setHeader('X-Cache', 'MISS')
		return res.json(freshData)
	}

	// Fallback to stale cache if upstream is temporarily unreachable
	if (cached && cached.data) {
		res.setHeader('X-Cache', 'STALE')
		return res.json(cached.data)
	}

	res.status(502).json({ error: 'Radio browser mirrors unavailable' })
})

const MEDIA_STREAM_UA = 'Lavf/60.16.100'
const BROWSER_STREAM_UA =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

function isValidPublicHttpUrl(rawUrl) {
	try {
		const u = new URL(rawUrl)
		if (u.protocol !== 'http:' && u.protocol !== 'https:') return false
		const host = (u.hostname || '').toLowerCase()
		if (!host) return false
		if (
			host === 'localhost' ||
			host === '0.0.0.0' ||
			host === '::1' ||
			host === '[::1]' ||
			host.startsWith('127.') ||
			host.startsWith('169.254.') ||
			host.endsWith('.local')
		) {
			return false
		}
		return true
	} catch {
		return false
	}
}

function normalizeRedirectUrl(loc, baseUrl) {
	const cleaned = String(loc || '').trim().replace(/^icyx:\/\//i, 'http://')
	return new URL(cleaned, baseUrl).toString()
}

function isHttpProtocolParseError(err) {
	const msg = `${err?.message || ''} ${err?.cause?.message || ''} ${err?.cause?.code || ''}`.toLowerCase()
	return (
		msg.includes('expected http/') ||
		msg.includes('hpe_invalid') ||
		msg.includes('parse error') ||
		msg.includes('invalid header')
	)
}

function extractPlaylistStreamUrl(text, baseUrl = '') {
	if (!text) return ''
	const lines = text.split(/\r?\n/)
	for (const line of lines) {
		const trimmed = line.trim()
		if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('[')) continue
		const plsMatch = trimmed.match(/^File\d+\s*=\s*(\S+)/i)
		const candidate = plsMatch ? plsMatch[1] : trimmed
		if (/^(https?|icyx):\/\//i.test(candidate)) {
			return candidate.replace(/^icyx:\/\//i, 'http://')
		}
		if (baseUrl && !candidate.includes('=') && /^[^\s]+$/.test(candidate)) {
			try {
				return normalizeRedirectUrl(candidate, baseUrl)
			} catch {}
		}
	}
	return ''
}

function openRawIcyStream(targetUrl, ua, signal, redirectDepth = 0) {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) {
			return reject(new Error('Aborted'))
		}
		let parsed
		try {
			parsed = new URL(targetUrl)
		} catch (e) {
			return reject(e)
		}

		const isTls = parsed.protocol === 'https:'
		const port = Number(parsed.port) || (isTls ? 443 : 80)
		const host = parsed.hostname
		const reqPath = `${parsed.pathname || '/'}${parsed.search || ''}`
		const hostHeader = parsed.port ? `${host}:${parsed.port}` : host

		const socket = isTls
			? tls.connect({ host, port, servername: host })
			: net.connect({ host, port })

		let settled = false
		let headerBuf = Buffer.alloc(0)

		const cleanupAll = () => {
			signal?.removeEventListener('abort', onAbort)
		}

		const onAbort = () => {
			if (!settled) {
				settled = true
				cleanupAll()
				if (!socket.destroyed) socket.destroy()
				const err = new Error('Aborted')
				err.name = 'AbortError'
				reject(err)
			}
		}

		if (signal) {
			signal.addEventListener('abort', onAbort, { once: true })
		}

		socket.setTimeout(8000, () => {
			if (!settled) {
				settled = true
				cleanupAll()
				socket.destroy()
				reject(new Error('ICY socket timeout'))
			}
		})

		const onError = err => {
			if (!settled) {
				settled = true
				cleanupAll()
				reject(err)
			}
		}

		const onData = chunk => {
			headerBuf = Buffer.concat([headerBuf, chunk])
			const sepIdx = headerBuf.indexOf('\r\n\r\n')
			const altSepIdx = sepIdx >= 0 ? sepIdx : headerBuf.indexOf('\n\n')
			const sepLen = sepIdx >= 0 ? 4 : 2

			if (altSepIdx === -1) {
				if (headerBuf.length > 16384) {
					settled = true
					cleanupAll()
					socket.destroy()
					reject(new Error('ICY header too large'))
				}
				return
			}

			socket.off('data', onData)
			socket.off('error', onError)
			socket.on('error', () => {})
			socket.setTimeout(0)
			cleanupAll()

			const rawHeaders = headerBuf.subarray(0, altSepIdx).toString('latin1')
			const initialChunk = headerBuf.subarray(altSepIdx + sepLen)
			const lines = rawHeaders.split(/\r?\n/)
			const statusLine = lines[0] || ''
			const statusMatch = statusLine.match(/^(?:ICY|HTTP\/\d\.\d)\s+(\d{3})/i)
			const statusCode = statusMatch ? Number(statusMatch[1]) : 200

			const headers = {}
			for (let i = 1; i < lines.length; i++) {
				const idx = lines[i].indexOf(':')
				if (idx > 0) {
					const k = lines[i].slice(0, idx).trim().toLowerCase()
					const v = lines[i].slice(idx + 1).trim()
					headers[k] = v
				}
			}

			if (
				[301, 302, 303, 307, 308].includes(statusCode) &&
				headers.location &&
				redirectDepth < 5
			) {
				socket.destroy()
				try {
					const nextUrl = normalizeRedirectUrl(headers.location, targetUrl)
					settled = true
					return openRawIcyStream(nextUrl, ua, signal, redirectDepth + 1)
						.then(resolve)
						.catch(reject)
				} catch (err) {
					settled = true
					return reject(err)
				}
			}

			settled = true
			if (statusCode >= 400) {
				socket.destroy()
				return reject(new Error(`ICY upstream HTTP ${statusCode}`))
			}

			resolve({
				kind: 'socket',
				socket,
				statusCode,
				headers,
				initialChunk,
				finalUrl: targetUrl,
				contentType: (headers['content-type'] || 'audio/mpeg').toLowerCase(),
			})
		}

		socket.on('error', onError)
		socket.on('data', onData)
		socket.once(isTls ? 'secureConnect' : 'connect', () => {
			if (settled) return
			socket.write(
				`GET ${reqPath} HTTP/1.0\r\nHost: ${hostHeader}\r\nUser-Agent: ${ua}\r\nAccept: */*\r\nConnection: close\r\n\r\n`,
			)
		})
	})
}

async function fetchWithSafeRedirects(targetUrl, headers, signal) {
	let currentUrl = targetUrl
	for (let hop = 0; hop < 6; hop++) {
		if (!isValidPublicHttpUrl(currentUrl)) {
			throw new Error('Disallowed redirect target')
		}
		const response = await fetch(currentUrl, {
			headers,
			redirect: 'manual',
			signal,
		})
		if ([301, 302, 303, 307, 308].includes(response.status)) {
			const loc = response.headers.get('location')
			if (response.body) {
				try {
					await response.body.cancel()
				} catch {}
			}
			if (!loc) return { response, finalUrl: currentUrl }
			currentUrl = normalizeRedirectUrl(loc, currentUrl)
			continue
		}
		return { response, finalUrl: currentUrl }
	}
	throw new Error('Too many redirects')
}

async function openUpstreamAudio(targetUrl, signal, depth = 0, ua = MEDIA_STREAM_UA) {
	if (!isValidPublicHttpUrl(targetUrl)) {
		throw new Error('Invalid or disallowed URL')
	}

	let response
	let finalUrl = targetUrl
	try {
		const resObj = await fetchWithSafeRedirects(
			targetUrl,
			{ 'User-Agent': ua, Accept: '*/*' },
			signal,
		)
		response = resObj.response
		finalUrl = resObj.finalUrl
	} catch (err) {
		if (isHttpProtocolParseError(err)) {
			return openRawIcyStream(targetUrl, ua, signal)
		}
		throw err
	}

	if (
		[403, 406, 400].includes(response.status) &&
		ua !== BROWSER_STREAM_UA
	) {
		if (response.body) {
			try {
				await response.body.cancel()
			} catch {}
		}
		return openUpstreamAudio(targetUrl, signal, depth, BROWSER_STREAM_UA)
	}

	if (!response.ok && response.status !== 206) {
		if (response.body) {
			try {
				await response.body.cancel()
			} catch {}
		}
		return { kind: 'http-error', status: response.status, finalUrl }
	}

	const contentType = (response.headers.get('content-type') || 'audio/mpeg').toLowerCase()

	// Unwrap .pls / .m3u playlist files into direct audio stream URL
	if (
		depth < 2 &&
		(contentType.includes('scpls') ||
			contentType.includes('mpegurl') ||
			contentType.includes('pls') ||
			/\.(pls|m3u)(\?|$)|tunein-.*-pls/i.test(finalUrl))
	) {
		const playlistBody = await response.text()
		const isHlsManifest =
			playlistBody.includes('#EXT-X-STREAM-INF') ||
			playlistBody.includes('#EXT-X-TARGETDURATION') ||
			playlistBody.includes('#EXT-X-MEDIA-SEQUENCE')
		if (!isHlsManifest && playlistBody.length < 32768) {
			const resolvedStream = extractPlaylistStreamUrl(playlistBody, finalUrl)
			if (resolvedStream && resolvedStream !== finalUrl) {
				return openUpstreamAudio(resolvedStream, signal, depth + 1, ua)
			}
		}
		return {
			kind: 'buffer',
			buffer: Buffer.from(playlistBody, 'utf8'),
			contentType,
			finalUrl,
		}
	}

	// Shoutcast v2 / Icecast status HTML page safeguard -> try /;stream.mp3
	if (contentType.includes('text/html') && depth < 2) {
		if (response.body) {
			try {
				await response.body.cancel()
			} catch {}
		}
		try {
			const parsed = new URL(finalUrl)
			if (!parsed.pathname.includes(';')) {
				const shoutcastUrl = `${parsed.origin}/;stream.mp3`
				if (shoutcastUrl !== finalUrl) {
					return openUpstreamAudio(shoutcastUrl, signal, depth + 1, MEDIA_STREAM_UA)
				}
			}
		} catch {}
		return { kind: 'http-error', status: 502, finalUrl }
	}

	return { kind: 'fetch', response, contentType, finalUrl }
}

// Audio Stream Proxy to handle Mixed Content, CORS, Shoutcast ICY & Playlists
app.get(['/api/proxy-stream', '/proxy-stream'], async (req, res) => {
	const targetUrl = req.query.url
	if (!targetUrl || typeof targetUrl !== 'string' || !isValidPublicHttpUrl(targetUrl)) {
		return res.status(400).send('Invalid or missing url parameter')
	}

	const controller = new AbortController()
	let clientDisconnected = false
	const abortUpstream = () => {
		clientDisconnected = true
		if (!controller.signal.aborted) {
			try {
				controller.abort()
			} catch {}
		}
	}

	req.on('aborted', abortUpstream)
	res.on('close', () => {
		if (!res.writableEnded) abortUpstream()
	})

	try {
		const upstream = await openUpstreamAudio(targetUrl, controller.signal)
		if (clientDisconnected || res.writableEnded) {
			if (upstream.kind === 'socket' && !upstream.socket.destroyed) {
				upstream.socket.destroy()
			} else if (upstream.kind === 'fetch' && upstream.response?.body) {
				upstream.response.body.cancel().catch(() => {})
			}
			return
		}

		if (upstream.kind === 'http-error') {
			return res.status(upstream.status || 502).send('Stream source error')
		}

		if (upstream.kind === 'buffer') {
			res.setHeader('Content-Type', upstream.contentType || 'audio/mpegurl')
			res.setHeader('Cache-Control', 'no-store')
			return res.send(upstream.buffer)
		}

		const disableStreamTimeouts = () => {
			try {
				req.setTimeout(0)
			} catch {}
			try {
				res.setTimeout(0)
			} catch {}
			if (res.socket && !res.socket.destroyed) {
				try {
					res.socket.setTimeout(0)
					res.socket.setNoDelay(true)
					res.socket.setKeepAlive(true, 15000)
				} catch {}
			}
		}

		if (upstream.kind === 'socket') {
			const { socket, initialChunk, contentType } = upstream
			disableStreamTimeouts()
			try {
				socket.setTimeout(0)
				socket.setKeepAlive(true, 15000)
				socket.setNoDelay(true)
			} catch {}
			res.status(200)
			res.setHeader('Content-Type', contentType || 'audio/mpeg')
			res.setHeader('Cache-Control', 'no-store, no-transform')
			res.setHeader('X-Accel-Buffering', 'no')
			res.setHeader('Connection', 'keep-alive')
			res.flushHeaders()
			const destroySocket = () => {
				if (!socket.destroyed) {
					try {
						socket.destroy()
					} catch {}
				}
			}
			res.on('close', () => {
				if (!res.writableEnded) destroySocket()
			})
			res.on('error', destroySocket)
			socket.on('error', () => {
				if (!res.writableEnded) {
					try {
						res.end()
					} catch {}
				}
			})
			if (initialChunk && initialChunk.length > 0 && !res.writableEnded) {
				res.write(initialChunk)
			}
			socket.pipe(res)
			return
		}

		const { response, contentType } = upstream
		disableStreamTimeouts()
		res.setHeader('Content-Type', contentType || 'audio/mpeg')
		res.setHeader('Cache-Control', 'no-store, no-transform')
		res.setHeader('X-Accel-Buffering', 'no')
		res.setHeader('Connection', 'keep-alive')
		if (
			response.status === 206 &&
			response.headers.get('content-length')
		) {
			res.setHeader('Content-Length', response.headers.get('content-length'))
		}
		res.flushHeaders()

		if (!response.body) {
			return res.status(500).send('Empty stream body')
		}

		const nodeStream = Readable.fromWeb(response.body)
		const cleanupNodeStream = () => {
			abortUpstream()
			if (!nodeStream.destroyed) {
				try {
					nodeStream.destroy()
				} catch {}
			}
		}
		res.on('close', () => {
			if (!res.writableEnded) cleanupNodeStream()
		})
		res.on('error', cleanupNodeStream)
		nodeStream.on('error', () => {
			if (!res.writableEnded) {
				try {
					res.end()
				} catch {}
			}
		})
		nodeStream.pipe(res)
	} catch (err) {
		if (!clientDisconnected && !res.headersSent) {
			res.status(502).send(`Stream proxy failed: ${err.message}`)
		}
	}
})

// Stream health verification endpoint
app.get(['/api/check-stream', '/check-stream'], async (req, res) => {
	const targetUrl = req.query.url
	if (!targetUrl || typeof targetUrl !== 'string' || !isValidPublicHttpUrl(targetUrl)) {
		return res.status(400).json({ ok: false, error: 'Invalid or missing url parameter' })
	}
	const timeoutSignal = AbortSignal.timeout(5500)
	try {
		const upstream = await openUpstreamAudio(targetUrl, timeoutSignal)
		if (upstream.kind === 'socket') {
			if (!upstream.socket.destroyed) upstream.socket.destroy()
			return res.json({
				ok: !upstream.contentType.includes('text/html'),
				status: upstream.statusCode || 200,
				contentType: upstream.contentType,
				finalUrl: upstream.finalUrl,
			})
		}
		if (upstream.kind === 'fetch') {
			if (upstream.response?.body) {
				await upstream.response.body.cancel().catch(() => {})
			}
			const ct = upstream.contentType || ''
			return res.json({
				ok: !ct.includes('text/html'),
				status: upstream.response.status,
				contentType: ct,
				finalUrl: upstream.finalUrl,
			})
		}
		if (upstream.kind === 'buffer') {
			return res.json({
				ok: true,
				status: 200,
				contentType: upstream.contentType,
				finalUrl: upstream.finalUrl,
			})
		}
		return res.json({
			ok: false,
			status: upstream.status || 0,
			finalUrl: upstream.finalUrl || targetUrl,
		})
	} catch (err) {
		res.json({ ok: false, status: 0, error: err.message })
	}
})

// In-memory cache for live track metadata (8 seconds TTL)
const trackMetadataCache = new Map()
const TRACK_METADATA_TTL_MS = 8 * 1000

function cleanTrackTitle(title) {
	if (!title || typeof title !== 'string') return ''
	let clean = title.replace(/\0/g, '').trim()
	clean = clean.replace(/^['"\s]+|['"\s]+$/g, '')
	if (
		!clean ||
		clean.toLowerCase() === 'unknown' ||
		clean.toLowerCase() === 'undefined' ||
		clean === '-' ||
		clean === '---'
	) {
		return ''
	}
	return clean
}

async function fetchLiveTrackInfo(streamUrl) {
	if (!streamUrl) return null

	// Radio Record channels live track lookup
	if (
		streamUrl.includes('radiorecord') ||
		streamUrl.includes('rr_main') ||
		streamUrl.includes('record')
	) {
		try {
			const recordRes = await fetch(
				'https://www.radiorecord.ru/api/stations/now',
				{
					headers: { 'User-Agent': 'Mozilla/5.0 VibeCast/1.0' },
					signal: AbortSignal.timeout(2500),
				},
			)
			if (recordRes.ok) {
				const data = await recordRes.json()
				if (data && Array.isArray(data.result)) {
					const urlLower = streamUrl.toLowerCase()
					const matchedChannel = data.result.find(item => {
						if (!item) return false
						if (item.prefix && urlLower.includes(item.prefix.toLowerCase())) {
							return true
						}
						if (
							urlLower.includes('rr_main') &&
							(item.id === 15016 || item.prefix === 'record')
						) {
							return true
						}
						return false
					})
					const targetItem =
						matchedChannel ||
						(urlLower.includes('rr_main') ||
						urlLower.includes('rr_320') ||
						urlLower.includes('rr_128') ||
						urlLower.includes('record') ||
						urlLower.includes('radiorecord')
							? data.result[0]
							: null)
					if (targetItem && targetItem.track) {
						const artist = cleanTrackTitle(targetItem.track.artist)
						const song = cleanTrackTitle(targetItem.track.song)
						if (artist && song) {
							return {
								success: true,
								title: `${artist} - ${song}`,
								artist,
								song,
								source: 'radiorecord',
							}
						} else if (song) {
							return {
								success: true,
								title: song,
								artist: '',
								song,
								source: 'radiorecord',
							}
						}
					}
				}
			}
		} catch {
			// Fallback to direct ICY inspection
		}
	}

	// Icecast status-json.xsl fast check
	try {
		const u = new URL(streamUrl)
		const statusUrl = `${u.protocol}//${u.host}/status-json.xsl`
		const statusRes = await fetch(statusUrl, {
			headers: { 'User-Agent': 'Mozilla/5.0 VibeCast/1.0', Accept: 'application/json' },
			signal: AbortSignal.timeout(1800),
		})
		if (statusRes.ok) {
			const data = await statusRes.json()
			if (data && data.icestats && data.icestats.source) {
				const sources = Array.isArray(data.icestats.source)
					? data.icestats.source
					: [data.icestats.source]
				const match =
					sources.find(s => s && s.listenurl && s.listenurl.includes(u.pathname)) ||
					sources[0]
				if (match && match.title && match.title.trim()) {
					const cleanTitle = cleanTrackTitle(match.title)
					if (cleanTitle) {
						return {
							success: true,
							title: cleanTitle,
							stationName: match.server_name || '',
							genre: match.genre || '',
							source: 'icecast-json',
						}
					}
				}
			}
		}
	} catch {
		// proceed to direct ICY stream probe
	}

	// Universal ICY metadata inspection
	const controller = new AbortController()
	const timeout = setTimeout(() => controller.abort(), 4500)
	try {
		const upstream = await fetch(streamUrl, {
			headers: {
				'Icy-MetaData': '1',
				'User-Agent':
					'Mozilla/5.0 (Windows NT 10.0; Win64; x64) VibeCast/1.0',
				Accept: '*/*',
			},
			redirect: 'follow',
			signal: controller.signal,
		})

		const metaint = parseInt(upstream.headers.get('icy-metaint') || '0', 10)
		const icyName = cleanTrackTitle(upstream.headers.get('icy-name') || '')
		const icyGenre = upstream.headers.get('icy-genre') || ''
		const icyDescription = cleanTrackTitle(
			upstream.headers.get('icy-description') || '',
		)

		if (metaint > 0 && upstream.body) {
			const reader = upstream.body.getReader()
			let buffer = Buffer.alloc(0)
			let offset = 0
			let foundTitle = ''
			const maxBytes = Math.min(metaint * 3 + 4096, 65536)

			while (buffer.length < maxBytes) {
				const { done, value } = await reader.read()
				if (done || !value) break
				buffer = Buffer.concat([buffer, Buffer.from(value)])

				while (offset + metaint < buffer.length) {
					offset += metaint
					const metaLen = buffer[offset] * 16
					offset += 1
					if (metaLen > 0) {
						if (offset + metaLen <= buffer.length) {
							const metaBytes = buffer.slice(offset, offset + metaLen)
							offset += metaLen
							let metaStr = ''
							try {
								metaStr = new TextDecoder('utf-8').decode(metaBytes)
							} catch {
								metaStr = metaBytes.toString('latin1')
							}
							const m =
								metaStr.match(/StreamTitle=['"]([^'"]*)['"]/i) ||
								metaStr.match(/StreamTitle=([^;]+)/i)
							if (m && m[1] && m[1].trim()) {
								foundTitle = cleanTrackTitle(m[1])
								break
							}
						} else {
							break
						}
					}
					if (foundTitle) break
				}
				if (foundTitle) break
			}

			try {
				await reader.cancel()
			} catch {}
			controller.abort()

			if (foundTitle) {
				return {
					success: true,
					title: foundTitle,
					stationName: icyName,
					genre: icyGenre,
					description: icyDescription,
					source: 'icy',
				}
			}
		} else {
			try {
				await upstream.body?.cancel()
			} catch {}
			controller.abort()
		}

		if (icyName || icyDescription) {
			return {
				success: true,
				title: '',
				stationName: icyName,
				genre: icyGenre,
				description: icyDescription,
				source: 'icy-header',
			}
		}
	} catch {
		// ignore
	} finally {
		clearTimeout(timeout)
	}

	return null
}

// Track Information / ICY Stream Metadata endpoint
app.get(['/api/track-info', '/track-info'], async (req, res) => {
	const streamUrl = req.query.url
	if (!streamUrl || typeof streamUrl !== 'string') {
		return res
			.status(400)
			.json({ success: false, error: 'Missing url parameter' })
	}

	const cached = trackMetadataCache.get(streamUrl)
	if (cached && Date.now() - cached.timestamp < TRACK_METADATA_TTL_MS) {
		res.setHeader('X-Cache', 'HIT')
		return res.json(cached.data)
	}

	const trackData = await fetchLiveTrackInfo(streamUrl)
	if (trackData) {
		trackMetadataCache.set(streamUrl, {
			timestamp: Date.now(),
			data: trackData,
		})
		res.setHeader('X-Cache', 'MISS')
		return res.json(trackData)
	}

	return res.json({ success: false, title: '' })
})

// Station Logo Proxy to prevent Mixed Content (HTTP on HTTPS) and CORS issues
app.get(['/api/proxy-image', '/proxy-image'], async (req, res) => {
	const imageUrl = req.query.url
	if (!imageUrl || typeof imageUrl !== 'string' || !isValidPublicHttpUrl(imageUrl)) {
		return res.status(400).send('Invalid or missing url parameter')
	}

	const controller = new AbortController()
	const timeoutId = setTimeout(() => {
		try {
			controller.abort()
		} catch {}
	}, 6000)

	res.on('close', () => {
		if (!res.writableEnded) {
			try {
				controller.abort()
			} catch {}
		}
	})

	try {
		const response = await fetch(imageUrl, {
			headers: {
				'User-Agent': BROWSER_STREAM_UA,
				Accept:
					'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
			},
			signal: controller.signal,
		})

		if (!response.ok) {
			if (response.body) await response.body.cancel().catch(() => {})
			return res.status(response.status).send('Image source error')
		}

		const contentType = response.headers.get('content-type') || 'image/jpeg'
		res.setHeader('Content-Type', contentType)
		res.setHeader('Cache-Control', 'public, max-age=86400')

		if (response.body) {
			const imgStream = Readable.fromWeb(response.body)
			res.on('close', () => {
				if (!res.writableEnded && !imgStream.destroyed) {
					try {
						imgStream.destroy()
					} catch {}
				}
			})
			imgStream.on('error', () => {
				if (!res.writableEnded) {
					try {
						res.end()
					} catch {}
				}
			})
			imgStream.pipe(res)
		} else {
			res.status(500).send('Empty image body')
		}
	} catch (err) {
		if (!res.headersSent) {
			res.status(500).send(`Image proxy failed: ${err.message}`)
		}
	} finally {
		clearTimeout(timeoutId)
	}
})

// Live YouTube Music Broadcasts (dynamic search with embeddability verification)
const YT_LIVE_CATEGORIES = {
	lofi: {
		label: 'Lo-Fi',
		queries: ['lofi hip hop radio live 24/7', 'chillhop beats radio live 24/7'],
		match: /lo-?fi|chillhop|beats|study|cozy|sleep/i,
		exclude: /\b(news|sports|gaming|podcast)\b/i,
	},
	future_garage: {
		label: 'Future Garage',
		queries: ['future garage radio live 24/7', 'chillstep ambient garage live'],
		match: /future\s*garage|chillstep|burial|garage|cyber|night|focus|work/i,
		exclude: /\b(jazz|swing|1940s|1930s|bossa|piano\s*cafe|news)\b/i,
	},
	deep_house: {
		label: 'Deep House',
		queries: ['deep house radio live 24/7', 'melodic deep house live stream 24/7'],
		match: /deep\s*house|melodic\s*house|organic\s*house|house\s*radio|vocal\s*deep/i,
		exclude: /\b(jazz|swing|1940s|news)\b/i,
	},
	chill: {
		label: 'Chillout',
		queries: ['chillout lounge downtempo radio live 24/7'],
		match: /chill|lounge|downtempo|balearic|sunset|relax/i,
		exclude: /\b(news|sports|gaming)\b/i,
	},
	ambient: {
		label: 'Ambient',
		queries: ['space ambient music live 24/7', 'dark ambient drone live stream'],
		match: /ambient|space|drone|cosmic|interstellar|sci-?fi|ethereal|soundscape|meditation|atmospheric/i,
		exclude: /\b(jazz|swing|1940s|1930s|noir|bossa|soul|r&b|cafe)\b/i,
	},
	jazz: {
		label: 'Jazz',
		queries: ['relaxing jazz radio live 24/7', 'smooth jazz lounge live 24/7'],
		match: /jazz|bossa|swing|piano|saxophone|cafe/i,
		exclude: /\b(techno|metal|news)\b/i,
	},
	synthwave: {
		label: 'Synthwave',
		queries: ['synthwave radio live 24/7', 'retrowave nightride fm live'],
		match: /synthwave|retrowave|chillsynth|vaporwave|outrun|cyberpunk|80s|nightride/i,
		exclude: /\b(jazz|news)\b/i,
	},
}

const ytLiveCache = new Map()
const YT_CACHE_TTL_MS = 15 * 60 * 1000

function parseViewerCount(text) {
	if (!text) return 0
	const clean = String(text).replace(/[\s,\u00a0]/g, '')
	const numMatch = clean.match(/(\d+(?:\.\d+)?)([kKmM]?)/)
	if (!numMatch) return 0
	let num = parseFloat(numMatch[1])
	if (!Number.isFinite(num)) return 0
	const suffix = (numMatch[2] || '').toLowerCase()
	if (suffix === 'k') num *= 1000
	if (suffix === 'm') num *= 1000000
	return Math.round(num)
}

function formatViewerBadge(count) {
	if (!count || count <= 0) return ''
	if (count >= 1000) {
		const k = count / 1000
		return `${k >= 10 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')}K`
	}
	return String(count)
}

async function fetchYouTubeLiveCandidates(query, signal) {
	const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgJAAQ%3D%3D`
	const response = await fetch(searchUrl, {
		headers: {
			'User-Agent': BROWSER_STREAM_UA,
			'Accept-Language': 'en-US,en;q=0.9',
		},
		signal,
	})
	if (!response.ok) {
		throw new Error(`YouTube search HTTP ${response.status}`)
	}
	const html = await response.text()
	const match = html.match(/var ytInitialData = (\{.+?\});<\/script>/)
	if (!match) return []

	let data
	try {
		data = JSON.parse(match[1])
	} catch {
		return []
	}

	const contents =
		data?.contents?.twoColumnSearchResultsRenderer?.primaryContents
			?.sectionListRenderer?.contents || []
	const results = []

	for (const sec of contents) {
		const items = sec?.itemSectionRenderer?.contents || []
		for (const item of items) {
			const vr = item?.videoRenderer
			if (!vr || !vr.videoId || !/^[a-zA-Z0-9_-]{11}$/.test(vr.videoId)) continue

			const badges = (vr.badges || [])
				.map(b => b?.metadataBadgeRenderer?.label || '')
				.join(' ')
			const thumbOverlays = JSON.stringify(vr.thumbnailOverlays || '')
			const isLive =
				/LIVE/i.test(badges) ||
				/"style":"LIVE"/i.test(thumbOverlays) ||
				!vr.lengthText
			if (!isLive) continue

			const title = (vr.title?.runs || []).map(r => r.text).join('').trim()
			const channel = (vr.ownerText?.runs || []).map(r => r.text).join('').trim()
			if (!title) continue

			const viewersRaw =
				(vr.viewCountText?.runs || []).map(r => r.text).join('').trim() ||
				vr.shortViewCountText?.simpleText ||
				''
			const viewers = parseViewerCount(viewersRaw)

			const thumbs = vr.thumbnail?.thumbnails || []
			const bestThumb =
				thumbs.length > 0
					? thumbs[thumbs.length - 1].url
					: `https://i.ytimg.com/vi/${vr.videoId}/hqdefault.jpg`
			const safeThumb = isValidPublicHttpUrl(bestThumb)
				? bestThumb
				: `https://i.ytimg.com/vi/${vr.videoId}/hqdefault.jpg`

			results.push({
				id: vr.videoId,
				title,
				channel: channel || 'YouTube Live',
				thumbnail: safeThumb,
				viewers,
				viewersLabel: formatViewerBadge(viewers),
				url: `https://www.youtube.com/watch?v=${vr.videoId}`,
			})
		}
	}

	return results
}

async function isYouTubeVideoEmbeddable(videoId, signal) {
	try {
		const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(
			`https://www.youtube.com/watch?v=${videoId}`,
		)}&format=json`
		const resp = await fetch(url, {
			headers: { 'User-Agent': BROWSER_STREAM_UA },
			signal,
		})
		return resp.ok
	} catch {
		return false
	}
}

app.get(['/api/youtube-live', '/youtube-live'], async (req, res) => {
	const customQuery = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : ''
	const rawCategory = String(req.query.category || 'lofi').toLowerCase()
	const category = Object.prototype.hasOwnProperty.call(YT_LIVE_CATEGORIES, rawCategory)
		? rawCategory
		: 'lofi'

	const cacheKey = customQuery ? `q:${customQuery.toLowerCase()}` : `cat:${category}`
	const cached = ytLiveCache.get(cacheKey)
	if (cached && Date.now() - cached.ts < YT_CACHE_TTL_MS) {
		res.setHeader('Cache-Control', 'public, max-age=180')
		return res.json({ category, query: customQuery, streams: cached.streams })
	}

	const catCfg = YT_LIVE_CATEGORIES[category]
	const queries = customQuery
		? [`${customQuery} music live`, customQuery]
		: catCfg.queries

	const controller = new AbortController()
	const timeoutId = setTimeout(() => {
		try {
			controller.abort()
		} catch {}
	}, 12000)

	try {
		const settled = await Promise.allSettled(
			queries.map(q => fetchYouTubeLiveCandidates(q, controller.signal)),
		)
		const seen = new Set()
		let merged = []
		for (const s of settled) {
			if (s.status !== 'fulfilled') continue
			for (const item of s.value) {
				if (seen.has(item.id)) continue
				seen.add(item.id)
				merged.push(item)
			}
		}

		// Filter & rank by genre relevance before live viewer count
		if (!customQuery && catCfg) {
			const withoutExcluded = merged.filter(
				item => !catCfg.exclude.test(`${item.title} ${item.channel}`),
			)
			if (withoutExcluded.length >= 6) merged = withoutExcluded
			merged.sort((a, b) => {
				const relA = catCfg.match.test(`${a.title} ${a.channel}`) ? 1 : 0
				const relB = catCfg.match.test(`${b.title} ${b.channel}`) ? 1 : 0
				if (category === 'future_garage') {
					const exactA = /future\s*garage|chillstep/i.test(`${a.title} ${a.channel}`) ? 2 : relA
					const exactB = /future\s*garage|chillstep/i.test(`${b.title} ${b.channel}`) ? 2 : relB
					if (exactB !== exactA) return exactB - exactA
				} else if (relB !== relA) {
					return relB - relA
				}
				return (b.viewers || 0) - (a.viewers || 0)
			})
		} else {
			merged.sort((a, b) => (b.viewers || 0) - (a.viewers || 0))
		}

		const pool = merged.slice(0, 26)

		// Verify embeddability in parallel via oEmbed so unplayable streams are filtered out
		const embedChecks = await Promise.all(
			pool.map(async item => ({
				item,
				embeddable: await isYouTubeVideoEmbeddable(item.id, controller.signal),
			})),
		)

		const streams = embedChecks
			.filter(x => x.embeddable)
			.map(x => ({ ...x.item, category }))
			.slice(0, 20)

		ytLiveCache.set(cacheKey, { ts: Date.now(), streams })
		res.setHeader('Cache-Control', 'public, max-age=180')
		return res.json({ category, query: customQuery, streams })
	} catch (err) {
		return res.status(502).json({ error: `Failed to load YouTube streams: ${err.message}` })
	} finally {
		clearTimeout(timeoutId)
	}
})

// Serve static assets with efficient caching headers for PageSpeed
const staticAssetHeaders = (res, filePath) => {
	if (/\.(html|js|css)$/i.test(filePath)) {
		res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
	} else if (/\.(png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(filePath)) {
		res.setHeader('Cache-Control', 'public, max-age=604800, immutable')
	} else {
		res.setHeader('Cache-Control', 'public, max-age=86400')
	}
}
app.use(express.static(path.join(projectRoot, 'www'), { setHeaders: staticAssetHeaders }))
app.use('/assets', express.static(path.join(projectRoot, 'assets'), { maxAge: '7d', immutable: true }))
app.use(express.static(projectRoot, { setHeaders: staticAssetHeaders }))

// Legacy asset aliases for root icon requests
app.get('/favicon.ico', (req, res) =>
	res.sendFile(path.join(projectRoot, 'assets/icons/favicon-32.png')),
)
app.get('/favicon.svg', (req, res) =>
	res.sendFile(path.join(projectRoot, 'assets/icons/favicon.svg')),
)
app.get('/apple-touch-icon.png', (req, res) =>
	res.sendFile(path.join(projectRoot, 'assets/icons/apple-touch-icon.png')),
)
app.get('/icon.png', (req, res) =>
	res.sendFile(path.join(projectRoot, 'assets/icons/icon.png')),
)
app.get('/icon.jpg', (req, res) =>
	res.sendFile(path.join(projectRoot, 'assets/icons/icon.jpg')),
)
app.get('/logo.jpg', (req, res) =>
	res.sendFile(path.join(projectRoot, 'assets/icons/logo.jpg')),
)

// SPA fallback to index.html for navigation requests only
app.get('*', (req, res) => {
	if (
		req.path.endsWith('.js') ||
		req.path.endsWith('.css') ||
		req.path.endsWith('.png') ||
		req.path.endsWith('.jpg') ||
		req.path.endsWith('.svg') ||
		req.path.endsWith('.ico') ||
		req.path.endsWith('.json') ||
		req.path.endsWith('.woff') ||
		req.path.endsWith('.woff2')
	) {
		return res.status(404).send('Not found')
	}
	res.sendFile(path.join(projectRoot, 'index.html'))
})

if (!process.env.VERCEL) {
	const server = app.listen(PORT, HOST, () => {
		console.log(`Vibe-Cast Radio server running on http://${HOST}:${PORT}`)
		if (!process.env.AWS_LAMBDA_FUNCTION_NAME) {
			setTimeout(() => {
				try {
					syncWww()
				} catch (e) {
					console.warn('Initial sync notice:', e.message)
				}
			}, 100)
		}
		setTimeout(preWarmRadioCache, 1000)
	})
	// Prevent Node.js default 5-minute requestTimeout from dropping long-running radio streams
	server.requestTimeout = 0
	server.keepAliveTimeout = 65000
	server.headersTimeout = 66000
}

export default app
