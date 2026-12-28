const audio = document.getElementById('audio-element')
const playlist = document.getElementById('playlist')
const loader = document.getElementById('loader')
const volumeSlider = document.getElementById('volume-slider')
const volumeLabel = document.getElementById('volume-label')
const miniPlayer = document.getElementById('mini-player')
const miniPlayBtn = document.getElementById('mini-play-btn')
const mainPlayBtn = document.getElementById('main-play-btn')
const mainPlayTrigger = document.getElementById('main-play-trigger')
const mainPrevBtn = document.getElementById('main-prev-btn')
const mainNextBtn = document.getElementById('main-next-btn')
const miniPrevBtn = document.getElementById('mini-prev-btn')
const miniNextBtn = document.getElementById('mini-next-btn')
const miniLogo = document.getElementById('mini-logo')
const miniName = document.getElementById('mini-name')
const miniGenre = document.getElementById('mini-genre')
const miniInfoTrigger = document.getElementById('mini-info-trigger')
const mainLogo = document.getElementById('main-logo')
const mainName = document.getElementById('main-name')
const mainGenre = document.getElementById('main-genre')
const genreMarqueeContainer = document.getElementById('genre-marquee-container')
const appWrapper = document.getElementById('app-wrapper')
const backToListBtn = document.getElementById('back-to-list-btn')
const openPlayerBtn = document.getElementById('open-player-btn')
const moodBanner = document.getElementById('mood-banner')
const bannerStatus = document.getElementById('banner-status')
const bannerStationName = document.getElementById('banner-station-name')
const bannerPlayBtn = document.getElementById('banner-play-btn')
const bannerPlayIcon = document.getElementById('banner-play-icon')
const streamStatusIcon = document.getElementById('stream-status-icon')
const bannerQuality = document.getElementById('banner-quality')
const bannerClicks = document.getElementById('banner-clicks')
const bannerActions = document.getElementById('banner-actions')
const bannerLikeBtn = document.getElementById('banner-like-btn')
const bannerShareBtn = document.getElementById('banner-share-btn')
const mainHeartBtn = document.getElementById('main-heart-btn')
const mainHeartIcon = document.getElementById('main-heart-icon')
const mainEqBtn = document.getElementById('main-eq-btn')
const mainTimerBtn = document.getElementById('main-timer-btn')
const timerPopup = document.getElementById('timer-popup')
const closeTimerPopup = document.getElementById('close-timer-popup')
const timerStatusText = document.getElementById('timer-status-text')
const timerBadge = document.getElementById('timer-badge')
const timerOptionButtons = document.querySelectorAll('.timer-opt-btn')
const canvas = document.getElementById('visualizer')
const ctx = canvas.getContext('2d')
const liveDot = document.getElementById('live-dot')
const broadcastDot = document.getElementById('broadcast-dot')
const tabButtons = document.querySelectorAll('.tab-btn')
const themeToggleBtn = document.getElementById('theme-toggle-btn')
const themeIcon = document.getElementById('theme-icon')
const desktopBgOverlay = document.getElementById('desktop-bg-overlay')
const playerBgCover = document.getElementById('player-bg-cover')
const miniListenersContainer = document.getElementById('mini-listeners')

if (typeof window !== 'undefined' && (window.cordova || window.Cordova)) {
	document.body.classList.add('is-cordova')
}

let isPlaying = false
let currentActiveStation = null
let currentGenreVibe = 'lofi'
let sleepTimerInterval = null
let sleepTimerTimeout = null
let sleepTimeRemaining = 0
let userTargetVolume = 0.5
let likedStations = new Set()

try {
	const storedFavs = localStorage.getItem('radio_favorites')
	if (storedFavs) {
		likedStations = new Set(JSON.parse(storedFavs))
	}
} catch (e) {
	console.warn(
		'Ошибка чтения radio_favorites из localStorage, данные сброшены:',
		e.message,
	)
	likedStations = new Set()
}

function isExcludedStation(station) {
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
			(name.includes('радио') || name.includes('radio') || name.includes('fm') || name.includes('фм')))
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

function sanitizeStationData(station) {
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

const RECENT_STATIONS_STORAGE_KEY = 'vibe_recent_stations'
const MAX_RECENT_STATIONS = 10
let recentStations = []

try {
	const rawRecent = localStorage.getItem(RECENT_STATIONS_STORAGE_KEY)
	if (rawRecent) {
		const parsedRecent = JSON.parse(rawRecent)
		if (Array.isArray(parsedRecent)) {
			recentStations = parsedRecent
				.filter(s => !isExcludedStation(s))
				.map(sanitizeStationData)
		}
	}
} catch (e) {
	console.warn('Ошибка чтения недавних станций из localStorage:', e.message)
	recentStations = []
}

let currentStationsList = []
let currentStationIndex = -1
let currentActiveGenre = 'lofi'
let currentSortMode = 'popular' // 'popular' | 'name' | 'bitrate'
try {
	const savedSortMode = localStorage.getItem('vibe_sort_mode')
	if (savedSortMode && ['popular', 'name', 'bitrate'].includes(savedSortMode)) {
		currentSortMode = savedSortMode
	}
} catch (e) {}

function sortStations(stations, mode) {
	if (!stations || !Array.isArray(stations)) return []
	const list = [...stations]
	if (mode === 'name') {
		list.sort((a, b) => {
			const nameA = (a.name || '').trim()
			const nameB = (b.name || '').trim()
			return nameA.localeCompare(nameB, undefined, {
				sensitivity: 'base',
				numeric: true,
			})
		})
	} else if (mode === 'bitrate') {
		list.sort((a, b) => {
			const bitA = Number(a.bitrate) || 0
			const bitB = Number(b.bitrate) || 0
			if (bitB !== bitA) return bitB - bitA
			return (Number(b.clickcount) || 0) - (Number(a.clickcount) || 0)
		})
	} else {
		// 'popular'
		list.sort((a, b) => {
			const clicksA = Number(a.clickcount) || 0
			const clicksB = Number(b.clickcount) || 0
			if (clicksB !== clicksA) return clicksB - clicksA
			return (a.name || '').localeCompare(b.name || '', undefined, {
				sensitivity: 'base',
				numeric: true,
			})
		})
	}
	return list
}
let audioContext = null
let analyser = null
let dataArray = null
let source = null
let animationFrameId = null
let autoSwitchTimeout = null
let errorNextTimeout = null
let stallRecoveryTimeout = null
let reconnectTimeout = null
let stabilityResetTimeout = null
const MAX_RECONNECT_ATTEMPTS = 5
const RECONNECT_BACKOFF_MS = [900, 1800, 3000, 4500, 6000]
let cachedThemeAccentHex = '#f7a1b8'
let cachedThemeAccentRgb = '247, 161, 184'
let activeSelectionId = 0
let currentAttemptUrl = ''
let userPausedManually = false
let isSwitching = false
let pausedAtTimestamp = 0
let lastLockTrackSwitchAt = 0
let isTabsMaskUpdatePending = false
let eqFilters = []
const eqFrequencies = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]
let currentEqPreset = 'Flat'

const eqPresets = {
	Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	'Bass+': [6, 5, 4, 2, 0, 0, -1, -1, -2, -2],
	'Deep Bass': [9, 7, 5, 2, -1, -1, -2, -2, -1, -1],
	'Lo-Fi': [4, 4, 3, 2, 0, -1, -2, -3, -5, -6],
	Vinyl: [3, 3, 2, 2, 1, 0, -1, -2, -3, -4],
	Night: [3, 3, 2, 1, 0, -1, -2, -2, -3, -3],
	Chill: [3, 3, 2, 1, 0, 0, 1, 1, 2, 2],
	Jazz: [3, 2, 1, 2, 0, -1, 0, 2, 3, 3],
	Ambient: [2, 2, 1, 0, -1, -1, 1, 2, 3, 4],
	Vocal: [-3, -2, -1, 0, 2, 4, 4, 3, 1, 0],
	Techno: [6, 5, 3, 1, -1, -1, 1, 3, 4, 4],
	Clear: [0, 1, 1, 1, 0, 1, 2, 3, 4, 5],
}

const eqPresetDescriptions = {
	Flat: 'Сбалансированный звук',
	'Bass+': 'Усиленные низкие частоты',
	'Deep Bass': 'Глубокий саб-бас',
	'Lo-Fi': 'Тёплое винтажное звучание',
	Vinyl: 'Мягкий аналоговый характер',
	Night: 'Тихий и комфортный на ночь',
	Chill: 'Мягкая и воздушная подача',
	Jazz: 'Объёмные инструменты',
	Ambient: 'Широкая атмосфера',
	Vocal: 'Чёткий голос и середина',
	Techno: 'Клубный драйв и ритм',
	Clear: 'Чистые высокие частоты',
	Custom: 'Пользовательская настройка',
}

let lastFrameTime = 0
const fpsInterval = 1000 / 35
const genresCache = {}
let dragSourceElement = null
let lastMarqueeText = ''

// Конфигурация удалённого API для мобильного APK (Cordova / VoltBuilder / Capacitor)
const VIBE_REMOTE_CLOUD_URL =
	'https://ais-pre-xkcdk3qd4qfm4ut6y4u657-460832863157.us-east1.run.app'

function getRemoteBackendHost() {
	try {
		const saved = localStorage.getItem('vibe_backend_url')
		if (saved && saved.startsWith('http')) return saved.replace(/\/+$/, '')
	} catch {}

	if (typeof window !== 'undefined' && window.VIBE_BACKEND_URL) {
		return window.VIBE_BACKEND_URL.replace(/\/+$/, '')
	}

	return VIBE_REMOTE_CLOUD_URL
}

function isMobileAppEnvironment() {
	if (typeof window === 'undefined') return false
	if (window.cordova || window.Capacitor) return true
	if (window.location.protocol === 'file:') return true
	if (window.location.protocol.startsWith('capacitor')) return true
	if (
		(window.location.hostname === 'localhost' ||
			window.location.hostname === '127.0.0.1') &&
		(window.location.port === '' ||
			window.location.port === '80' ||
			window.location.port === '443')
	) {
		return true
	}
	return false
}

function getAppApiUrl(subpath) {
	const clean = subpath.startsWith('/') ? subpath : `/${subpath}`
	if (isMobileAppEnvironment()) {
		return `${getRemoteBackendHost()}${clean}`
	}
	if (
		window.location &&
		window.location.origin &&
		window.location.origin.startsWith('http') &&
		!window.location.origin.includes('file://')
	) {
		return `${window.location.origin}${clean}`
	}
	return `${getRemoteBackendHost()}${clean}`
}

const fallbackGenreStations = {
	lofi: [
		{
			changeuuid: 'fallback-lofi-247-1',
			stationuuid: 'fallback-lofi-247',
			name: 'Lofi 24/7 Beats',
			url: 'https://lofi.stream.laut.fm/lofi',
			url_resolved: 'https://lofi.stream.laut.fm/lofi',
			homepage: 'https://laut.fm/lofi',
			favicon: 'assets/stations/lofi_laut_fm.jpg',
			tags: 'lofi,lo-fi hip hop,chillhop,study beats',
			country: 'Germany',
			countrycode: 'DE',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 99000,
		},
		{
			changeuuid: 'fallback-lofi-box-1',
			stationuuid: 'fallback-lofi-box',
			name: 'Box Lofi Radio',
			url: 'https://play.streamafrica.net/lofiradio',
			url_resolved: 'https://play.streamafrica.net/lofiradio',
			homepage: 'https://boxradio.net',
			favicon: 'assets/stations/box_lofi.png',
			tags: 'lofi,lo-fi hip hop,chillhop',
			country: 'United Kingdom',
			countrycode: 'GB',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 95000,
		},
		{
			changeuuid: 'fallback-lofi-isekoi-1',
			stationuuid: 'fallback-lofi-isekoi',
			name: 'ISEKOI Radio | Chill Zone',
			url: 'https://public.isekoi-radio.com/listen/chill/radio.mp3',
			url_resolved: 'https://public.isekoi-radio.com/listen/chill/radio.mp3',
			homepage: 'https://isekoi-radio.com/',
			favicon: 'assets/stations/lofi_247.jpg',
			tags: 'lofi,chillhop,lo-fi hip hop',
			country: 'France',
			countrycode: 'FR',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 91000,
		},
	],
	chill: [
		{
			changeuuid: 'fallback-chill-gs-1',
			stationuuid: 'fallback-chill-groovesalad',
			name: 'SomaFM: Groove Salad',
			url: 'https://ice2.somafm.com/groovesalad-128-mp3',
			url_resolved: 'https://ice2.somafm.com/groovesalad-128-mp3',
			homepage: 'https://somafm.com/groovesalad/',
			favicon: 'https://somafm.com/img/groovesalad120.png',
			tags: 'chillout,lounge,downtempo',
			country: 'United States',
			countrycode: 'US',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 98000,
		},
		{
			changeuuid: 'fallback-chill-ibiza-1',
			stationuuid: 'fallback-chill-ibiza-lounge',
			name: '0N Radio Ibiza Chillout Lounge',
			url: 'https://0nlineradio.radioho.st/lounge-ibiza-chillout-lounge?ref=rb26',
			url_resolved: 'https://0nlineradio.radioho.st/lounge-ibiza-chillout-lounge?ref=rb26',
			homepage: 'https://ibizaxradio.com/',
			favicon: 'assets/stations/epic_lounge_ibiza.png',
			tags: 'chillout,lounge,ibiza',
			country: 'Spain',
			countrycode: 'ES',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 95000,
		},
		{
			changeuuid: 'fallback-chill-rec-1',
			stationuuid: 'custom-rec-chill',
			name: 'Record Chillout',
			url: 'https://radiorecord.hostingradio.ru/chil96.aacp',
			url_resolved: 'https://radiorecord.hostingradio.ru/chil96.aacp',
			homepage: 'https://radiorecord.ru/',
			favicon: 'assets/stations/lounge_fm.png',
			tags: 'chillout,lounge',
			country: 'Russian Federation',
			countrycode: 'RU',
			bitrate: 96,
			codec: 'AAC',
			clickcount: 94000,
		},
	],
	ambient: [
		{
			changeuuid: 'fallback-amb-dz-1',
			stationuuid: 'fallback-ambient-dronezone',
			name: 'SomaFM: Drone Zone',
			url: 'https://ice2.somafm.com/dronezone-128-mp3',
			url_resolved: 'https://ice2.somafm.com/dronezone-128-mp3',
			homepage: 'https://somafm.com/dronezone/',
			favicon: 'https://somafm.com/img/dronezone120.jpg',
			tags: 'ambient,drone,space',
			country: 'United States',
			countrycode: 'US',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 99000,
		},
		{
			changeuuid: 'fallback-amb-dso-1',
			stationuuid: 'fallback-ambient-deepspaceone',
			name: 'SomaFM: Deep Space One',
			url: 'https://ice2.somafm.com/deepspaceone-128-mp3',
			url_resolved: 'https://ice2.somafm.com/deepspaceone-128-mp3',
			homepage: 'https://somafm.com/deepspaceone/',
			favicon: 'assets/stations/ambient_space.jpg',
			tags: 'ambient,drone,space ambient',
			country: 'United States',
			countrycode: 'US',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 94000,
		},
		{
			changeuuid: 'fallback-amb-sp-1',
			stationuuid: 'fallback-ambient-sleeppill',
			name: 'Ambient Sleeping Pill',
			url: 'https://radio.stereoscenic.com/asp-h',
			url_resolved: 'https://radio.stereoscenic.com/asp-h',
			homepage: 'https://ambientsleepingpill.com/',
			favicon: 'assets/stations/ambient_sleeping_pill.png',
			tags: 'ambient,drone,sleep',
			country: 'United States',
			countrycode: 'US',
			bitrate: 256,
			codec: 'MP3',
			clickcount: 92000,
		},
	],
	deep: [
		{
			changeuuid: 'fallback-deep-rec-1',
			stationuuid: 'record-deep-ru',
			name: 'Record Deep',
			url: 'https://radiorecord.hostingradio.ru/deep96.aacp',
			url_resolved: 'https://radiorecord.hostingradio.ru/deep96.aacp',
			homepage: 'https://radiorecord.ru/',
			favicon: 'assets/stations/downtown_tulum.jpg',
			tags: 'deep house,organic house,house',
			country: 'Russian Federation',
			countrycode: 'RU',
			bitrate: 96,
			codec: 'AAC',
			clickcount: 96000,
		},
		{
			changeuuid: 'fallback-deep-ibiza-1',
			stationuuid: 'fallback-deep-pure-ibiza',
			name: 'Pure Ibiza Radio',
			url: 'https://pureibizaradio.streaming-pro.com:8002/live',
			url_resolved: 'https://pureibizaradio.streaming-pro.com:8002/live',
			homepage: 'https://pureibizaradio.com/',
			favicon: 'assets/stations/pure_ibiza.png',
			tags: 'deep house,organic house,ibiza',
			country: 'Spain',
			countrycode: 'ES',
			bitrate: 192,
			codec: 'MP3',
			clickcount: 92000,
		},
	],
	night: [
		{
			changeuuid: 'fallback-night-lush-1',
			stationuuid: 'fallback-night-lush',
			name: 'SomaFM: Lush',
			url: 'https://ice2.somafm.com/lush-128-mp3',
			url_resolved: 'https://ice2.somafm.com/lush-128-mp3',
			homepage: 'https://somafm.com/lush/',
			favicon: 'assets/stations/nts_low_key.jpg',
			tags: 'downtempo,future garage,chillout',
			country: 'United States',
			countrycode: 'US',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 96000,
		},
		{
			changeuuid: 'fallback-night-plaza-1',
			stationuuid: 'fallback-night-plaza',
			name: 'Nightwave Plaza',
			url: 'https://radio.plaza.one/mp3',
			url_resolved: 'https://radio.plaza.one/mp3',
			homepage: 'https://plaza.one/',
			favicon: 'assets/stations/nightwave_plaza.jpg',
			tags: 'downtempo,future garage,vaporwave',
			country: 'United States',
			countrycode: 'US',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 93000,
		},
		{
			changeuuid: 'fallback-night-bb-1',
			stationuuid: 'fallback-night-beatblender',
			name: 'SomaFM: Beat Blender',
			url: 'https://ice2.somafm.com/beatblender-128-mp3',
			url_resolved: 'https://ice2.somafm.com/beatblender-128-mp3',
			homepage: 'https://somafm.com/beatblender/',
			favicon: 'assets/stations/radcap_future_garage.png',
			tags: 'downtempo,future garage,night',
			country: 'United States',
			countrycode: 'US',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 90000,
		},
	],
	jazz: [
		{
			changeuuid: 'fallback-jazz-shonan-1',
			stationuuid: 'fallback-jazz-knkx',
			name: 'KNKX 88.5 Jazz',
			url: 'https://knkx-live-a.edge.audiocdn.com/6285_256k',
			url_resolved: 'https://knkx-live-a.edge.audiocdn.com/6285_256k',
			homepage: 'https://www.knkx.org/',
			favicon: 'assets/stations/knkx.png',
			tags: 'smooth jazz,jazz,jazzhop',
			country: 'United States',
			countrycode: 'US',
			bitrate: 256,
			codec: 'MP3',
			clickcount: 97000,
		},
		{
			changeuuid: 'fallback-jazz-wdcb-1',
			stationuuid: 'fallback-jazz-wdcb',
			name: 'WDCB 90.9 Public Radio Jazz',
			url: 'https://wdcb-ice.streamguys1.com/wdcb128',
			url_resolved: 'https://wdcb-ice.streamguys1.com/wdcb128',
			homepage: 'https://wdcb.org/',
			favicon: 'assets/stations/wdcb_909.jpg',
			tags: 'smooth jazz,jazz',
			country: 'United States',
			countrycode: 'US',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 94000,
		},
		{
			changeuuid: 'fallback-jazz-wwoz-1',
			stationuuid: 'fallback-jazz-wwoz',
			name: 'WWOZ 90.7 New Orleans',
			url: 'https://wwoz-sc.streamguys1.com/wwoz-hi.mp3',
			url_resolved: 'https://wwoz-sc.streamguys1.com/wwoz-hi.mp3',
			homepage: 'https://www.wwoz.org/',
			favicon: 'assets/stations/wwoz_907.jpg',
			tags: 'smooth jazz,jazz,soul',
			country: 'United States',
			countrycode: 'US',
			bitrate: 128,
			codec: 'MP3',
			clickcount: 92000,
		},
	],
}

// ЗЕРКАЛА ДЛЯ ЗАПРОСОВ: сначала быстрый серверный прокси с кэшем, затем живые официальные сервера Radio Browser
const isFileProtocol =
	typeof window !== 'undefined' &&
	window.location &&
	window.location.protocol === 'file:'
let apiMirrors = [
	!isFileProtocol && window.location && window.location.origin
		? `${window.location.origin}/api/radio`
		: '/api/radio',
	'https://de1.api.radio-browser.info',
	'https://all.api.radio-browser.info',
]

let isMirrorsInitialized = false

function animatePress(element) {
	if (!element) return
	element.classList.add('active-press')
	setTimeout(() => {
		element.classList.remove('active-press')
		if (typeof element.blur === 'function') element.blur()
	}, 150)
}

function createTimeoutSignal(ms, parentSignal = null) {
	if (typeof AbortController === 'undefined') return parentSignal || undefined
	const controller = new AbortController()
	const timer = setTimeout(() => {
		try {
			controller.abort()
		} catch (e) {}
	}, ms)
	if (parentSignal) {
		if (parentSignal.aborted) {
			clearTimeout(timer)
			try {
				controller.abort()
			} catch (e) {}
		} else if (typeof parentSignal.addEventListener === 'function') {
			parentSignal.addEventListener(
				'abort',
				() => {
					clearTimeout(timer)
					try {
						controller.abort()
					} catch (e) {}
				},
				{ once: true },
			)
		}
	}
	controller.signal.addEventListener('abort', () => clearTimeout(timer), {
		once: true,
	})
	return controller.signal
}

async function initLiveMirrors() {
	if (isMirrorsInitialized) return
	try {
		const targetUrl = 'https://all.api.radio-browser.info/json/servers'
		const response = await fetch(targetUrl, {
			signal: createTimeoutSignal(4000),
		})
		if (response.ok) {
			const servers = await response.json()
			if (servers && servers.length > 0) {
				const dynamicMirrors = servers.map(s => `https://${s.name}`)
				const localProxy = apiMirrors[0]
				apiMirrors = [
					localProxy,
					...new Set([...apiMirrors.slice(1), ...dynamicMirrors]),
				]
				isMirrorsInitialized = true
			}
		}
	} catch (e) {
		// Используются текущие проверенные зеркала
	}
}

const genreCovers = {
	LOFI: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=1200&auto=format&fit=crop&q=90',
	CHILL: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=90',
	AMBIENT: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=1200&auto=format&fit=crop&q=90',
	DEEP: 'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?w=1200&auto=format&fit=crop&q=90',
	NIGHT: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=90',
	JAZZ: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=1200&auto=format&fit=crop&q=90',
	DEFAULT: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200&auto=format&fit=crop&q=90',
}

const customStationStreams = {
	'box lofi': 'https://play.streamafrica.net/lofiradio',
	'box lofi radio': 'https://play.streamafrica.net/lofiradio',
	'box : lofi radio': 'https://play.streamafrica.net/lofiradio',
}

function getRawStationStreamUrl(station) {
	if (!station) return ''
	let raw = station._rawStreamUrl || station.url_resolved || station.url || ''
	if (raw.includes('/api/proxy-stream?url=')) {
		try {
			const parsed = new URL(raw, 'https://localhost')
			const original = parsed.searchParams.get('url')
			if (original) raw = original
		} catch {}
	}
	return raw.trim()
}

const proxyRequiredStreamKeys = ['box lofi', 'box lofi radio', 'box : lofi radio']

function resolveStationStream(station) {
	if (!station) return ''
	const nameLower = (station.name || '').toLowerCase().trim()
	const homeLower = (station.homepage || '').toLowerCase().trim()
	const rawExisting = getRawStationStreamUrl(station)
	const urlLower = rawExisting.toLowerCase()

	for (const [key, streamUrl] of Object.entries(customStationStreams)) {
		if (
			nameLower === key ||
			nameLower.startsWith(key + ' ') ||
			nameLower.endsWith(' ' + key) ||
			nameLower.includes(key) ||
			homeLower.includes(key.replace(/\s+/g, '')) ||
			urlLower.includes(key.replace(/\s+/g, ''))
		) {
			station._rawStreamUrl = streamUrl
			// Box Radio's edge redirect drops Access-Control-Allow-Origin while <audio crossorigin="anonymous"> requires it
			if (proxyRequiredStreamKeys.includes(key)) {
				return `${getAppApiUrl('/api/proxy-stream')}?url=${encodeURIComponent(streamUrl)}`
			}
			return streamUrl
		}
	}

	if (!rawExisting) return ''
	station._rawStreamUrl = rawExisting

	// Playlist URLs (.pls/.m3u) cannot be decoded directly by <audio> — unwrap via server stream proxy
	if (/\.(pls|m3u)(\?|$)|tunein-.*-pls/i.test(rawExisting)) {
		return `${getAppApiUrl('/api/proxy-stream')}?url=${encodeURIComponent(rawExisting)}`
	}

	// Preserve http:// stations without corrupting protocol to https://:
	// proxy them safely on HTTPS web pages, play directly in native Cordova/HTTP
	if (rawExisting.startsWith('http://')) {
		const isHttpsWeb =
			typeof window !== 'undefined' &&
			window.location &&
			window.location.protocol === 'https:' &&
			!isMobileAppEnvironment()
		if (isHttpsWeb) {
			return `${getAppApiUrl('/api/proxy-stream')}?url=${encodeURIComponent(rawExisting)}`
		}
		return rawExisting
	}

	return rawExisting
}

const customStationLogos = {
	"enigmatic 3 - magnetic chillout": "assets/stations/enigmatic_3.jpg",
	"enigmatic 3": "assets/stations/enigmatic_3.jpg",
	"enigmatic.su": "assets/stations/enigmatic_3.jpg",
	"radio caprice - future garage": "assets/stations/radcap_future_garage.png",
	"radcap.ru/futuregarage": "assets/stations/radcap_future_garage.png",
	"radio caprice - relaxation music": "assets/stations/radcap_relaxation.png",
	"radio caprice relaxation": "assets/stations/radcap_relaxation.png",
	"russian lounge": "assets/stations/russian_lounge.png",
	"muzdolet.com": "assets/stations/russian_lounge.png",
	"radio caprice - psybient": "assets/stations/radcap_psybient.png",
	"psychedelik ambient chill by yuman": "assets/stations/psychedelik_ambient.png",
	"psychedelik ambient chill": "assets/stations/psychedelik_ambient.png",
	"psychedelik.com/ambient": "assets/stations/psychedelik_ambient.png",
	"shonan beach fm 78.9": "assets/stations/shonan_beach_fm.png",
	"shonan beach fm": "assets/stations/shonan_beach_fm.png",
	"beachfm.co.jp": "assets/stations/shonan_beach_fm.png",
	"pure ibiza radio": "assets/stations/pure_ibiza.png",
	"pure ibiza": "assets/stations/pure_ibiza.png",
	"pureibizaradio.com": "assets/stations/pure_ibiza.png",
	"radio caprice - dub techno": "assets/stations/radcap_dub_techno.png",
	"radio caprice dub techno": "assets/stations/radcap_dub_techno.png",
	"balearic fm": "assets/stations/balearic_fm.png",
	"balearic-fm.com": "assets/stations/balearic_fm.png",
	"thegooshradio deep house": "assets/stations/thegooshradio.png",
	"thegooshradio": "assets/stations/thegooshradio.png",
	"ibiza live radio": "assets/stations/ibiza_live_radio.png",
	"ibizaliveradio.com": "assets/stations/ibiza_live_radio.png",
	"epic lounge - ibiza chillout lounge": "assets/stations/epic_lounge_ibiza.png",
	"ibiza chillout lounge": "assets/stations/epic_lounge_ibiza.png",
	"best lounge radio": "assets/stations/best_lounge.png",
	"record deep": "https://top-radio.ru/assets/image/radio/180/record.png",
	"luxury lounge": "https://lounge.luxury/img/apple-touch-icon.png",
	"laut.fm vaporwave": "assets/stations/laut_vaporwave.jpg",
	"vaporwave.stream.laut.fm": "assets/stations/laut_vaporwave.jpg",
	"ambient sleeping pill": "assets/stations/ambient_sleeping_pill.png",
	"box lofi": "assets/stations/box_lofi.png",
	"box lofi radio": "assets/stations/box_lofi.png",
	"lofi radio": "assets/stations/box_lofi.png",
	"box radio lofi": "assets/stations/box_lofi.png",
	"lofi 24/7 beats": "assets/stations/lofi_laut_fm.jpg",
	"[laut.fm] lofi": "assets/stations/lofi_laut_fm.jpg",
	"laut.fm/lofi": "assets/stations/lofi_laut_fm.jpg",
	"lofi 24/7": "assets/stations/lofi_247.jpg",
	"lofi247.com": "assets/stations/lofi_247.jpg",
	"france info (lofi)": "assets/stations/franceinfo_lofi.png",
	"franceinfo-lofi": "assets/stations/franceinfo_lofi.png",
	"moe lofi": "assets/stations/moe_lofi.jpg",
	"0nlineradio lo-fi": "assets/stations/onlineradio_lofi.png",
	"0r - lo-fi": "assets/stations/onlineradio_lofi.png",
	"epic lounge - workday lounge": "assets/stations/epic_lounge_workday.png",
	"workday lounge": "assets/stations/epic_lounge_workday.png",
	"low key - infinite mixtapes | nts": "assets/stations/nts_low_key.jpg",
	"low key - infinite mixtapes": "assets/stations/nts_low_key.jpg",
	"food and lounge": "assets/stations/food_and_lounge.jpg",
	"nia radio lo-fi": "assets/stations/nia_lofi.jpg",
	"hotmix lofi": "assets/stations/hotmix_lofi.jpg",
	"hotmix lo-fi": "assets/stations/hotmix_lofi.jpg",
	"radio caprice - lo-fi [2]": "assets/stations/radcap_lofi.jpg",
	"radio caprice - lo-fi [1]": "assets/stations/radcap_lofi.jpg",
	"radio caprice - lo-fi": "assets/stations/radcap_lofi.jpg",
	"radcap.ru/lo-fi": "assets/stations/radcap_lofi.jpg",
	"reyfm -#lofi": "assets/stations/reyfm_lofi.png",
	"reyfm - #lofi": "assets/stations/reyfm_lofi.png",
	"reyfm lofi": "assets/stations/reyfm_lofi.png",
	"radioone - lo-fi nyelvtanuló": "assets/stations/radioone_lofi.jpg",
	"radioone - lo-fi nyelvtanulo": "assets/stations/radioone_lofi.jpg",
	"radioone - lo-fi": "assets/stations/radioone_lofi.jpg",
	"journeyscapes radio": "assets/stations/journeyscapes.png",
	"journeyscapes": "assets/stations/journeyscapes.png",
	"journeyscapesradio.com": "assets/stations/journeyscapes.png",
	"traxx fm - ambient": "assets/stations/traxx_ambient.png",
	"traxx fm ambient": "assets/stations/traxx_ambient.png",
	"rain & thunderstorms sounds": "assets/stations/rain_thunderstorms.png",
	"ambiento": "assets/stations/ambiento.png",
	"ambientoradio.com": "assets/stations/ambiento.png",
	"sleepscapes |rain": "assets/stations/sleepscapes_rain.png",
	"sleepscapes | rain": "assets/stations/sleepscapes_rain.png",
	"willstare.com/sleep": "assets/stations/sleepscapes_rain.png",
	"nature radio sleep": "assets/stations/nature_radio_sleep.png",
	"natureradiosleep.weebly.com": "assets/stations/nature_radio_sleep.png",
	"costa del mar - zen": "assets/stations/costa_del_mar_zen.png",
	"costa del mar zen": "assets/stations/costa_del_mar_zen.png",
	"__lounge__ by rautemusik (rm.fm)": "assets/stations/rautemusik_lounge.png",
	"__lounge__ by rautemusik": "assets/stations/rautemusik_lounge.png",
	"lounge by rautemusik": "assets/stations/rautemusik_lounge.png",
	"rautemusik lounge": "assets/stations/rautemusik_lounge.png",
	"rm.fm/lounge": "assets/stations/rautemusik_lounge.png",
	"epic lounge - sleep & meditation": "assets/stations/epic_lounge_sleep.png",
	"nature radio rain": "assets/stations/nature_radio_rain.png",
	"nature-radio-rain": "assets/stations/nature_radio_rain.png",
	"radio dimensione relax": "assets/stations/dimensione_relax.jpg",
	"rdastation.it": "assets/stations/dimensione_relax.jpg",
	"ambient.fm": "assets/stations/ambient_fm.jpg",
	"sensual lounge radio": "assets/stations/sensual_lounge.png",
	"sensual lounge": "assets/stations/sensual_lounge.png",
	"sensual-lounge": "assets/stations/sensual_lounge.png",
	"радио кафе - radio cafe": "assets/stations/radio_cafe_ru.png",
	"радио кафе": "assets/stations/radio_cafe_ru.png",
	"radiocafe.volna.top": "assets/stations/radio_cafe_ru.png",
	"costa del mar - smooth sax": "assets/stations/costa_del_mar_sax.png",
	"costa del mar smooth sax": "assets/stations/costa_del_mar_sax.png",
	"perfectmoods – 24/7 quality lounge": "assets/stations/perfectmoods.png",
	"perfectmoods - 24/7 quality lounge": "assets/stations/perfectmoods.png",
	"perfectmoods": "assets/stations/perfectmoods.png",
	"perfectmoods.nl": "assets/stations/perfectmoods.png",
	"1.fm - costa del mar": "assets/stations/1fm_costa_del_mar.png",
	"1.fm costa del mar": "assets/stations/1fm_costa_del_mar.png",
	"adroit jazz": "https://icecast.walmradio.com:8443/jazz.jpg",
	"jazz radio": "https://www.jazzradio.fr/apple-touch-icon-120x120.png",
	"ambient space": "assets/stations/ambient_space.jpg",
	"high fi dream radio": "assets/stations/high_fi_dream.png",
	"highfidream.com": "assets/stations/high_fi_dream.png",
	"ambient on party vibe radio": "assets/stations/ambient_party_vibe.png",
	"delicious.beach - formentera lounge radio": "assets/stations/delicious_beach.svg",
	"delicious.beach": "assets/stations/delicious_beach.svg",
	"wwoz 90.7 new orleans": "assets/stations/wwoz_907.jpg",
	"wwoz 90.7": "assets/stations/wwoz_907.jpg",
	"wwoz.org": "assets/stations/wwoz_907.jpg",
	"wdcb 90.9": "assets/stations/wdcb_909.jpg",
	"wdcb.org": "assets/stations/wdcb_909.jpg",
	"smooth 105.5": "assets/stations/smooth_105_5.png",
	"smoothfm.mcot.net": "assets/stations/smooth_105_5.png",
	"радио эрмитаж": "assets/stations/radio_ermitazh.png",
	"radio ermitazh": "assets/stations/radio_ermitazh.png",
	"ocean beach radio": "assets/stations/ocean_beach_radio.png",
	"oceanbeachradio.com": "assets/stations/ocean_beach_radio.png",
	"radio relax - nature": "assets/stations/radio_relax_nature.png",
	"mindful meditation": "assets/stations/mindful_meditation.png",
	"hodlharmony.com": "assets/stations/mindful_meditation.png",
	"radionature.weebly.com": "assets/stations/radio_nature.png",
	"mdk space radio": "assets/stations/mdk_space_radio.jpg",
	"#1 splash spa": "assets/stations/splash_spa.png",
	"slow focus - infinite mixtapes": "assets/stations/nts_slow_focus.jpg",
	"nts.live/infinite-mixtapes/slow-focus": "assets/stations/nts_slow_focus.jpg",
	"nightwave plaza": "assets/stations/nightwave_plaza.jpg",
	"plaza.one": "assets/stations/nightwave_plaza.jpg",
	"雨声": "assets/stations/yusheng_rain.jpg",
	"mc2 cafè del mar": "assets/stations/mc2_cafe_del_mar.jpg",
	"mc2 cafe del mar": "assets/stations/mc2_cafe_del_mar.jpg",
	"the wave - relaxing radio": "assets/stations/the_wave_relaxing.png",
	"thewaveradio.de": "assets/stations/the_wave_relaxing.png",
	"hotmix rooftop vibes": "assets/stations/hotmix_rooftop_vibes.png",
	"pop lounge cafe": "assets/stations/pop_lounge_cafe.png",
	"poploungecafe.com": "assets/stations/pop_lounge_cafe.png",
	"s ambient radio": "assets/stations/costas_ambient_radio.png",
	"costas ambient radio": "assets/stations/costas_ambient_radio.png",
	"downtown tulum radio": "assets/stations/downtown_tulum.jpg",
	"downtowntulumradio.com": "assets/stations/downtown_tulum.jpg",
	"beachgrooves radio": "assets/stations/beachgrooves_radio.png",
	"beachgrooves.com": "assets/stations/beachgrooves_radio.png",
	"the mood swing station": "assets/stations/mood_swing_station.jpg",
	"mixlive.net - psybient sunset": "assets/stations/psybient_sunset.png",
	"psybient sunset on mixlive.net": "assets/stations/psybient_sunset.png",
	"psybient sunset": "assets/stations/psybient_sunset.png",
	"pueblo vista radio": "assets/stations/pueblo_vista.png",
	"pueblo-vista.com": "assets/stations/pueblo_vista.png",
	"ambientradio (mrg.fm)": "assets/stations/ambientradio_mrg.png",
	"epic lounge - cocktail lounge": "assets/stations/epic_lounge_cocktail.jpg",
	"epic lounge - gaming lounge": "assets/stations/epic_lounge_gaming.jpg",
	"wsdl 90.7 rhythm & news": "assets/stations/wsdl_907.jpg",
	"wsdl 90.7": "assets/stations/wsdl_907.jpg",
	"1.fm - cafe radio": "assets/stations/onefm_cafe_radio.png",
	"1.fm cafe radio": "assets/stations/onefm_cafe_radio.png",
	"1.fm - bossa nova hits": "assets/stations/onefm_bossanova_hits.png",
	"1.fm bossa nova hits": "assets/stations/onefm_bossanova_hits.png",
	"smooth sailing radio": "assets/stations/smooth_sailing_radio.png",
	"música instrumental para relajarte": "assets/stations/piano_landscapes.png",
	"musica instrumental para relajarte": "assets/stations/piano_landscapes.png",
	"piano landscapes": "assets/stations/piano_landscapes.png",
	"radiocafe 98 zene": "assets/stations/radiocafe_98.png",
	"antena 1 são paulo": "assets/stations/antena1_sp.png",
	"antena 1 sao paulo": "assets/stations/antena1_sp.png",
	"antena 1": "assets/stations/antena1_sp.png",
	"1.fm - deep house radio": "assets/stations/onefm_deep_house.png",
	"1.fm - deep techno & deep house": "assets/stations/onefm_deep_house.png",
	"1.fm - ambient psychill": "assets/stations/onefm_deep_house.png",
	"deep radio": "assets/stations/deep_radio.png",
	"traxx fm - cool jam": "assets/stations/traxx_cool_jam.png",
	"grey clay radio": "assets/stations/grey_clay.jpg",
	"france musique": "assets/stations/france_musique.webp",
	"deephouse radio": "assets/stations/dhr_com.webp",
	"laut.fm - greyarea": "assets/stations/laut_greyarea.png",
	"experimentalgems": "assets/stations/laut_experimentalgems.png",
	"neu radio": "assets/stations/neu_radio.webp",
	"camp radio": "assets/stations/camp_radio.jpg",
	"smooth jazz lounge": "assets/stations/vip_smooth_jazz.jpg",
	"chillwave radio": "assets/stations/chillwave_rklab.png",
	"radio samui online": "assets/stations/radio_samui.png",
	"24dubstep.pl": "assets/stations/24dubstep_calmflow.png",
	"dfm - organic house": "assets/stations/dfm_organic.png",
	"soundvibe radio": "assets/stations/soundvibe_radio.webp",
	"planet ambi hd": "assets/stations/planet_ambi.jpg",
	"north lofi fm": "assets/stations/north_lofi_fm.webp",
	"relax fm chillout": "assets/stations/relax_fm_chillout.png",
	"antenne bayern - chillout": "assets/stations/antenne_bayern_chill.png",
	"101 smooth jazz": "assets/stations/101_smooth_jazz.jpg",
	"smooth jazz 24/7": "assets/stations/smooth_jazz_247.png",
	"ashraven radio": "assets/stations/ashraven_radio.png",
	"beats lo-fi instrumental": "assets/stations/beats_lofi_br.png",
	"radio caprice - organic house": "assets/stations/radcap_relaxation.png",
	"radio caprice industrial/dark/ritual ambient": "assets/stations/radcap_psybient.png",
	"radio san pancho": "assets/stations/radio_san_pancho.jpg",
	"1.fm - ibiza chill tropical": "assets/stations/onefm_deep_house.png",
	"devradio": "assets/stations/devradio.png",
	"meder fm": "assets/stations/meder_fm.jpg",
	"retro lofi chiptune radio": "assets/stations/retro_lofi_chiptune_radio.png",
	"drifter chill": "assets/stations/drifter_chill.png",
	"chilltrax": "assets/stations/chilltrax.png",
	"erotica lounge": "assets/stations/erotica_lounge.png",
	"beacon fm": "assets/stations/beacon_fm.png",
	"nicecream.fm blue": "assets/stations/nicecream_fm_blue.jpg",
	"radcap - drone metal": "assets/stations/radcap_psybient.png",
	"tori live radio": "assets/stations/tori_live_radio.png",
	"zocker-fm": "assets/stations/zocker_fm.png",
	"il camillofono": "assets/stations/il_camillofono.png",
	"hirschmilch radio": "assets/stations/hirschmilch_radio.png",
	"house music radio": "assets/stations/house_music_radio.jpg",
	"easy fm": "assets/stations/easy_fm.png",
	"deeper shades of house": "assets/stations/deeper_shades_of_house.png",
	"after hours – melodic house & dnb": "assets/stations/after_hours_melodic_house_dnb.png",
	"ibiza x radio": "assets/stations/ibiza_x_radio.webp",
	"karolina": "assets/stations/karolina.jpg",
	"indo deep house radio: organic & indian fusion": "assets/stations/indo_deep_house_radio_organic_indian.jpg",
	"deep mix radio": "assets/stations/deep_mix_radio.png",
	"aspasia p music": "assets/stations/aspasia_p_music.png",
	"sona montenegro": "assets/stations/sona_montenegro.png",
	"mimsoul radio": "assets/stations/mimsoul_radio.png",
	"yellow party": "assets/stations/yellow_party.png",
	"radio caprice - erotic": "assets/stations/radcap_relaxation.png",
	"extravaganza radio": "assets/stations/extravaganza_radio.png",
	"groove salad 2": "assets/stations/groove_salad_2.png",
	"chilltrax (usa) 128k aac+": "assets/stations/chilltrax_usa_128k_aac.png",
	"chillout tree pines": "assets/stations/chillout_tree_pines.png",
	"distinct energy": "assets/stations/distinct_energy.png",
	"hotel costes": "assets/stations/hotel_costes.png",
	"dnb&edm": "assets/stations/dnb_edm.png",
	"101.ru - deep house": "assets/stations/101_ru_deep_house.png",
	"deep one": "assets/stations/deep_one.jpg",
	"soul and blues": "assets/stations/soul_and_blues.png",
	"上海麗都廣播電台 1940's shanghai vintage jazz shidaiqu radio": "assets/stations/1940_s_shanghai_vintage_jazz_shidaiq.png",
	"costa del mar smooth jazz": "assets/stations/costa_del_mar_sax.png",
	"smooth jazz 247 (new)": "assets/stations/smooth_jazz_247.png",
	"#1 splash jazz": "assets/stations/splash_spa.png",
	"relax cafe": "assets/stations/relax_cafe.png",
	"sublime jazz": "assets/stations/sublime_jazz.webp",
	"peaceful christmas from family life": "assets/stations/peaceful_christmas_from_family_life.png",
	"radio reeperbahn deep": "assets/stations/radio_reeperbahn_deep.png",
	"alternative radio": "assets/stations/alternative_radio.jpg",
	"radio caprice - chillwave / hypnagogic pop / glo-fi / vaporwave": "assets/stations/radcap_lofi.jpg",
	"redflow": "assets/stations/redflow.png",
	"crooner radio legends": "assets/stations/crooner_radio_legends.webp",
	"joy fm istanbul": "assets/stations/joy_fm_istanbul.png",
	"play radio cafe": "assets/stations/play_radio_cafe.png",
	"radio caprice - drone ambient": "assets/stations/radcap_psybient.png",
	"extreme deep house radio": "assets/stations/extreme_deep_house_radio.png",
	"extreme deep house": "assets/stations/extreme_deep_house.png",
	"radio raheem": "assets/stations/radio_raheem.png",
	"music radio deep house": "assets/stations/music_radio_deep_house.png",
	"nordic chillout radio": "assets/stations/nordic_chillout_radio.webp",
	"clubsoundzwebradio": "assets/stations/clubsoundzwebradio.jpg",
	"music radio lo-fi": "assets/stations/music_radio_lo_fi.png",
	"phuket global radio": "assets/stations/phuket_global_radio.png",
	"playfm dublin": "assets/stations/playfm_dublin.png",
	"1st greek new age flac radio (flac stream)": "assets/stations/1st_greek_new_age_flac_radio_flac_st.png",
	"jazz lounge": "assets/stations/jazz_lounge.jpg",
	"dumdum": "assets/stations/dumdum.png",
	"bbc radio 6 music": "assets/stations/bbc_radio_6_music.png",
	"fun radio  chill": "assets/stations/fun_radio_chill.png",
	"ella radio - smooth bossa nova": "assets/stations/ella_radio_smooth_bossa_nova.png",
	"jfk radio ibiza": "assets/stations/jfk_radio_ibiza.png",
	"stingray smoot jazz": "assets/stations/stingray_smoot_jazz.jpg",
	"bcc-fm radio": "assets/stations/bcc_fm_radio.png",
	"1st greek jazz flac radio aac+": "assets/stations/1st_greek_jazz_flac_radio_aac.png",
	"worldwide fm": "assets/stations/worldwide_fm.jpg",
	"fip jazz": "assets/stations/fip_jazz.webp",
	"гусь.мидтемпо": "assets/stations/station.png",
	"supravibe radio": "assets/stations/supravibe_radio.jpg",
	"deep in space": "assets/stations/deep_in_space.png",
	"[gta iv] the journey [gtaradio.net]": "assets/stations/gta_iv_the_journey_gtaradio_net.png",
	"instrumental jazz": "assets/stations/instrumental_jazz.png",
	"jazz sakura (asia dream radio)": "assets/stations/jazz_sakura_asia_dream_radio.png",
	"abc lounge": "assets/stations/abc_lounge.jpg",
	"radiozora chill": "assets/stations/radiozora_chill.png",
	"radio caprice - downtempo / downbeat [3]": "assets/stations/radcap_relaxation.png",
	"drone radio (mrg.fm)": "assets/stations/ambientradio_mrg.png",
	"smoothjazz.com": "assets/stations/smoothjazz_com.jpg",
	".977 smooth jazz": "assets/stations/977_smooth_jazz.jpg",
	"moychay": "assets/stations/moychay.png",
	"samadhi hifi": "assets/stations/samadhi_hifi.png",
	"chillhop радио": "assets/stations/chillhop_bestradio.png",
	"smoothjazz.com 128k mp3": "assets/stations/smoothjazz_com.jpg",
	"smoothjazz.com 320k mp3": "assets/stations/smoothjazz_com.jpg",
	"smoothjazz.com 64k aac+": "assets/stations/smoothjazz_com.jpg",
}

function escapeForHtml(str) {
	if (!str) return ''
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#039;')
}

const failedLogoUrls = new Set()
const sortedCustomLogoEntries = Object.entries(customStationLogos).sort(
	(a, b) => b[0].length - a[0].length,
)

function syncStationLogoInDom(station, logoUrl) {
	if (!station || !logoUrl || !playlist) return
	const uuid = station.stationuuid
	const isTransp = isTransparentStationLogo(logoUrl, station)
	const rows = playlist.querySelectorAll('li')
	rows.forEach(li => {
		const matchesUuid = uuid && li.getAttribute('data-uuid') === String(uuid)
		const titleEl = li.querySelector('.li-title')
		const matchesName =
			station.name &&
			titleEl &&
			titleEl.textContent.trim().toLowerCase() ===
				station.name.trim().toLowerCase()
		if (!matchesUuid && !matchesName) return
		const rowImg = li.querySelector('img')
		if (rowImg) {
			rowImg.onerror = null
			rowImg.src = logoUrl
			rowImg.classList.toggle('transparent-logo', isTransp)
		}
	})
}

function handleImgError(img, name, genreTag, station = null) {
	const attemptedAttr = img.getAttribute('src') || ''
	const attemptedResolved = img.currentSrc || img.src || ''
	if (attemptedAttr && !attemptedAttr.startsWith('data:')) {
		failedLogoUrls.add(attemptedAttr)
	}
	if (attemptedResolved && !attemptedResolved.startsWith('data:')) {
		failedLogoUrls.add(attemptedResolved)
	}

	// Retry external HTTPS logos once through our image proxy to bypass CORS/hotlink blocks
	if (
		attemptedAttr.startsWith('https://') &&
		!attemptedAttr.includes('/api/proxy-image') &&
		!img.dataset.proxyRetried
	) {
		const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(attemptedAttr)}`
		if (!failedLogoUrls.has(proxyUrl)) {
			img.dataset.proxyRetried = '1'
			img.src = proxyUrl
			return
		}
	}

	img.onerror = null
	const safeTag = (
		genreTag ||
		station?._playlistGenreTag ||
		(station?.tags ? station.tags.split(',')[0].trim() : '') ||
		''
	).toUpperCase()
	const placeholder = getDynamicPlaceholder(name, safeTag)
	img.src = placeholder
	img.classList.toggle('transparent-logo', false)
	if (station) {
		station.favicon = placeholder
	}
}

function resolveStationIcon(station, fallbackCover, genreTag = '') {
	const effectiveGenreTag = (
		genreTag ||
		station?._playlistGenreTag ||
		(station?.tags ? station.tags.split(',')[0].trim() : '') ||
		''
	).toUpperCase()
	if (!station) return fallbackCover || genreCovers['DEFAULT']
	const nameLower = (station.name || '').toLowerCase()
	const nameNormalized = nameLower
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
	const nameNormCollapsed = nameNormalized.replace(/\s+/g, ' ').trim()
	const homeLower = (station.homepage || '').toLowerCase()

	if (nameLower.trim() === 'future garage' && !failedLogoUrls.has('assets/stations/radcap_future_garage.png')) {
		return 'assets/stations/radcap_future_garage.png'
	}
	if ((nameNormalized.trim() === 'sleep radio' || homeLower.includes('sleepradio.co.nz')) && !failedLogoUrls.has('assets/stations/sleep_radio.png')) {
		return 'assets/stations/sleep_radio.png'
	}
	if ((nameNormalized.trim() === 'lounge fm' || homeLower.includes('loungefm.')) && !failedLogoUrls.has('assets/stations/lounge_fm.png')) {
		return 'assets/stations/lounge_fm.png'
	}
	if (nameNormalized.trim() === 'enigma' && !failedLogoUrls.has('assets/stations/enigma_radio.jpg')) {
		return 'assets/stations/enigma_radio.jpg'
	}
	if (nameNormalized.trim() === 'radio nature' && !failedLogoUrls.has('assets/stations/radio_nature.png')) {
		return 'assets/stations/radio_nature.png'
	}
	if ((nameNormalized.trim() === 'drakkar' || homeLower.includes('kamchatkalive.ru')) && !failedLogoUrls.has('assets/stations/drakkar_house.png')) {
		return 'assets/stations/drakkar_house.png'
	}
	if ((nameNormalized.trim() === 'knkx' || homeLower.includes('knkx.org')) && !failedLogoUrls.has('assets/stations/knkx.png')) {
		return 'assets/stations/knkx.png'
	}

	for (const [key, logoUrl] of sortedCustomLogoEntries) {
		if (failedLogoUrls.has(logoUrl)) continue
		if (
			nameLower.includes(key) ||
			nameNormalized.includes(key) ||
			nameNormCollapsed.includes(key)
		) {
			return logoUrl
		}
	}
	if (homeLower) {
		for (const [key, logoUrl] of sortedCustomLogoEntries) {
			if (failedLogoUrls.has(logoUrl)) continue
			if (homeLower.includes(key.replace(/\s+/g, ''))) {
				return logoUrl
			}
		}
	}
	if (
		station.favicon &&
		typeof station.favicon === 'string' &&
		station.favicon.trim().length > 0
	) {
		const trimmed = station.favicon.trim()
		if (!failedLogoUrls.has(trimmed)) {
			if (
				trimmed.startsWith('assets/') ||
				trimmed.startsWith('/assets/') ||
				trimmed.startsWith('./')
			) {
				return trimmed
			}
			if (trimmed.startsWith('data:')) {
				if (
					trimmed.startsWith('data:image/svg+xml') &&
					station.name &&
					effectiveGenreTag
				) {
					return getDynamicPlaceholder(station.name, effectiveGenreTag)
				}
				return trimmed
			}
			if (trimmed.startsWith('https://')) {
				return trimmed
			}
			if (trimmed.startsWith('http://')) {
				const isCordova =
					typeof window !== 'undefined' &&
					(window.cordova ||
						window.location.protocol === 'file:' ||
						(window.location.hostname === 'localhost' &&
							!window.location.port))
				const resolvedHttpUrl = isCordova
					? trimmed
					: `/api/proxy-image?url=${encodeURIComponent(trimmed)}`
				if (!failedLogoUrls.has(resolvedHttpUrl)) {
					return resolvedHttpUrl
				}
			}
		}
	}
	if (station.name) {
		return getDynamicPlaceholder(station.name, effectiveGenreTag)
	}
	return fallbackCover || genreCovers['DEFAULT']
}

// Проверка: имеет ли логотип станции прозрачный фон (для динамической адаптации фона под тему)
function isTransparentStationLogo(iconUrl) {
	if (!iconUrl) return false
	const strUrl = String(iconUrl).toLowerCase()
	if (strUrl.includes('delicious_beach.svg')) return false
	if (strUrl.endsWith('.svg') || strUrl.includes('.svg?') || strUrl.includes('image/svg+xml')) return true
	return false
}

// Функция для генерации красивой виниловой обложки в векторном SVG
function getDynamicPlaceholder(stationName, genreKey = '') {
	const rawLetter = stationName
		? stationName.trim().charAt(0).toUpperCase()
		: 'V'
	const letter = rawLetter.replace(/[<>&'"]/g, '') || 'V'
	const secondLetter =
		stationName && stationName.trim().length > 1
			? stationName
					.trim()
					.charAt(1)
					.toUpperCase()
					.replace(/[<>&'"]/g, '')
			: ''
	const initials = (
		letter + (secondLetter.match(/[A-ZА-Я0-9]/) ? secondLetter : '')
	).slice(0, 2)

	const genrePalettes = {
		LOFI: ['#f7a1b8', '#246b7d', '#ffd3e0'],
		CHILL: ['#6dc1cf', '#1d5666', '#b6e6ee'],
		AMBIENT: ['#5ea8b8', '#17414f', '#a7d6e0'],
		DEEP: ['#8d98d6', '#1e3a4c', '#c3caf0'],
		NIGHT: ['#c98cb5', '#1b3545', '#ebcde0'],
		JAZZ: ['#e5b28b', '#274f5e', '#f4d6be'],
		DEFAULT: ['#f7a1b8', '#1f5a6b', '#ffd3e0'],
	}

	const safeGenre = (genreKey || '').toUpperCase()
	const defaultList = [
		['#f7a1b8', '#1f5a6b', '#ffd3e0'],
		['#6dc1cf', '#1c4f5e', '#b6e6ee'],
		['#d69bb2', '#174250', '#f0cfd9'],
		['#7eb6c4', '#225363', '#c4e1e8'],
	]
	const palette =
		genrePalettes[safeGenre] ||
		defaultList[(stationName || '').length % defaultList.length]

	const c1 = palette[0]
	const c2 = palette[1]

	const isDark =
		typeof document !== 'undefined' &&
		document.body &&
		document.body.classList.contains('dark-mode')

	const bgStop1 = isDark ? '#153440' : '#ffffff'
	const bgStop2 = isDark ? '#0b2027' : '#f1f5f9'
	const bgStop3 = isDark ? '#07161c' : '#e2e8f0'
	const grooveColor1 = isDark ? 'rgba(238,245,246,0.08)' : 'rgba(15,23,42,0.08)'
	const grooveColor2 = isDark ? 'rgba(238,245,246,0.05)' : 'rgba(15,23,42,0.05)'
	const grooveColor3 = isDark ? 'rgba(238,245,246,0.06)' : 'rgba(15,23,42,0.06)'
	const centerHoleFill = isDark ? '#08181e' : '#ffffff'
	const centerHoleStroke = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(15,23,42,0.3)'

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs><radialGradient id="vinylBg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${bgStop1}"/><stop offset="70%" stop-color="${bgStop2}"/><stop offset="100%" stop-color="${bgStop3}"/></radialGradient><linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient><linearGradient id="centerGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.92"/><stop offset="100%" stop-color="${c2}" stop-opacity="0.92"/></linearGradient></defs><rect width="400" height="400" rx="48" fill="url(#vinylBg)"/><circle cx="200" cy="200" r="184" fill="none" stroke="url(#glowGrad)" stroke-width="2" stroke-opacity="0.45"/><circle cx="200" cy="200" r="158" fill="none" stroke="${grooveColor1}" stroke-width="2"/><circle cx="200" cy="200" r="134" fill="none" stroke="${grooveColor2}" stroke-width="2"/><circle cx="200" cy="200" r="112" fill="none" stroke="${grooveColor3}" stroke-width="2"/><circle cx="200" cy="200" r="82" fill="url(#centerGrad)"/><circle cx="200" cy="200" r="79" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/><text x="200" y="206" dominant-baseline="middle" text-anchor="middle" font-family="Manrope, 'Segoe UI', Roboto, sans-serif" font-size="60" font-weight="700" fill="#ffffff" letter-spacing="2">${initials}</text><circle cx="200" cy="200" r="10" fill="${centerHoleFill}" stroke="${centerHoleStroke}" stroke-width="2" opacity="0.55"/></svg>`

	return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

audio.volume = volumeSlider.value
userTargetVolume = parseFloat(volumeSlider.value)
updateSliderBackground(volumeSlider.value)

let canvasLogicalWidth = 300
let canvasLogicalHeight = 45
let isDarkThemeActive =
	typeof document !== 'undefined' &&
	document.body &&
	document.body.classList.contains('dark-mode')
let cachedDarkGradient = null
let cachedLightGradient = null
let cachedGradientHeight = 0

function getVisualizerGradient(h) {
	if (cachedGradientHeight !== h || !cachedDarkGradient || !cachedLightGradient) {
		cachedGradientHeight = h
		cachedDarkGradient = ctx.createLinearGradient(0, h, 0, 0)
		cachedDarkGradient.addColorStop(0, '#00f0ff')
		cachedDarkGradient.addColorStop(1, '#ff00ff')

		cachedLightGradient = ctx.createLinearGradient(0, h, 0, 0)
		cachedLightGradient.addColorStop(0, 'rgba(0, 240, 255, 0.9)')
		cachedLightGradient.addColorStop(1, 'rgba(255, 255, 255, 0.35)')
	}
	return isDarkThemeActive ? cachedDarkGradient : cachedLightGradient
}

function resizeCanvas() {
	if (!canvas) return
	const dpr = Math.min(window.devicePixelRatio || 1, 2)
	const rect = canvas.getBoundingClientRect()
	if (rect.width > 20 && rect.height > 10) {
		canvasLogicalWidth = rect.width
		canvasLogicalHeight = rect.height
		cachedGradientHeight = 0
		const targetWidth = Math.round(rect.width * dpr)
		const targetHeight = Math.round(rect.height * dpr)
		if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
			canvas.width = targetWidth
			canvas.height = targetHeight
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
		}
	}
}

window.addEventListener('resize', () => { resizeCanvas(); if (!isPlaying) drawLayeredWave(0.18) })
if (window.ResizeObserver && moodBanner) {
	try {
		const ro = new ResizeObserver(() => {
			resizeCanvas()
		})
		ro.observe(moodBanner)
	} catch (e) {}
}
resizeCanvas()
setTimeout(() => drawLayeredWave(0.18), 60)

function setControlsState(enabled) {
	const state = !enabled
	mainPrevBtn.disabled = state
	mainNextBtn.disabled = state
	miniPrevBtn.disabled = state
	miniNextBtn.disabled = state
	mainEqBtn.disabled = state
	mainTimerBtn.disabled = state
	const pointerStyle = enabled ? 'auto' : 'none'
	mainPrevBtn.style.pointerEvents = pointerStyle
	mainNextBtn.style.pointerEvents = pointerStyle
	miniPrevBtn.style.pointerEvents = pointerStyle
	miniNextBtn.style.pointerEvents = pointerStyle
	mainEqBtn.style.pointerEvents = pointerStyle
	mainTimerBtn.style.pointerEvents = pointerStyle
}

function initAudioAnalyzer() {
	if (audioContext) return
	try {
		audioContext = new (window.AudioContext || window.webkitAudioContext)()
		analyser = audioContext.createAnalyser()
		source = audioContext.createMediaElementSource(audio)
		let lastNode = source
		eqFilters = eqFrequencies.map((freq, index) => {
			const filter = audioContext.createBiquadFilter()
			if (index === 0) {
				filter.type = 'lowshelf'
			} else if (index === eqFrequencies.length - 1) {
				filter.type = 'highshelf'
			} else {
				filter.type = 'peaking'
			}
			filter.frequency.value = freq
			filter.Q.value = index === 0 || index === eqFrequencies.length - 1 ? 0.7 : 1.4
			filter.gain.value = 0
			lastNode.connect(filter)
			lastNode = filter
			return filter
		})
		lastNode.connect(analyser)
		analyser.connect(audioContext.destination)
		analyser.fftSize = 64
		dataArray = new Uint8Array(analyser.frequencyBinCount)
		applySavedEqSettings()
	} catch (e) {
		console.error('Web Audio API не поддерживается:', e)
	}
}

function refreshThemeAccentCache() {
	try {
		const cs = getComputedStyle(document.documentElement)
		const hex = cs.getPropertyValue('--jp-pink').trim()
		const rgb = cs.getPropertyValue('--jp-pink-rgb').trim()
		if (hex) cachedThemeAccentHex = hex
		if (rgb) cachedThemeAccentRgb = rgb
	} catch {}
}

let jpWavePhase = 0
function drawLayeredWave(energy = 0) {
	if (!ctx) return
	const w = canvasLogicalWidth || (canvas ? canvas.getBoundingClientRect().width : 0)
	const h = canvasLogicalHeight || (canvas ? canvas.getBoundingClientRect().height : 0)
	if (w <= 0 || h <= 0) return

	ctx.clearRect(0, 0, w, h)
	const midY = h * 0.52
	const baseAmp = Math.min(h * 0.34, 7 + energy * 11)
	const rgb = cachedThemeAccentRgb || '247, 161, 184'
	const layers = [
		{ color: 'rgba(148, 194, 204, 0.16)', width: 1, amp: baseAmp * 0.65, freq: 0.022, speed: 0.65, offset: 1.4, fill: 'rgba(148, 194, 204, 0.04)' },
		{ color: `rgba(${rgb}, 0.32)`, width: 1.2, amp: baseAmp * 0.85, freq: 0.032, speed: 1.0, offset: 0.7, fill: `rgba(${rgb}, 0.06)` },
		{ color: `rgba(${rgb}, 0.72)`, width: 1.5, amp: baseAmp, freq: 0.041, speed: 1.35, offset: 0, fill: `rgba(${rgb}, 0.09)` },
	]

	for (const layer of layers) {
		ctx.beginPath()
		const steps = Math.max(60, Math.floor(w / 4))
		for (let i = 0; i <= steps; i++) {
			const x = (i / steps) * w
			const env = Math.sin((i / steps) * Math.PI)
			const y =
				midY +
				Math.sin(x * layer.freq + jpWavePhase * layer.speed + layer.offset) *
					layer.amp *
					(0.28 + 0.72 * env) +
				Math.sin(x * layer.freq * 2.1 - jpWavePhase * 0.6 + layer.offset) *
					layer.amp *
					0.28 *
					env
			if (i === 0) ctx.moveTo(x, y)
			else ctx.lineTo(x, y)
		}
		ctx.strokeStyle = layer.color
		ctx.lineWidth = layer.width
		ctx.stroke()

		ctx.lineTo(w, h)
		ctx.lineTo(0, h)
		ctx.closePath()
		ctx.fillStyle = layer.fill
		ctx.fill()
	}
}

function renderAudioFrame(timestamp) {
	if (!isPlaying || !analyser || document.hidden) return
	animationFrameId = requestAnimationFrame(renderAudioFrame)
	const elapsed = timestamp - lastFrameTime
	if (elapsed < fpsInterval) return
	lastFrameTime = timestamp - (elapsed % fpsInterval)

	analyser.getByteFrequencyData(dataArray)
	let sum = 0
	const count = Math.max(1, Math.floor(dataArray.length * 0.65))
	for (let i = 0; i < count; i++) sum += dataArray[i] || 0
	const energy = Math.min(1, sum / (count * 180))
	jpWavePhase += 0.045 + energy * 0.06
	drawLayeredWave(energy)
}

const screenRightEl = document.getElementById('screen-r')

const PLAYER_BLUR_SIZE = 44
const PLAYER_BLUR_RADIUS = 4
let playerBlurCanvas = null
let playerBlurCtx = null
let playerBlurScratch = null
const playerBlurredBgCache = new Map()
let activePlayerBgReqId = 0
let lastAppliedPlayerBgSrc = ''

function isLightMobileOrApk() {
	return (
		!document.body.classList.contains('dark-mode') &&
		(window.innerWidth <= 680 || document.body.classList.contains('is-cordova'))
	)
}

function boxBlurPass(src, dst, width, height, radius, horizontal) {
	const inv = 1 / (radius * 2 + 1)
	if (horizontal) {
		for (let y = 0; y < height; y++) {
			const rowOffset = y * width
			let rSum = 0
			let gSum = 0
			let bSum = 0
			for (let k = -radius; k <= radius; k++) {
				const sx = Math.min(width - 1, Math.max(0, k))
				const idx = (rowOffset + sx) * 4
				rSum += src[idx]
				gSum += src[idx + 1]
				bSum += src[idx + 2]
			}
			for (let x = 0; x < width; x++) {
				const outIdx = (rowOffset + x) * 4
				dst[outIdx] = (rSum * inv) | 0
				dst[outIdx + 1] = (gSum * inv) | 0
				dst[outIdx + 2] = (bSum * inv) | 0
				dst[outIdx + 3] = 255

				const removeX = Math.max(0, x - radius)
				const addX = Math.min(width - 1, x + radius + 1)
				const remIdx = (rowOffset + removeX) * 4
				const addIdx = (rowOffset + addX) * 4
				rSum += src[addIdx] - src[remIdx]
				gSum += src[addIdx + 1] - src[remIdx + 1]
				bSum += src[addIdx + 2] - src[remIdx + 2]
			}
		}
	} else {
		for (let x = 0; x < width; x++) {
			let rSum = 0
			let gSum = 0
			let bSum = 0
			for (let k = -radius; k <= radius; k++) {
				const sy = Math.min(height - 1, Math.max(0, k))
				const idx = (sy * width + x) * 4
				rSum += src[idx]
				gSum += src[idx + 1]
				bSum += src[idx + 2]
			}
			for (let y = 0; y < height; y++) {
				const outIdx = (y * width + x) * 4
				dst[outIdx] = (rSum * inv) | 0
				dst[outIdx + 1] = (gSum * inv) | 0
				dst[outIdx + 2] = (bSum * inv) | 0
				dst[outIdx + 3] = 255

				const removeY = Math.max(0, y - radius)
				const addY = Math.min(height - 1, y + radius + 1)
				const remIdx = (removeY * width + x) * 4
				const addIdx = (addY * width + x) * 4
				rSum += src[addIdx] - src[remIdx]
				gSum += src[addIdx + 1] - src[remIdx + 1]
				bSum += src[addIdx + 2] - src[remIdx + 2]
			}
		}
	}
}

function renderBlurredCoverDataUrl(sourceImg) {
	if (!playerBlurCanvas) {
		playerBlurCanvas = document.createElement('canvas')
		playerBlurCanvas.width = PLAYER_BLUR_SIZE
		playerBlurCanvas.height = PLAYER_BLUR_SIZE
		playerBlurCtx = playerBlurCanvas.getContext('2d', {
			willReadFrequently: true,
		})
		playerBlurScratch = new Uint8ClampedArray(
			PLAYER_BLUR_SIZE * PLAYER_BLUR_SIZE * 4,
		)
	}
	if (!playerBlurCtx) return ''

	const s = PLAYER_BLUR_SIZE
	playerBlurCtx.fillStyle = '#f1f5f9'
	playerBlurCtx.fillRect(0, 0, s, s)
	playerBlurCtx.drawImage(sourceImg, 0, 0, s, s)

	const imgData = playerBlurCtx.getImageData(0, 0, s, s)
	const data = imgData.data
	const sat = 1.38

	for (let i = 0; i < data.length; i += 4) {
		const r = data[i]
		const g = data[i + 1]
		const b = data[i + 2]
		const l = 0.299 * r + 0.587 * g + 0.114 * b
		const sr = Math.min(255, Math.max(0, l + (r - l) * sat))
		const sg = Math.min(255, Math.max(0, l + (g - l) * sat))
		const sb = Math.min(255, Math.max(0, l + (b - l) * sat))
		data[i] = (sr * 0.88 + 30) | 0
		data[i + 1] = (sg * 0.88 + 30) | 0
		data[i + 2] = (sb * 0.88 + 30) | 0
		data[i + 3] = 255
	}

	boxBlurPass(data, playerBlurScratch, s, s, PLAYER_BLUR_RADIUS, true)
	boxBlurPass(playerBlurScratch, data, s, s, PLAYER_BLUR_RADIUS, false)
	boxBlurPass(data, playerBlurScratch, s, s, PLAYER_BLUR_RADIUS, true)
	boxBlurPass(playerBlurScratch, data, s, s, PLAYER_BLUR_RADIUS, false)

	playerBlurCtx.putImageData(imgData, 0, 0)
	return playerBlurCanvas.toDataURL('image/jpeg', 0.84)
}

function cachePlayerBlurredBg(rawSrc, entry) {
	if (playerBlurredBgCache.size >= 32) {
		const oldestKey = playerBlurredBgCache.keys().next().value
		playerBlurredBgCache.delete(oldestKey)
	}
	playerBlurredBgCache.set(rawSrc, entry)
}

function applyBlurredResultToDom(rawSrc, entry) {
	if (!entry || !entry.url) return
	lastAppliedPlayerBgSrc = rawSrc

	if (playerBgCover) {
		playerBgCover.style.backgroundImage = `url(${JSON.stringify(entry.url)})`
		playerBgCover.classList.toggle('fallback-blur', Boolean(entry.fallback))
		playerBgCover.classList.add('ready')
	}

	if (
		desktopBgOverlay &&
		window.innerWidth <= 680 &&
		!document.body.classList.contains('dark-mode')
	) {
		if (!entry.fallback) {
			desktopBgOverlay.style.backgroundImage = `url(${JSON.stringify(entry.url)})`
			desktopBgOverlay.classList.add('preblurred', 'visible')
		} else {
			desktopBgOverlay.style.backgroundImage = `url(${JSON.stringify(rawSrc)})`
			desktopBgOverlay.classList.remove('preblurred')
			desktopBgOverlay.classList.add('visible')
		}
	}
}

function updateLightPlayerBgCover(rawSrc, imgEl = null) {
	const src =
		rawSrc ||
		(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) ||
		'assets/icons/logo.jpg'
	if (!src || !playerBgCover || !isLightMobileOrApk()) return

	if (playerBlurredBgCache.has(src)) {
		applyBlurredResultToDom(src, playerBlurredBgCache.get(src))
		return
	}

	const reqId = ++activePlayerBgReqId

	if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
		try {
			const blurredUrl = renderBlurredCoverDataUrl(imgEl)
			if (blurredUrl) {
				const entry = { url: blurredUrl, fallback: false }
				cachePlayerBlurredBg(src, entry)
				if (reqId === activePlayerBgReqId && isLightMobileOrApk()) {
					applyBlurredResultToDom(src, entry)
				}
				return
			}
		} catch {}
	}

	const isRemote = src.startsWith('http://') || src.startsWith('https://')
	const probe = new Image()
	if (isRemote) {
		probe.crossOrigin = 'anonymous'
	}
	probe.onload = () => {
		if (reqId !== activePlayerBgReqId || !isLightMobileOrApk()) return
		try {
			const blurredUrl = renderBlurredCoverDataUrl(probe)
			if (blurredUrl) {
				const entry = { url: blurredUrl, fallback: false }
				cachePlayerBlurredBg(src, entry)
				applyBlurredResultToDom(src, entry)
				return
			}
		} catch {}
		const fallbackEntry = { url: src, fallback: true }
		cachePlayerBlurredBg(src, fallbackEntry)
		applyBlurredResultToDom(src, fallbackEntry)
	}
	probe.onerror = () => {
		if (reqId !== activePlayerBgReqId || !isLightMobileOrApk()) return
		const fallbackEntry = { url: src, fallback: true }
		cachePlayerBlurredBg(src, fallbackEntry)
		applyBlurredResultToDom(src, fallbackEntry)
	}
	probe.src = src
}

function openPlayerScreen() {
	if (screenRightEl) {
		screenRightEl.style.transition = ''
		screenRightEl.style.transform = ''
		screenRightEl.style.borderRadius = ''
		screenRightEl.style.opacity = ''
	}
	appWrapper.classList.add('show-right-screen')
	if (isLightMobileOrApk()) {
		const currentLogoSrc =
			(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) ||
			'assets/icons/logo.jpg'
		if (
			lastAppliedPlayerBgSrc !== currentLogoSrc ||
			!playerBgCover?.classList.contains('ready')
		) {
			updateLightPlayerBgCover(currentLogoSrc, mainLogo)
		}
	}
	setTimeout(() => {
		updateGenreMarquee(true)
	}, 120)
}

function closePlayerScreen() {
	if (screenRightEl) {
		screenRightEl.style.transition = ''
		screenRightEl.style.transform = ''
		screenRightEl.style.borderRadius = ''
		screenRightEl.style.opacity = ''
	}
	appWrapper.classList.remove('show-right-screen')
	timerPopup.classList.add('hidden')
	const eqPopup = document.getElementById('eq-popup')
	if (eqPopup) eqPopup.classList.add('hidden')
	if (currentActiveStation || currentStationIndex !== -1 || (audio && audio.src)) {
		miniPlayer.classList.add('show')
	}
}

miniInfoTrigger.addEventListener('click', openPlayerScreen)
if (miniPlayer) {
	miniPlayer.addEventListener('click', e => {
		if (
			e.target.closest('.mini-controls') ||
			e.target.closest('button') ||
			e.target.closest('.icon-btn')
		) {
			return
		}
		openPlayerScreen()
	})
}
openPlayerBtn.addEventListener('click', openPlayerScreen)
backToListBtn.addEventListener('click', e => {
	closePlayerScreen()
	animatePress(e.currentTarget)
})

// УЛУЧШЕННАЯ ФУНКЦИЯ ЗАПРОСА С ПЕРЕБОРОМ ЗЕРКАЛ
async function fetchFromFastestMirror(endpoint) {
	// 1. Попытка через быстрый серверный прокси с кэшем (обход блокировок, CORS и задержек)
	try {
		const proxyBase = getAppApiUrl('/api/radio')
		const proxyRes = await fetch(`${proxyBase}${endpoint}`, {
			method: 'GET',
			headers: { Accept: 'application/json' },
			signal: createTimeoutSignal(6000),
		})
		if (proxyRes.ok) {
			const data = await proxyRes.json()
			if (Array.isArray(data) && data.length > 0) {
				return data
			}
		}
	} catch (e) {
		console.warn(
			'Серверный прокси недоступен, опрашиваем внешние зеркала напрямую:',
			e.message,
		)
	}

	// 2. Если прокси недоступен (например, в Cordova или при ошибке сервера), опрашиваем живые зеркала
	const directMirrors = [
		'https://de1.api.radio-browser.info',
		'https://all.api.radio-browser.info',
	]

	const promises = directMirrors.map(baseApi => {
		return fetch(`${baseApi}${endpoint}`, {
			method: 'GET',
			headers: { Accept: 'application/json' },
			signal: createTimeoutSignal(6000),
		})
			.then(res => {
				if (res.ok) return res.json()
				throw new Error(`Mirror HTTP ${res.status}`)
			})
			.then(data => {
				if (data && Array.isArray(data) && data.length > 0) {
					return data
				}
				throw new Error('Empty dataset')
			})
	})

	return Promise.any(promises).catch(err => {
		console.warn('Все внешние зеркала недоступны:', err.message)
		throw err
	})
}

function normalizeStationNameForDedup(name) {
	if (!name || typeof name !== 'string') return ''
	let s = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
	// Strip SEO tag lists after || or --->
	s = s.replace(/\|\|.*$/, '').replace(/-+>.*/, '')
	// Strip bitrate / codec / channel index suffixes like (128k mp3), [aac], [1], (hd)
	s = s.replace(/\([^)]*(?:kbps|k\b|mp3|aac|ogg|flac|hd|hq|stream|radio\s*\d+|live)[^)]*\)/gi, ' ')
	s = s.replace(/\[[^\]]*(?:kbps|k\b|mp3|aac|ogg|flac|hd|hq|\d+)[^\]]*\]/gi, ' ')
	// Strip punctuation and collapse whitespace
	s = s.replace(/[^a-zа-я0-9]+/gi, ' ').trim()
	return s
}

function normalizeStreamUrlForDedup(station) {
	const raw = getRawStationStreamUrl(station)
	if (!raw) return ''
	try {
		const u = new URL(raw)
		let host = (u.hostname || '').toLowerCase().replace(/^www\./, '')
		let p = (u.pathname || '').toLowerCase().replace(/\/+$/, '')
		// Collapse SomaFM mirror/bitrate variants (ice1/ice2/ice4/ice6)
		if (/^ice\d*\.somafm\.com$/.test(host)) {
			host = 'somafm.com'
			p = p.replace(/-(32|48|64|96|128|192|256|320)-(mp3|aac|aacp|ogg).*$/, '')
		}
		const port = u.port && u.port !== '80' && u.port !== '443' ? ':' + u.port : ''
		return host + port + p
	} catch {
		return raw.toLowerCase().replace(/^https?:\/\//, '').split('?')[0].replace(/\/+$/, '')
	}
}

function deduplicateStations(stations) {
	if (!Array.isArray(stations) || stations.length === 0) return []
	// Prefer higher clickcount, non-fallback UUID, and valid favicon
	const score = st => {
		const isFallback = String(st.stationuuid || '').startsWith('fallback-') ? 0 : 1
		const clicks = Number(st.clickcount) || 0
		const bitrate = Number(st.bitrate) || 0
		const hasLocalFav = st.favicon && String(st.favicon).startsWith('assets/') ? 1 : 0
		return [isFallback, clicks, bitrate, hasLocalFav]
	}
	const isBetter = (a, b) => {
		const sa = score(a)
		const sb = score(b)
		for (let i = 0; i < sa.length; i++) {
			if (sa[i] !== sb[i]) return sa[i] > sb[i]
		}
		return false
	}
	const mergeMeta = (winner, other) => {
		const wFav = String(winner.favicon || '')
		const oFav = String(other.favicon || '')
		if ((!wFav || wFav.startsWith('data:image/svg')) && oFav && !oFav.startsWith('data:image/svg')) {
			winner.favicon = oFav
		}
		if ((Number(other.clickcount) || 0) > (Number(winner.clickcount) || 0)) {
			winner.clickcount = other.clickcount
		}
	}

	const result = []
	const byUuid = new Map()
	const byUrl = new Map()
	const byName = new Map()

	const register = (idx, st) => {
		if (st.stationuuid) byUuid.set(String(st.stationuuid).toLowerCase(), idx)
		const urlKey = normalizeStreamUrlForDedup(st)
		if (urlKey) byUrl.set(urlKey, idx)
		const nameKey = normalizeStationNameForDedup(st.name)
		if (nameKey) byName.set(nameKey, idx)
	}

	for (const st of stations) {
		if (!st || !st.name) continue
		const uuidKey = st.stationuuid ? String(st.stationuuid).toLowerCase() : ''
		const urlKey = normalizeStreamUrlForDedup(st)
		const nameKey = normalizeStationNameForDedup(st.name)

		const existingIdx =
			(uuidKey && byUuid.has(uuidKey) ? byUuid.get(uuidKey) : undefined) ??
			(urlKey && byUrl.has(urlKey) ? byUrl.get(urlKey) : undefined) ??
			(nameKey && byName.has(nameKey) ? byName.get(nameKey) : undefined)

		if (existingIdx === undefined) {
			const idx = result.length
			result.push(st)
			register(idx, st)
		} else {
			const existing = result[existingIdx]
			if (isBetter(st, existing)) {
				mergeMeta(st, existing)
				result[existingIdx] = st
				register(existingIdx, st)
			} else {
				mergeMeta(existing, st)
				register(existingIdx, existing)
			}
		}
	}
	return result
}

function filterStationsData(data) {
	return data
		.filter(station => {
			const name = station.name?.trim()
			if (!name) return false
			const lowerName = name.toLowerCase()

			// Exclude overly long promotional spam names
			if (
				/^\s*(?:--\s*)?#\s*(?:top\s*100|club\s*charts|aktuelle\s*hits)/i.test(lowerName) ||
				lowerName.includes('_deejay remixe_') ||
				(lowerName.length > 70 &&
					(lowerName.includes('tiktok') ||
						lowerName.includes('top 100') ||
						lowerName.includes('dj mix') ||
						lowerName.includes('party & clubbing') ||
						lowerName.includes('deejay remixe') ||
						lowerName.includes('trending chartmusic')))
			) {
				return false
			}

			const rawUrl = getRawStationStreamUrl(station)
			if (!rawUrl) return false
			if (
				station.hls === 1 ||
				/\.m3u8(\?|$)|\.asx(\?|$)|^(rtmp|mms|rtsp):\/\//i.test(rawUrl)
			) {
				return false
			}

			if (isExcludedStation(station)) {
				return false
			}

			const excludedStations = [
				'rfm pop-rock',
				'radio kiss kiss',
				'kiss fm',
				'radio kiss kiss italia',
				'jacaranda fm',
				'hit fm (ukraine) - 128kb/s',
				'süper fm',
				'music radio',
				'radio ibiza',
				'slam!',
				'dfm russian dance',
				'ibiza global radio',
				'hits 1',
				'huge fm',
				'virgin radio türkiye',
				'virgin radio turkiye',
				'virgin radio turkey',
				'радио ваня',
				'radio vanya',
				'100% radio 80',
				'радіопіхота',
				'радiпiхота',
				'радиопехота',
				'радиопихота',
			]
			return !(
				lowerName.includes('gachi') ||
				lowerName.includes('глад валакас') ||
				lowerName.includes('valakas') ||
				excludedStations.some(
					excluded => lowerName === excluded || lowerName.includes(excluded),
				)
			)
		})
		.map(station => {
			sanitizeStationData(station)
			station.favicon = resolveStationIcon(station, null)
			const resolvedStream = resolveStationStream(station)
			station.url_resolved = resolvedStream
			station.url = resolvedStream
			return station
		})
}

let currentLoadGenre = ''

function resetPlaylistScroll() {
	const wrapper = document.querySelector('.playlist-wrapper')
	if (wrapper) {
		wrapper.scrollTop = 0
		requestAnimationFrame(() => {
			wrapper.scrollTop = 0
		})
	}
	if (playlist) {
		playlist.scrollTop = 0
	}
}

async function loadStations(genre) {
	currentActiveGenre = genre
	currentLoadGenre = genre
	loader.classList.remove('hidden')
	loader.innerHTML = `
		<div class="spinner"></div>
		<span>Получение списка потоков...</span>
	`
	playlist.innerHTML = ''
	resetPlaylistScroll()

	if (genre === 'favorites') {
		let storedFavs = []
		try {
			const rawFavsData = localStorage.getItem('radio_favorites_data')
			if (rawFavsData) {
				storedFavs = JSON.parse(rawFavsData)
			}
		} catch (e) {
			console.warn(
				'Ошибка парсинга radio_favorites_data из localStorage, структура сброшены:',
				e.message,
			)
			storedFavs = []
		}
		currentStationsList = storedFavs
			.filter(
				station =>
					likedStations.has(station.stationuuid) && !isExcludedStation(station),
			)
			.map(station => {
				sanitizeStationData(station)
				station.favicon = resolveStationIcon(station, null, 'FAVORITES')
				station.url_resolved = resolveStationStream(station)
				station.url = resolveStationStream(station)
				return station
			})
		currentStationsList = deduplicateStations(currentStationsList)
		try {
			localStorage.setItem(
				'radio_favorites_data',
				JSON.stringify(currentStationsList),
			)
		} catch (e) {
			console.error(
				'Не удалось обновить radio_favorites_data в localStorage:',
				e.message,
			)
		}
		renderPlaylist(currentStationsList, 'DEFAULT', true)
		resetPlaylistScroll()
		loader.classList.add('hidden')
		syncCurrentStationIndex()
		return
	}

	// 1. Быстрый рендер из оперативной памяти
	if (genresCache[genre] && genresCache[genre].length > 0) {
		genresCache[genre] = genresCache[genre]
			.filter(s => !isExcludedStation(s))
			.map(s => {
				sanitizeStationData(s)
				s.favicon = resolveStationIcon(s, null, genre.toUpperCase())
				return s
			})
		genresCache[genre] = deduplicateStations(genresCache[genre])
		currentStationsList = sortStations(genresCache[genre], currentSortMode)
		renderPlaylist(currentStationsList, genre.toUpperCase(), false)
		resetPlaylistScroll()
		syncCurrentStationIndex()
		loader.classList.add('hidden')
		return
	}

	// 2. Быстрый рендер из localStorage (мгновенный запуск без ожидания сети)
	try {
		const localSaved = localStorage.getItem(`vibe_cache_v2_${genre}`)
		if (localSaved) {
			const parsed = JSON.parse(localSaved)
			if (Array.isArray(parsed) && parsed.length > 0) {
				const cleaned = parsed
					.filter(s => !isExcludedStation(s))
					.map(s => {
						sanitizeStationData(s)
						s.favicon = resolveStationIcon(s, null, genre.toUpperCase())
						return s
					})
				const dedupedCleaned = deduplicateStations(cleaned)
				genresCache[genre] = dedupedCleaned
				currentStationsList = sortStations(dedupedCleaned, currentSortMode)
				renderPlaylist(currentStationsList, genre.toUpperCase(), false)
				resetPlaylistScroll()
				syncCurrentStationIndex()
				loader.classList.add('hidden')
			}
		}
	} catch (e) {}

	const genreConfigs = {
		lofi: {
			tags: ['lo-fi hip hop', 'lofi', 'chillhop', 'lo-fi'],
			limit: 80,
		},
		chill: {
			tags: ['chillout', 'lounge', 'chill'],
			limit: 80,
		},
		ambient: {
			tags: ['ambient', 'drone', 'dark ambient', 'space ambient'],
			limit: 80,
		},
		deep: {
			tags: ['deep house', 'organic house', 'deephouse'],
			limit: 80,
		},
		night: {
			tags: ['future garage', 'downtempo', 'chillstep'],
			limit: 80,
		},
		jazz: {
			tags: ['smooth jazz', 'jazzhop', 'nu jazz', 'jazz'],
			limit: 80,
		},
	}

	try {
		let apiStations = []
		const config = genreConfigs[genre] || { tags: [genre], limit: 80 }
		const tagQueries = config.tags.map(tag =>
			fetchFromFastestMirror(
				`/json/stations/bytag/${encodeURIComponent(tag)}?limit=${config.limit}&order=clickcount&reverse=true&https=true&hidebroken=true`,
			).catch(() => null),
		)
		const tagResults = await Promise.all(tagQueries)
		for (const sub of tagResults) {
			if (sub && Array.isArray(sub)) apiStations.push(...sub)
		}

		if (currentLoadGenre !== genre) return

		let filtered = filterStationsData(apiStations)

		// Полная дедупликация по stationuuid, нормализованному URL потока и названию
		const mergedList = fallbackGenreStations[genre]
			? [...filtered, ...fallbackGenreStations[genre]]
			: [...filtered]
		currentStationsList = deduplicateStations(
			mergedList.filter(s => !isExcludedStation(s)),
		)

		// Гарантия непустого списка даже при пустом ответе API
		if (currentStationsList.length === 0) {
			if (fallbackGenreStations[genre]) {
				currentStationsList = [...fallbackGenreStations[genre]]
			}
			currentStationsList = currentStationsList.filter(s => !isExcludedStation(s))
		}

		if (currentLoadGenre !== genre) return

		// Сохраняем в кэш памяти и локальное хранилище только если список не пуст
		if (currentStationsList.length > 0) {
			genresCache[genre] = [...currentStationsList]
			try {
				localStorage.setItem(
					`vibe_cache_v2_${genre}`,
					JSON.stringify(currentStationsList.slice(0, 100)),
				)
			} catch (e) {}
		}

		currentStationsList = sortStations(currentStationsList, currentSortMode)
		renderPlaylist(currentStationsList, genre.toUpperCase(), false)
		resetPlaylistScroll()
		syncCurrentStationIndex()
		loader.classList.add('hidden')
	} catch (error) {
		console.warn(
			'Не удалось загрузить станции из сети, используем резервный источник:',
			error,
		)
		if (currentLoadGenre !== genre) return

		// 1. Проверяем локальный кэш
		let fallbackList = genresCache[genre] || null
		if (!fallbackList || fallbackList.length === 0) {
			try {
				const saved = localStorage.getItem(`vibe_cache_v2_${genre}`)
				if (saved) fallbackList = JSON.parse(saved)
			} catch (e) {}
		}
		if (Array.isArray(fallbackList)) {
			fallbackList = deduplicateStations(fallbackList.filter(s => !isExcludedStation(s)))
		}

		// 2. Если кэша нет, берем встроенные проверенные станции
		if (!fallbackList || fallbackList.length === 0) {
			if (fallbackGenreStations[genre]) {
				fallbackList = fallbackGenreStations[genre]
			}
		}

		if (fallbackList && fallbackList.length > 0) {
			genresCache[genre] = fallbackList
			currentStationsList = sortStations(fallbackList, currentSortMode)
			renderPlaylist(currentStationsList, genre.toUpperCase(), false)
			resetPlaylistScroll()
			syncCurrentStationIndex()
			loader.classList.add('hidden')
		} else {
			loader.classList.remove('hidden')
			loader.innerHTML = `
				<div style="display:flex; flex-direction:column; align-items:center; gap:12px; padding:24px; text-align:center;">
					<span>Не удалось подключиться к радио-серверам. Проверьте соединение.</span>
					<button id="retry-load-btn" style="padding: 8px 18px; border-radius: 20px; background: #6366f1; color: #fff; border: none; cursor: pointer; font-size: 14px;">Повторить попытку</button>
				</div>
			`
			const retryBtn = document.getElementById('retry-load-btn')
			if (retryBtn) {
				retryBtn.addEventListener('click', () => loadStations(genre))
			}
		}
	}
}

function syncCurrentStationIndex() {
	if (!currentActiveStation || currentStationsList.length === 0) {
		currentStationIndex = -1
		return
	}
	currentStationIndex = currentStationsList.findIndex(
		station => station.stationuuid === currentActiveStation.stationuuid,
	)
}

function addToRecentStations(station) {
	if (!station || (!station.stationuuid && !station.name)) return
	sanitizeStationData(station)

	const resolvedIcon = resolveStationIcon(
		station,
		station.favicon || null,
		station.tags ? station.tags.split(',')[0].toUpperCase() : 'RADIO',
	)

	const cleanStation = {
		stationuuid: station.stationuuid || station.name,
		name: station.name,
		url: station.url_resolved || station.url,
		url_resolved: station.url_resolved || station.url,
		favicon: resolvedIcon,
		tags: station.tags || '',
		bitrate: station.bitrate || 128,
		codec: station.codec || 'MP3',
		clickcount: station.clickcount || 0,
		state: station.state || '',
		country: station.country || '',
	}

	// Убираем дубликаты
	recentStations = recentStations.filter(s => {
		if (
			s.stationuuid &&
			cleanStation.stationuuid &&
			s.stationuuid === cleanStation.stationuuid
		) {
			return false
		}
		if (
			s.name &&
			cleanStation.name &&
			s.name.trim().toLowerCase() === cleanStation.name.trim().toLowerCase()
		) {
			return false
		}
		return true
	})

	recentStations.unshift(cleanStation)
	if (recentStations.length > MAX_RECENT_STATIONS) {
		recentStations = recentStations.slice(0, MAX_RECENT_STATIONS)
	}

	try {
		localStorage.setItem(
			RECENT_STATIONS_STORAGE_KEY,
			JSON.stringify(recentStations),
		)
	} catch (e) {
		console.warn('Не удалось сохранить недавние станции:', e.message)
	}

	renderMiniListeners()
}

function renderMiniListeners(fallbackStationsList) {
	if (!miniListenersContainer) return

	let stationsToRender = []
	let isRecent = false

	if (recentStations && recentStations.length > 0) {
		stationsToRender = recentStations.slice(0, 3)
		isRecent = true
	} else {
		// Если история еще пуста, показываем топовые популярные станции
		let sourceList =
			fallbackStationsList && fallbackStationsList.length > 0
				? [...fallbackStationsList]
				: currentStationsList && currentStationsList.length > 0
					? [...currentStationsList]
					: fallbackGenreStations.lofi && fallbackGenreStations.lofi.length > 0
						? [...fallbackGenreStations.lofi]
						: []

		stationsToRender = sourceList
			.filter(
				st =>
					st &&
					st.name &&
					(st.url_resolved || st.url) &&
					!isExcludedStation(st),
			)
			.sort((a, b) => (Number(b.clickcount) || 0) - (Number(a.clickcount) || 0))
			.slice(0, 3)
	}

	miniListenersContainer.innerHTML = ''
	stationsToRender = stationsToRender.slice(0, 3)
	if (stationsToRender.length === 0) return

	const frag = document.createDocumentFragment()

	stationsToRender.forEach(station => {
		const img = document.createElement('img')
		img.className = 'top-station-avatar'
		img.width = 28
		img.height = 28
		img.decoding = 'async'
		const tag = station.tags ? station.tags.split(',')[0].toUpperCase() : 'RADIO'
		const icon = resolveStationIcon(station, station.favicon, tag)
		img.src = icon
		img.alt = station.name
		img.title = isRecent
			? `${station.name} (Недавно играла)`
			: `${station.name} (${Number(station.bitrate) || 128} kbps)`
		img.setAttribute('role', 'button')
		img.setAttribute('tabindex', '0')
		img.setAttribute('data-stationuuid', station.stationuuid || station.name)

		const isStationActive =
			currentActiveStation &&
			(currentActiveStation.stationuuid === (station.stationuuid || station.name) ||
				currentActiveStation.name === station.name)

		if (isStationActive && isPlaying) {
			img.classList.add('is-playing')
		}

		img.onerror = () => {
			handleImgError(img, station.name, tag, station)
		}

		const playStationAction = e => {
			e.stopPropagation()
			if (isSwitching) return
			const fallback = genreCovers[tag] || genreCovers['DEFAULT']
			const currentIcon = img.getAttribute('src') || station.favicon || icon

			const existingIndex = currentStationsList.findIndex(
				s =>
					(s.stationuuid && station.stationuuid && s.stationuuid === station.stationuuid) ||
					(s.name && station.name && s.name.trim().toLowerCase() === station.name.trim().toLowerCase()),
			)
			if (existingIndex !== -1) {
				currentStationIndex = existingIndex
				selectStation(
					currentStationsList[existingIndex],
					currentIcon,
					fallback,
					tag,
				)
			} else {
				selectStation(station, currentIcon, fallback, tag)
			}
			openPlayerScreen()
			updateTopLiveStationsActiveState()
		}

		img.addEventListener('click', playStationAction)
		img.addEventListener('keydown', e => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault()
				playStationAction(e)
			}
		})

		frag.appendChild(img)
	})

	miniListenersContainer.appendChild(frag)
}

function renderTopLiveStations(stationsList) {
	renderMiniListeners(stationsList)
}

function updateTopLiveStationsActiveState() {
	if (!miniListenersContainer) return
	const avatars = miniListenersContainer.querySelectorAll('.top-station-avatar')
	avatars.forEach(avatar => {
		const uuid = avatar.getAttribute('data-stationuuid')
		const isActive =
			currentActiveStation &&
			(currentActiveStation.stationuuid === uuid ||
				currentActiveStation.name === uuid) &&
			isPlaying
		avatar.classList.toggle('is-playing', !!isActive)
	})
}

function renderPlaylist(stations, genreTag, isFavoritesMode = false) {
	playlist.innerHTML = ''

	const stationsBadge = document.getElementById('stations-count')
	if (stationsBadge) {
		stationsBadge.innerText = stations ? stations.length : 0
	}

	if (!stations || stations.length === 0) {
		loader.classList.remove('hidden')
		loader.innerHTML = `<span>${isFavoritesMode ? 'Список избранного пуст' : 'Нет доступных станций'}</span>`
		return
	}
	const fallbackCover = genreCovers[genreTag] || genreCovers['DEFAULT']
	const fragment = document.createDocumentFragment()

	stations.forEach((station, index) => {
		const li = document.createElement('li')
		li.setAttribute('role', 'button')
		li.setAttribute('tabindex', '0')
		li.setAttribute('data-uuid', station.stationuuid)
		if (isFavoritesMode) {
			li.setAttribute('draggable', 'true')
			li.classList.add('draggable-item')
		}
		station._playlistGenreTag = genreTag
		const icon = resolveStationIcon(station, fallbackCover, genreTag)
		station.favicon = icon

		const safeName = escapeForHtml(station.name)
		const rawTag = (station.tags || 'Secure Stream').split(',')[0].trim()
		const safeTag = escapeForHtml(rawTag || 'Music')
		const bitrateNum = Number(station.bitrate) || 0
		const codec = String(station.codec || '')
			.trim()
			.toUpperCase()
		const streamQuality = bitrateNum > 0 ? `${bitrateNum}k` : codec || 'HQ'
		const bitrateHtml = `<span class="badge-bitrate">${streamQuality}</span>`

		const isTransparent = isTransparentStationLogo(icon, station)

		li.innerHTML = `
      <div class="li-left-block">
        ${isFavoritesMode ? '<div class="drag-handle"><i class="fa-solid fa-grip-vertical"></i></div>' : ''}
        <img src="${icon}" alt="${safeName}" width="44" height="44" draggable="false" loading="lazy" decoding="async" class="${isTransparent ? 'transparent-logo' : ''}">
        <div class="li-info">
          <span class="li-title">${safeName}</span>
          <span class="li-sub">
            ${bitrateHtml}
            <span>${safeTag}</span>
          </span>
        </div>
      </div>
      <div class="li-playing-indicator" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
    `

		const imgEl = li.querySelector('img')
		if (imgEl) {
			imgEl.addEventListener(
				'error',
				() => {
					handleImgError(imgEl, station.name || '', genreTag, station)
				},
				{ once: true },
			)
		}

		const action = e => {
			if (e.target.closest('.drag-handle')) return
			currentStationIndex = index
			const currentIcon =
				(imgEl && imgEl.getAttribute('src')) || station.favicon || icon
			selectStation(station, currentIcon, fallbackCover, genreTag)
			openPlayerScreen()
		}

		li.addEventListener('click', action)
		li.addEventListener('keydown', e => {
			if (e.key === 'Enter') action(e)
		})

		if (isFavoritesMode) {
			setupDragAndDropEvents(li)
		}
		fragment.appendChild(li)
	})

	playlist.appendChild(fragment)
	updatePlaylistHighlight()
	renderTopLiveStations(stations)
}

function setupDragAndDropEvents(element) {
	element.addEventListener('dragstart', handleDragStart, false)
	element.addEventListener('dragover', handleDragOver, false)
	element.addEventListener('drop', handleDrop, false)
	element.addEventListener('dragend', handleDragEnd, false)
}

function handleDragStart(e) {
	this.classList.add('dragging-li')
	dragSourceElement = this
	e.dataTransfer.effectAllowed = 'move'
	e.dataTransfer.setData('text/plain', this.getAttribute('data-uuid'))
	document.body.style.userSelect = 'none'
	document.body.style.webkitUserSelect = 'none'
}

function handleDragOver(e) {
	if (e.preventDefault) e.preventDefault()
	e.dataTransfer.dropEffect = 'move'
	if (this !== dragSourceElement) {
		const bounding = this.getBoundingClientRect()
		const offset = e.clientY - bounding.top
		if (offset > bounding.height / 2) {
			this.after(dragSourceElement)
		} else {
			this.before(dragSourceElement)
		}
	}
	return false
}

function handleDrop(e) {
	if (e.stopPropagation) e.stopPropagation()
	return false
}

function handleDragEnd() {
	this.classList.remove('dragging-li')
	document.body.style.userSelect = ''
	document.body.style.webkitUserSelect = ''
	const reorderedItems = Array.from(playlist.querySelectorAll('li'))
	const newStationsList = []
	const newLikedUUIDs = []

	reorderedItems.forEach(item => {
		const uuid = item.getAttribute('data-uuid')
		const originalStation = currentStationsList.find(
			s => s.stationuuid === uuid,
		)
		if (originalStation) {
			newStationsList.push(originalStation)
			newLikedUUIDs.push(uuid)
		}
	})

	currentStationsList = newStationsList
	likedStations = new Set(newLikedUUIDs)

	try {
		localStorage.setItem('radio_favorites', JSON.stringify([...likedStations]))
		localStorage.setItem(
			'radio_favorites_data',
			JSON.stringify(newStationsList),
		)
	} catch (e) {
		console.error(
			'Ошибка записи при перетаскивании элементов в localStorage:',
			e.message,
		)
	}
	syncCurrentStationIndex()
	updatePlaylistHighlight()
}

function updatePlaylistHighlight() {
	if (!playlist) return
	const items = playlist.querySelectorAll('li')
	const activeUuid = currentActiveStation && currentActiveStation.stationuuid != null
		? String(currentActiveStation.stationuuid)
		: ''
	items.forEach(li => {
		li.classList.remove('active-station', 'active', 'is-playing')
		li.removeAttribute('aria-current')
	})
	if (!activeUuid) return
	let currentLi = null
	items.forEach(li => {
		if (!currentLi && li.getAttribute('data-uuid') === activeUuid) {
			currentLi = li
		}
	})
	if (currentLi) {
		currentLi.classList.add('active-station', 'active')
		currentLi.setAttribute('aria-current', 'true')
		if (isPlaying) {
			currentLi.classList.add('is-playing')
		}
	}
}

let currentPlayingTrackTitle = ''
let trackInfoPollTimeout = null
let trackInfoAbortController = null

function stopTrackInfoPolling() {
	if (trackInfoPollTimeout) {
		clearTimeout(trackInfoPollTimeout)
		trackInfoPollTimeout = null
	}
	if (trackInfoAbortController) {
		try {
			trackInfoAbortController.abort()
		} catch {}
		trackInfoAbortController = null
	}
}

function startTrackInfoPolling(station) {
	stopTrackInfoPolling()
	if (!station) return
	trackInfoPollTimeout = setTimeout(() => {
		fetchStationTrackInfo(station)
	}, 1200)
}

async function fetchDirectTrackInfoFallback(streamUrl, signal) {
	if (!streamUrl) return ''
	const lower = streamUrl.toLowerCase()

	// 1. Radio Record: прямой опрос API
	if (
		lower.includes('radiorecord') ||
		lower.includes('record') ||
		lower.includes('rr_')
	) {
		try {
			const recRes = await fetch(
				'https://www.radiorecord.ru/api/stations/now',
				{
					signal: createTimeoutSignal(3000, signal),
				},
			)
			if (recRes.ok) {
				const recData = await recRes.json()
				if (
					recData &&
					Array.isArray(recData.result) &&
					recData.result.length > 0
				) {
					let matched = recData.result.find(
						item =>
							item && item.prefix && lower.includes(item.prefix.toLowerCase()),
					)
					if (
						!matched &&
						(lower.includes('rr_') ||
							lower.includes('record') ||
							lower.includes('radiorecord'))
					) {
						matched = recData.result[0]
					}
					if (matched && matched.track) {
						const artist = (matched.track.artist || '').trim()
						const song = (matched.track.song || '').trim()
						if (artist && song) return `${artist} - ${song}`
						if (song) return song
					}
				}
			}
		} catch {}
	}

	// 2. Icecast status-json.xsl прямой опрос
	try {
		const u = new URL(streamUrl)
		const statusUrl = `${u.protocol}//${u.host}/status-json.xsl`
		const stRes = await fetch(statusUrl, {
			signal: createTimeoutSignal(2000, signal),
		})
		if (stRes.ok) {
			const stData = await stRes.json()
			if (stData && stData.icestats && stData.icestats.source) {
				const sources = Array.isArray(stData.icestats.source)
					? stData.icestats.source
					: [stData.icestats.source]
				const match =
					sources.find(
						s => s && s.listenurl && s.listenurl.includes(u.pathname),
					) || sources[0]
				if (match && match.title && match.title.trim()) {
					return match.title.trim()
				}
			}
		}
	} catch {}

	// 3. Прямое чтение ICY метаданных (не открываем параллельный поток в фоне при заблокированном экране)
	if (document.hidden && isPlaying) {
		return ''
	}
	try {
		const streamRes = await fetch(streamUrl, {
			headers: { 'Icy-MetaData': '1', Accept: '*/*' },
			signal: createTimeoutSignal(3500, signal),
		})
		const metaint = parseInt(streamRes.headers.get('icy-metaint') || '0', 10)
		if (metaint > 0 && streamRes.body) {
			const reader = streamRes.body.getReader()
			const chunks = []
			let totalLen = 0
			const maxBytes = Math.min(metaint + 4096, 32768)
			while (totalLen < maxBytes) {
				const { done, value } = await reader.read()
				if (done || !value) break
				chunks.push(value)
				totalLen += value.length
			}
			try {
				reader.cancel()
			} catch {}

			const merged = new Uint8Array(totalLen)
			let pos = 0
			for (const c of chunks) {
				merged.set(c, pos)
				pos += c.length
			}
			if (merged.length > metaint) {
				const metaLen = merged[metaint] * 16
				if (metaLen > 0 && merged.length >= metaint + 1 + metaLen) {
					const metaBytes = merged.slice(metaint + 1, metaint + 1 + metaLen)
					let metaStr = ''
					try {
						metaStr = new TextDecoder('utf-8').decode(metaBytes)
					} catch {
						metaStr = new TextDecoder('latin1').decode(metaBytes)
					}
					const m =
						metaStr.match(/StreamTitle=['"]([^'"]*)['"]/i) ||
						metaStr.match(/StreamTitle=([^;]+)/i)
					if (m && m[1] && m[1].trim()) {
						return m[1].trim()
					}
				}
			}
		}
	} catch {}

	return ''
}

async function fetchStationTrackInfo(station) {
	if (!station || station !== currentActiveStation) return
	const streamUrl =
		station.url_resolved || station.url || (audio && audio.src ? audio.src : '')
	if (!streamUrl || streamUrl.startsWith('blob:')) return

	let targetStream = streamUrl
	if (targetStream.includes('/api/proxy-stream?url=')) {
		try {
			const u = new URL(targetStream, window.location.origin)
			targetStream = u.searchParams.get('url') || targetStream
		} catch {}
	}

	stopTrackInfoPolling()
	trackInfoAbortController = new AbortController()

	let foundTitle = ''

	// 1. Запрос к основному бэкенду (в вебе локально/на хосте, в APK — через защищённый облачный URL)
	try {
		const apiBase = getAppApiUrl('/api/track-info')
		const res = await fetch(
			`${apiBase}?url=${encodeURIComponent(targetStream)}`,
			{
				headers: { Accept: 'application/json' },
				signal: trackInfoAbortController.signal,
			},
		)

		if (res.ok && station === currentActiveStation) {
			const data = await res.json()
			if (data && data.title && data.title.trim()) {
				foundTitle = data.title.trim()
			}
		}
	} catch {
		// Игнорируем сетевые ошибки, переходим к клиенту
	}

	// 2. Локальный прямой опрос на клиенте (резерв для мобильного APK и локальных сетей)
	if (!foundTitle && station === currentActiveStation) {
		try {
			foundTitle = await fetchDirectTrackInfoFallback(
				targetStream,
				trackInfoAbortController.signal,
			)
		} catch {}
	}

	if (station === currentActiveStation) {
		if (foundTitle && foundTitle.trim()) {
			applyTrackInfo(station, foundTitle.trim())
		} else if (!currentPlayingTrackTitle) {
			applyTrackInfo(station, '')
		}
	}

	if (station === currentActiveStation && isPlaying) {
		const nextInterval = document.hidden ? 30000 : 14000
		trackInfoPollTimeout = setTimeout(() => {
			fetchStationTrackInfo(station)
		}, nextInterval)
	}
}

function applyTrackInfo(station, trackTitle) {
	if (!station || station !== currentActiveStation) return
	const tag = station.tags ? station.tags.split(',')[0].toUpperCase() : 'RADIO'
	let newText = ''
	if (trackTitle && trackTitle.trim()) {
		const clean = trackTitle.trim()
		currentPlayingTrackTitle = clean
		newText = `Сейчас играет: ${clean} — Станция: ${station.name} [${tag}]`
		miniGenre.innerText = clean
	} else {
		currentPlayingTrackTitle = ''
		if (station.state && station.state.trim() !== '') {
			newText = `Станция: ${station.name} [${tag}] — ${station.state}`
		} else {
			newText = `Станция: ${station.name} (${tag}) — Поток высокого качества Live`
		}
		miniGenre.innerText = tag
	}

	const oldText = (mainGenre.innerText || '').trim()
	if (oldText === newText) {
		return
	}

	mainGenre.innerText = newText
	updateGenreMarquee(true)
	updateMediaSession()
}

function updateGenreMarquee(force = false) {
	if (!mainGenre || !genreMarqueeContainer) return
	const currentText = (mainGenre.innerText || '').trim()
	if (!currentText) return

	const containerRect = genreMarqueeContainer.getBoundingClientRect()
	const containerWidth = containerRect.width
	if (containerWidth <= 0) return

	if (
		!force &&
		currentText === lastMarqueeText &&
		genreMarqueeContainer.classList.contains('marquee-mode')
	) {
		return
	}

	lastMarqueeText = currentText
	genreMarqueeContainer.classList.remove('marquee-mode')
	const existingDuplicates =
		genreMarqueeContainer.querySelectorAll('.genre-duplicate')
	existingDuplicates.forEach(el => el.remove())

	// Точная ширина до применения анимационных стилей
	const pureTextWidth = mainGenre.getBoundingClientRect().width

	if (pureTextWidth > containerWidth - 8) {
		const GAP = 48
		const duplicate = mainGenre.cloneNode(true)
		duplicate.id = ''
		duplicate.classList.add('genre-duplicate')
		duplicate.setAttribute('aria-hidden', 'true')
		genreMarqueeContainer.appendChild(duplicate)

		const totalDistance = pureTextWidth + GAP
		const speedPixelsPerSecond = 38 // Плавная, комфортная скорость без рывков
		const duration = Math.max(7, totalDistance / speedPixelsPerSecond)

		genreMarqueeContainer.style.setProperty(
			'--marquee-duration',
			`${duration.toFixed(2)}s`,
		)
		genreMarqueeContainer.style.setProperty(
			'--marquee-gap',
			`${GAP}px`,
		)

		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				genreMarqueeContainer.classList.add('marquee-mode')
			})
		})
	} else {
		genreMarqueeContainer.classList.remove('marquee-mode')
	}
}

function clearStallRecoveryTimer() {
	if (stallRecoveryTimeout) {
		clearTimeout(stallRecoveryTimeout)
		stallRecoveryTimeout = null
	}
}

function clearPlaybackTimers() {
	if (autoSwitchTimeout) {
		clearTimeout(autoSwitchTimeout)
		autoSwitchTimeout = null
	}
	if (errorNextTimeout) {
		clearTimeout(errorNextTimeout)
		errorNextTimeout = null
	}
	if (reconnectTimeout) {
		clearTimeout(reconnectTimeout)
		reconnectTimeout = null
	}
	if (stabilityResetTimeout) {
		clearTimeout(stabilityResetTimeout)
		stabilityResetTimeout = null
	}
	clearStallRecoveryTimer()
}

function buildReconnectStreamUrl(url) {
	if (!url) return ''
	if (url.includes('/api/proxy-stream?url=')) {
		const cleaned = url.replace(/([?&])_r=\d+(&?)/g, (m, p1, p2) => {
			if (p1 === '?' && p2) return '?'
			if (p1 === '&' && p2) return '&'
			return ''
		})
		const sep = cleaned.includes('?') ? '&' : '?'
		return `${cleaned}${sep}_r=${Date.now()}`
	}
	return url
}

function scheduleAutoSwitch(selectionId, delayMs = 12000) {
	if (autoSwitchTimeout) {
		clearTimeout(autoSwitchTimeout)
		autoSwitchTimeout = null
	}
	autoSwitchTimeout = setTimeout(() => {
		if (selectionId !== activeSelectionId || userPausedManually) return
		if (!isPlaying || audio.readyState < 2) {
			attemptProxyFallbackOrFail(
				currentActiveStation,
				selectionId,
				currentAttemptUrl,
			)
		}
	}, delayMs)
}

function attemptLiveReconnect(station, selectionId, reason = 'stall') {
	if (
		!station ||
		selectionId !== activeSelectionId ||
		station !== currentActiveStation ||
		userPausedManually
	) {
		return false
	}

	const attempts = Number(station._reconnectAttempts) || 0
	if (attempts >= MAX_RECONNECT_ATTEMPTS) {
		return false
	}

	station._reconnectAttempts = attempts + 1
	const delay =
		RECONNECT_BACKOFF_MS[Math.min(attempts, RECONNECT_BACKOFF_MS.length - 1)]
	const rawUrl = getRawStationStreamUrl(station)
	const shouldUseProxy =
		station._triedProxy ||
		(currentAttemptUrl && currentAttemptUrl.includes('/api/proxy-stream?url=')) ||
		reason === 'error'
	let targetUrl = currentAttemptUrl
	if (shouldUseProxy && rawUrl && /^https?:\/\//i.test(rawUrl)) {
		station._triedProxy = true
		targetUrl = `${getAppApiUrl('/api/proxy-stream')}?url=${encodeURIComponent(rawUrl)}`
	} else if (rawUrl && !targetUrl) {
		targetUrl = rawUrl
	}
	if (!targetUrl) return false

	if (reconnectTimeout) {
		clearTimeout(reconnectTimeout)
		reconnectTimeout = null
	}

	streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-loading'
	bannerStatus.innerText = 'Переподключение...'
	isSwitching = true

	reconnectTimeout = setTimeout(() => {
		reconnectTimeout = null
		if (
			selectionId !== activeSelectionId ||
			station !== currentActiveStation ||
			userPausedManually
		) {
			isSwitching = false
			return
		}
		const freshUrl = buildReconnectStreamUrl(targetUrl)
		currentAttemptUrl = freshUrl
		audio.src = freshUrl
		scheduleAutoSwitch(selectionId, station._triedProxy ? 15000 : 10000)
		playAudio(selectionId)
	}, delay)

	return true
}

function scheduleStallRecovery(delayMs = 9000) {
	if (stallRecoveryTimeout || userPausedManually || isSwitching) return
	const capturedSelectionId = activeSelectionId
	const capturedStation = currentActiveStation
	const capturedUrl = currentAttemptUrl
	stallRecoveryTimeout = setTimeout(() => {
		stallRecoveryTimeout = null
		if (
			capturedSelectionId !== activeSelectionId ||
			capturedStation !== currentActiveStation ||
			userPausedManually
		) {
			return
		}
		if (audio.paused || audio.ended || audio.readyState < 3) {
			if (!attemptLiveReconnect(capturedStation, capturedSelectionId, 'stall')) {
				attemptProxyFallbackOrFail(
					capturedStation,
					capturedSelectionId,
					capturedUrl,
				)
			}
		}
	}, delayMs)
}

function selectStation(station, icon, fallbackCover, genreTag = '') {
	clearPlaybackTimers()
	const selectionId = ++activeSelectionId
	userPausedManually = false
	pausedAtTimestamp = 0
	isSwitching = true
	isPlaying = false
	setControlsState(true)

	const tag = station.tags ? station.tags.split(',')[0].toUpperCase() : 'RADIO'
	const resolvedGenreTag = (
		genreTag ||
		station._playlistGenreTag ||
		tag ||
		'RADIO'
	).toUpperCase()
	station._playlistGenreTag = resolvedGenreTag
	station._triedProxy = false
	station._retriedStall = false
	station._reconnectAttempts = 0
	station._selectionId = selectionId
	const resolvedIcon = resolveStationIcon(station, null, resolvedGenreTag)
	station.favicon = resolvedIcon
	currentActiveStation = station
	currentGenreVibe = tag

	const applyPlayerLogoStyles = logoSrc => {
		const isNowTransparent = isTransparentStationLogo(logoSrc, station)
		const coverBox = mainLogo ? mainLogo.closest('.main-cover-container') : null
		if (coverBox) {
			coverBox.classList.toggle('has-transparent-cover', isNowTransparent)
		}
		if (mainLogo) {
			mainLogo.classList.toggle('transparent-logo', isNowTransparent)
		}
		if (miniLogo) {
			miniLogo.classList.toggle('transparent-logo', isNowTransparent)
		}
		if (desktopBgOverlay) {
			const isMobileLight =
				window.innerWidth <= 680 &&
				!document.body.classList.contains('dark-mode')
			if (!isMobileLight) {
				desktopBgOverlay.classList.remove('preblurred')
				desktopBgOverlay.style.backgroundImage = `url('${logoSrc}')`
				desktopBgOverlay.classList.add('visible')
			}
		}
		if (isLightMobileOrApk() && playerBlurredBgCache.has(logoSrc)) {
			applyBlurredResultToDom(logoSrc, playerBlurredBgCache.get(logoSrc))
		}
	}

	miniName.innerText = station.name
	miniGenre.innerText = tag

	mainLogo.onload = () => {
		updateMediaSession()
		updateLightPlayerBgCover(
			mainLogo.getAttribute('src') || mainLogo.src,
			mainLogo,
		)
	}

	const handlePlayerLogoError = failedEl => {
		const attemptedAttr = failedEl?.getAttribute('src')
		const attemptedResolved = failedEl?.currentSrc || failedEl?.src
		if (resolvedIcon && !resolvedIcon.startsWith('data:')) {
			failedLogoUrls.add(resolvedIcon)
		}
		if (attemptedAttr && !attemptedAttr.startsWith('data:')) {
			failedLogoUrls.add(attemptedAttr)
		}
		if (attemptedResolved && !attemptedResolved.startsWith('data:')) {
			failedLogoUrls.add(attemptedResolved)
		}
		mainLogo.onerror = null
		miniLogo.onerror = null
		const placeholder = getDynamicPlaceholder(station.name, resolvedGenreTag)
		station.favicon = placeholder
		mainLogo.src = placeholder
		miniLogo.src = placeholder
		applyPlayerLogoStyles(placeholder)
		syncStationLogoInDom(station, placeholder)
		updateMediaSession()
	}

	mainLogo.onerror = () => handlePlayerLogoError(mainLogo)
	miniLogo.onerror = () => handlePlayerLogoError(miniLogo)

	applyPlayerLogoStyles(resolvedIcon)
	miniLogo.src = resolvedIcon
	mainLogo.src = resolvedIcon
	if (mainLogo.complete && mainLogo.naturalWidth > 0) {
		updateLightPlayerBgCover(resolvedIcon, mainLogo)
	}

	bannerStationName.innerText = station.name
	bannerQuality.classList.remove('hidden')

	if (station.bitrate && station.bitrate > 0) {
		bannerQuality.innerText = `${station.bitrate} kbps`
	} else if (station.codec) {
		bannerQuality.innerText = station.codec.toUpperCase()
	} else {
		bannerQuality.innerText = 'HQ Stream'
	}

	bannerClicks.classList.remove('hidden')
	bannerActions.classList.remove('hidden')
	bannerClicks.innerHTML = `<i class="fa-solid fa-fire"></i> ${station.clickcount || 0}`
	mainName.innerText = station.name

	stopTrackInfoPolling()
	currentPlayingTrackTitle = ''
	applyTrackInfo(station, '')

	syncLikeUI()

	streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-loading'
	bannerStatus.innerText = 'Загрузка...'

	const streamUrl = resolveStationStream(station)
	station.url_resolved = streamUrl
	station.url = streamUrl
	if (streamUrl.includes('/api/proxy-stream?url=')) {
		station._triedProxy = true
	}

	currentAttemptUrl = streamUrl
	// Direct src swap keeps background audio focus alive on mobile browsers and APK lock screen
	audio.src = streamUrl
	miniPlayer.classList.add('show')
	updatePlaylistHighlight()
	addToRecentStations(station)
	updateTopLiveStationsActiveState()
	updateMediaSession()
	scheduleAutoSwitch(selectionId, station._triedProxy ? 14000 : 10000)
	playAudio(selectionId)

	setTimeout(updateGenreMarquee, 60)
}

function playNextStation() {
	if (currentStationsList.length === 0) return
	currentStationIndex =
		currentStationIndex === -1
			? 0
			: (currentStationIndex + 1) % currentStationsList.length
	triggerStationChange()
}

function playPrevStation() {
	if (currentStationsList.length === 0) return
	currentStationIndex =
		currentStationIndex === -1
			? currentStationsList.length - 1
			: (currentStationIndex - 1 + currentStationsList.length) %
				currentStationsList.length
	triggerStationChange()
}

function triggerStationChange() {
	const nextStation = currentStationsList[currentStationIndex]
	if (!nextStation) return
	const activeTab = document.querySelector('.tab-btn.active')
	let activeGenre = activeTab
		? activeTab.getAttribute('data-genre').toUpperCase()
		: 'DEFAULT'
	if (activeGenre === 'FAVORITES') {
		activeGenre = nextStation.tags
			? nextStation.tags.split(',')[0].toUpperCase()
			: 'DEFAULT'
	}
	const fallback = genreCovers[activeGenre] || genreCovers['DEFAULT']
	const icon = resolveStationIcon(nextStation, null, activeGenre)
	selectStation(nextStation, icon, fallback, activeGenre)
}

function updateFlashingDots(playing) {
	const action = playing ? 'add' : 'remove'
	liveDot.classList[action]('flashing')
	broadcastDot.classList[action]('flashing')
}

function toggleLike() {
	if (!currentActiveStation) return
	const id = currentActiveStation.stationuuid
	let storedData = []

	try {
		const rawFavsData = localStorage.getItem('radio_favorites_data')
		if (rawFavsData) storedData = JSON.parse(rawFavsData)
	} catch (e) {
		console.warn(
			'Сбой чтения radio_favorites_data при лайке, структура очищена:',
			e.message,
		)
		storedData = []
	}

	if (likedStations.has(id)) {
		likedStations.delete(id)
		storedData = storedData.filter(s => s.stationuuid !== id)
	} else {
		likedStations.add(id)
		if (miniLogo.src && miniLogo.src.startsWith('https://')) {
			currentActiveStation.favicon = miniLogo.src
		}
		storedData.push(currentActiveStation)
	}

	try {
		localStorage.setItem('radio_favorites', JSON.stringify([...likedStations]))
		localStorage.setItem('radio_favorites_data', JSON.stringify(storedData))
	} catch (e) {
		console.error(
			'Не удалось сохранение изменений избранного в localStorage:',
			e.message,
		)
	}

	syncLikeUI()
	const activeTab = document.querySelector('.tab-btn.active')
	if (activeTab && activeTab.getAttribute('data-genre') === 'favorites') {
		loadStations('favorites')
	}
}

function syncLikeUI() {
	if (!currentActiveStation) return
	const isLiked = likedStations.has(currentActiveStation.stationuuid)
	bannerLikeBtn.classList.toggle('liked', isLiked)
	mainHeartIcon.className = isLiked
		? 'fa-solid fa-heart heart-icon liked'
		: 'fa-regular fa-heart heart-icon'
}

function shareStream() {
	if (!currentActiveStation) return
	const shareIcon = bannerShareBtn.querySelector('i')
	const activeTab = document.querySelector('.tab-btn.active')
	const currentGenre = activeTab ? activeTab.getAttribute('data-genre') : 'lofi'
	const shareUrl = new URL(window.location.href)
	shareUrl.searchParams.set('station', currentActiveStation.stationuuid)
	shareUrl.searchParams.set('genre', currentGenre)

	navigator.clipboard.writeText(shareUrl.toString()).then(() => {
		shareIcon.className = 'fa-solid fa-check'
		bannerShareBtn.style.color = '#22c55e'
		setTimeout(() => {
			shareIcon.className = 'fa-solid fa-share-nodes'
			bannerShareBtn.style.color = ''
		}, 1200)
	})
}

function handleAudioError() {
	clearPlaybackTimers()
	isPlaying = false
	isSwitching = false
	setControlsState(true)
	streamStatusIcon.className = 'fa-solid fa-wifi'
	streamStatusIcon.style.color = '#ef4444'

	if (audioContext && audioContext.state === 'running') {
		audioContext.suspend()
	}

	if (currentActiveStation) {
		moodBanner.classList.remove('playing-mode')
		bannerStatus.innerText = 'Недоступно'
		cancelAnimationFrame(animationFrameId)
		ctx.clearRect(0, 0, canvas.width, canvas.height)
	}
	updateUIState(false)
}

function attemptProxyFallbackOrFail(station, selectionId, failedUrl) {
	if (
		!station ||
		selectionId !== activeSelectionId ||
		station !== currentActiveStation ||
		userPausedManually
	) {
		return
	}
	if (failedUrl && currentAttemptUrl && failedUrl !== currentAttemptUrl) {
		return
	}

	if (!station._triedProxy) {
		const directUrl = getRawStationStreamUrl(station)
		if (
			directUrl &&
			(directUrl.startsWith('http://') || directUrl.startsWith('https://')) &&
			!currentAttemptUrl.includes('/api/proxy-stream?url=')
		) {
			station._triedProxy = true
			const proxyUrl = `${getAppApiUrl('/api/proxy-stream')}?url=${encodeURIComponent(directUrl)}`
			currentAttemptUrl = proxyUrl
			isSwitching = true
			streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-loading'
			bannerStatus.innerText = 'Загрузка...'
			scheduleAutoSwitch(selectionId, 15000)
			audio.src = proxyUrl
			playAudio(selectionId)
			return
		}
	}

	// If stream was playing stably before dropping through proxy, retry cleanly before giving up
	if (attemptLiveReconnect(station, selectionId, 'error')) {
		return
	}

	handleAudioError()
	if (currentStationsList.length > 1) {
		errorNextTimeout = setTimeout(() => {
			if (
				selectionId === activeSelectionId &&
				!isPlaying &&
				!userPausedManually
			) {
				playNextStation()
			}
		}, 1500)
	}
}

function handleAudioWaiting() {
	if (!isPlaying && !isSwitching) return
	streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-loading'
	bannerStatus.innerText = 'Буферизация...'
	scheduleStallRecovery(9000)
}

function updateUIState(playing) {
	updateFlashingDots(playing)
	updatePlaylistHighlight()
	if (playing) {
		clearPlaybackTimers()
		streamStatusIcon.style.color = ''
		miniPlayBtn.querySelector('i').className = 'fa-solid fa-pause'
		mainPlayBtn.className = 'fa-solid fa-pause main-play-icon'
		bannerPlayIcon.className = 'fa-solid fa-pause'
		streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-good'

		if (currentActiveStation) {
			moodBanner.classList.add('playing-mode')
			bannerStatus.innerText = 'В эфире'
			if (!document.hidden) {
				cancelAnimationFrame(animationFrameId)
				const now = performance.now()
				lastFrameTime = now - fpsInterval
				renderAudioFrame(now)
			}
			startTrackInfoPolling(currentActiveStation)
		}
	} else {
		miniPlayBtn.querySelector('i').className = 'fa-solid fa-play'
		mainPlayBtn.className = 'fa-solid fa-play main-play-icon'
		bannerPlayIcon.className = 'fa-solid fa-play'

		if (!isSwitching && audioContext && audioContext.state === 'running') {
			audioContext.suspend().catch(() => {})
		}

		stopTrackInfoPolling()

		if (currentActiveStation) {
			moodBanner.classList.remove('playing-mode')
			if (
				bannerStatus.innerText !== 'Недоступно' &&
				bannerStatus.innerText !== 'Загрузка...' &&
				bannerStatus.innerText !== 'Буферизация...'
			) {
				bannerStatus.innerText = 'Пауза'
			}
			cancelAnimationFrame(animationFrameId)
		}
	}
	updateTopLiveStationsActiveState()
	updateMediaSession()
}

function playAudio(targetSelectionId = activeSelectionId) {
	if (!currentActiveStation) return
	const currentSrcAttr = audio.getAttribute('src')
	if (!currentSrcAttr && !audio.src) return

	const wasPausedByUser = userPausedManually
	const pausedDuration = pausedAtTimestamp ? Date.now() - pausedAtTimestamp : 0
	userPausedManually = false
	pausedAtTimestamp = 0

	const attemptUrl = currentAttemptUrl || currentSrcAttr || audio.src

	// Reconnect live stream cleanly if paused >3s or stalled/errored so lock-screen Play never hangs
	if (
		!isSwitching &&
		targetSelectionId === activeSelectionId &&
		(wasPausedByUser || audio.paused) &&
		attemptUrl &&
		(audio.error || audio.readyState < 2 || pausedDuration > 3000)
	) {
		isSwitching = true
		audio.src = attemptUrl
		streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-loading'
		bannerStatus.innerText = 'Загрузка...'
		scheduleAutoSwitch(
			targetSelectionId,
			currentActiveStation._triedProxy ? 14000 : 10000,
		)
	} else if (!isSwitching && !isPlaying && targetSelectionId === activeSelectionId) {
		scheduleAutoSwitch(
			targetSelectionId,
			currentActiveStation._triedProxy ? 14000 : 10000,
		)
	}

	initAudioAnalyzer()
	if (audioContext && audioContext.state === 'suspended') {
		audioContext.resume().catch(() => {})
	}

	updateMediaSession()

	audio
		.play()
		.then(() => {
			if (
				targetSelectionId !== activeSelectionId ||
				(currentAttemptUrl && attemptUrl !== currentAttemptUrl)
			) {
				return
			}
			isPlaying = true
			isSwitching = false
			setControlsState(true)
			updateUIState(true)
		})
		.catch(err => {
			if (
				targetSelectionId !== activeSelectionId ||
				(currentAttemptUrl && attemptUrl !== currentAttemptUrl)
			) {
				return
			}
			if (err && err.name === 'NotAllowedError') {
				clearPlaybackTimers()
				isPlaying = false
				isSwitching = false
				setControlsState(true)
				updateUIState(false)
				if (bannerStatus) bannerStatus.innerText = 'Готово'
				return
			}
			if (!err || err.name !== 'AbortError') {
				attemptProxyFallbackOrFail(
					currentActiveStation,
					targetSelectionId,
					attemptUrl,
				)
			} else {
				isSwitching = false
			}
		})
}

function stopAudio() {
	userPausedManually = true
	pausedAtTimestamp = Date.now()
	isSwitching = false
	clearPlaybackTimers()
	audio.pause()
	isPlaying = false
	setControlsState(true)
	updateUIState(false)
}

audio.addEventListener('canplay', () => {
	clearStallRecoveryTimer()
	isSwitching = false
	setControlsState(true)
	if (bannerStatus.innerText === 'Загрузка...') {
		bannerStatus.innerText = isPlaying ? 'Now Playing' : 'Paused'
	}
})

const rasterizedArtworkCache = new Map()
const pendingArtworkRasterizations = new Set()
let nativeMusicControlsInitialized = false
let nativeMusicControlsCreated = false
let nativeControlsUpdateTimer = null
let lastNativeMusicMetadataKey = ''
let lastNativeIsPlaying = null
let lastWebMediaMetadataKey = ''
let lastWebPlaybackState = ''
let lastNativeActionMsg = ''
let lastNativeActionAt = 0
let lastNativeToggleAt = 0

function isNativeMusicControlsAvailable() {
	return Boolean(
		typeof window !== 'undefined' &&
			(window.cordova || window.Cordova) &&
			window.MusicControls &&
			typeof window.MusicControls.create === 'function',
	)
}

function triggerLockedTrackSwitch(direction) {
	const now = Date.now()
	if (now - lastLockTrackSwitchAt < 180) return
	lastLockTrackSwitchAt = now
	if (direction > 0) {
		playNextStation()
	} else {
		playPrevStation()
	}
}

function getAbsoluteAppAssetUrl(relativePath) {
	try {
		return new URL(relativePath, window.location.href).href
	} catch (e) {
		return relativePath
	}
}

function getWebArtworkMimeType(src) {
	const lower = (src || '').toLowerCase()
	if (lower.startsWith('data:image/png') || /\.png(\?|$)/i.test(lower)) {
		return 'image/png'
	}
	if (lower.startsWith('data:image/webp') || /\.webp(\?|$)/i.test(lower)) {
		return 'image/webp'
	}
	if (lower.startsWith('data:image/gif') || /\.gif(\?|$)/i.test(lower)) {
		return 'image/gif'
	}
	return 'image/jpeg'
}

function resolveWebMediaArtwork(rawSrc) {
	const fallbackUrl = getAbsoluteAppAssetUrl('assets/icons/logo.jpg')
	if (!rawSrc) {
		return [{ src: fallbackUrl, sizes: '256x256', type: 'image/jpeg' }]
	}

	const isSvgSource =
		rawSrc.startsWith('data:image/svg+xml') || /\.svg(\?|$)/i.test(rawSrc)

	if (!isSvgSource) {
		const absoluteSrc =
			rawSrc.startsWith('data:') || rawSrc.startsWith('http')
				? rawSrc
				: getAbsoluteAppAssetUrl(rawSrc)
		const mimeType = getWebArtworkMimeType(absoluteSrc)
		return [{ src: absoluteSrc, sizes: '256x256', type: mimeType }]
	}

	if (rasterizedArtworkCache.has(rawSrc)) {
		return [
			{
				src: rasterizedArtworkCache.get(rawSrc),
				sizes: '256x256',
				type: 'image/png',
			},
		]
	}

	// Rasterize SVG / dynamic vinyl cover to 256x256 PNG once for crisp, low-IPC lock screen art
	if (!pendingArtworkRasterizations.has(rawSrc)) {
		pendingArtworkRasterizations.add(rawSrc)
		const img = new Image()
		img.crossOrigin = 'anonymous'
		img.onload = () => {
			try {
				const canvas = document.createElement('canvas')
				canvas.width = 256
				canvas.height = 256
				const ctx = canvas.getContext('2d')
				if (ctx) {
					ctx.fillStyle = '#070a13'
					ctx.fillRect(0, 0, 256, 256)
					ctx.drawImage(img, 0, 0, 256, 256)
					const pngUrl = canvas.toDataURL('image/png')
					if (rasterizedArtworkCache.size >= 24) {
						const oldestKey = rasterizedArtworkCache.keys().next().value
						rasterizedArtworkCache.delete(oldestKey)
					}
					rasterizedArtworkCache.set(rawSrc, pngUrl)
					if (
						currentActiveStation &&
						mainLogo &&
						(mainLogo.getAttribute('src') === rawSrc || mainLogo.src === rawSrc) &&
						!isNativeMusicControlsAvailable() &&
						'mediaSession' in navigator
					) {
						updateWebMediaSession()
					}
				}
			} catch (e) {}
			pendingArtworkRasterizations.delete(rawSrc)
		}
		img.onerror = () => {
			pendingArtworkRasterizations.delete(rawSrc)
		}
		img.src = rawSrc
	}

	return [{ src: fallbackUrl, sizes: '256x256', type: 'image/jpeg' }]
}

function resolveNativeMusicCover(rawSrc) {
	const defaultCover = 'assets/icons/logo.jpg'
	if (!rawSrc || typeof rawSrc !== 'string') return defaultCover

	let cover = rawSrc.trim()
	if (
		!cover ||
		cover.startsWith('data:') ||
		cover.startsWith('blob:') ||
		/\.svg(\?|#|$)/i.test(cover)
	) {
		return defaultCover
	}

	const androidAssetPrefix = 'file:///android_asset/www/'
	if (cover.startsWith(androidAssetPrefix)) {
		cover = cover.slice(androidAssetPrefix.length)
	} else if (
		window.location &&
		window.location.origin &&
		window.location.origin !== 'null' &&
		cover.startsWith(window.location.origin + '/')
	) {
		cover = cover.slice(window.location.origin.length + 1)
	}

	if (cover.startsWith('assets/')) {
		return cover
	}

	// Only pass remote http(s) covers to Java after WebView confirms the image loaded fast & cleanly;
	// prevents Java HttpURLConnection (which has no timeout) from blocking Cordova's ThreadPool
	if (/^https?:\/\//i.test(cover)) {
		const isRemoteVerified =
			mainLogo &&
			mainLogo.complete &&
			mainLogo.naturalWidth > 0 &&
			(mainLogo.src === rawSrc ||
				mainLogo.getAttribute('src') === rawSrc ||
				mainLogo.currentSrc === rawSrc)
		return isRemoteVerified ? cover : defaultCover
	}

	return defaultCover
}

function clearWebMediaSession() {
	if (!('mediaSession' in navigator)) return
	try {
		navigator.mediaSession.metadata = null
		navigator.mediaSession.playbackState = 'none'
		lastWebMediaMetadataKey = ''
		lastWebPlaybackState = ''
		;[
			'play',
			'pause',
			'stop',
			'previoustrack',
			'nexttrack',
			'seekbackward',
			'seekforward',
			'seekto',
		].forEach(action => {
			setSafeMediaActionHandler(action, null)
		})
	} catch (e) {}
}

function updateWebMediaSession() {
	if (isNativeMusicControlsAvailable() || nativeMusicControlsInitialized) {
		return
	}
	if (!('mediaSession' in navigator) || !currentActiveStation) return

	const trackTitle = currentPlayingTrackTitle || currentActiveStation.name
	const trackArtist = currentPlayingTrackTitle
		? currentActiveStation.name
		: currentGenreVibe || 'Vibe-Cast Radio'
	const trackAlbum = currentGenreVibe || 'Live Radio'
	const rawSrc =
		(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) ||
		currentActiveStation.favicon ||
		'assets/icons/logo.jpg'
	const artwork = resolveWebMediaArtwork(rawSrc)
	const artworkSrc = artwork[0] ? artwork[0].src : ''
	const stationKey =
		currentActiveStation.stationuuid || currentActiveStation.name || ''
	const metadataKey = `${stationKey}|${trackTitle}|${trackArtist}|${trackAlbum}|${artworkSrc}`

	try {
		if (metadataKey !== lastWebMediaMetadataKey) {
			lastWebMediaMetadataKey = metadataKey
			navigator.mediaSession.metadata = new MediaMetadata({
				title: trackTitle,
				artist: trackArtist,
				album: trackAlbum,
				artwork,
			})
			if (typeof navigator.mediaSession.setPositionState === 'function') {
				try {
					navigator.mediaSession.setPositionState()
				} catch (e) {}
			}
		}

		const targetPlaybackState =
			isPlaying || (isSwitching && !userPausedManually) ? 'playing' : 'paused'
		if (targetPlaybackState !== lastWebPlaybackState) {
			lastWebPlaybackState = targetPlaybackState
			navigator.mediaSession.playbackState = targetPlaybackState
		}
	} catch (err) {
		console.warn('MediaSession metadata update skipped:', err)
	}
}

function flushNativeMusicControlsUpdate() {
	nativeControlsUpdateTimer = null
	if (!isNativeMusicControlsAvailable() || !currentActiveStation) return

	const trackTitle = currentPlayingTrackTitle || currentActiveStation.name
	const trackArtist = currentPlayingTrackTitle
		? currentActiveStation.name
		: currentGenreVibe || 'Vibe-Cast Radio'
	const trackAlbum = currentGenreVibe || 'Live Radio'
	const rawSrc =
		(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) ||
		currentActiveStation.favicon ||
		'assets/icons/logo.jpg'
	const cover = resolveNativeMusicCover(rawSrc)
	const stationKey =
		currentActiveStation.stationuuid || currentActiveStation.name || ''
	const metadataKey = `${stationKey}|${trackTitle}|${trackArtist}|${cover}`
	const effectiveIsPlaying = Boolean(
		isPlaying || (isSwitching && !userPausedManually),
	)

	try {
		if (!nativeMusicControlsCreated || metadataKey !== lastNativeMusicMetadataKey) {
			lastNativeMusicMetadataKey = metadataKey
			lastNativeIsPlaying = effectiveIsPlaying
			nativeMusicControlsCreated = false
			window.MusicControls.create(
				{
					track: trackTitle,
					artist: trackArtist,
					album: trackAlbum,
					cover,
					isPlaying: effectiveIsPlaying,
					dismissable: false,
					hasPrev: true,
					hasNext: true,
					hasClose: true,
					hasSkipForward: false,
					hasSkipBackward: false,
					hasScrubbing: false,
					ticker: `${trackTitle} — ${trackArtist}`,
					playIcon: '',
					pauseIcon: '',
					prevIcon: '',
					nextIcon: '',
					closeIcon: '',
					notificationIcon: '',
				},
				() => {
					nativeMusicControlsCreated = true
					// Sync final playback state in case it changed while Java was building the notification
					const latestPlaying = Boolean(
						isPlaying || (isSwitching && !userPausedManually),
					)
					if (
						latestPlaying !== lastNativeIsPlaying &&
						typeof window.MusicControls.updateIsPlaying === 'function'
					) {
						lastNativeIsPlaying = latestPlaying
						window.MusicControls.updateIsPlaying(latestPlaying)
					}
				},
				() => {},
			)
		} else if (lastNativeIsPlaying !== effectiveIsPlaying) {
			lastNativeIsPlaying = effectiveIsPlaying
			if (typeof window.MusicControls.updateIsPlaying === 'function') {
				window.MusicControls.updateIsPlaying(effectiveIsPlaying)
			}
		}

		if (typeof window.MusicControls.storePlaybackState === 'function') {
			window.MusicControls.storePlaybackState(
				{
					stationId: stationKey,
					track: trackTitle,
					artist: trackArtist,
					isPlaying: effectiveIsPlaying,
				},
				() => {},
				() => {},
			)
		}
	} catch (err) {
		console.warn('Native MusicControls update error:', err)
	}
}

function updateNativeMusicControls() {
	if (!isNativeMusicControlsAvailable() || !currentActiveStation) return

	const trackTitle = currentPlayingTrackTitle || currentActiveStation.name
	const trackArtist = currentPlayingTrackTitle
		? currentActiveStation.name
		: currentGenreVibe || 'Vibe-Cast Radio'
	const rawSrc =
		(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) ||
		currentActiveStation.favicon ||
		'assets/icons/logo.jpg'
	const cover = resolveNativeMusicCover(rawSrc)
	const stationKey =
		currentActiveStation.stationuuid || currentActiveStation.name || ''
	const metadataKey = `${stationKey}|${trackTitle}|${trackArtist}|${cover}`
	const effectiveIsPlaying = Boolean(
		isPlaying || (isSwitching && !userPausedManually),
	)

	// Fast synchronous play/pause toggle when notification is already created & metadata didn't change
	if (
		nativeMusicControlsCreated &&
		!nativeControlsUpdateTimer &&
		metadataKey === lastNativeMusicMetadataKey
	) {
		if (lastNativeIsPlaying !== effectiveIsPlaying) {
			lastNativeIsPlaying = effectiveIsPlaying
			try {
				if (typeof window.MusicControls.updateIsPlaying === 'function') {
					window.MusicControls.updateIsPlaying(effectiveIsPlaying)
				}
			} catch (err) {}
		}
		return
	}

	// Coalesce rapid metadata/cover/buffering events so Java ThreadPool isn't flooded with create() calls
	if (nativeControlsUpdateTimer) {
		clearTimeout(nativeControlsUpdateTimer)
	}
	nativeControlsUpdateTimer = setTimeout(flushNativeMusicControlsUpdate, 85)
}

function updateMediaSession() {
	if (!currentActiveStation) return
	if (isNativeMusicControlsAvailable() || nativeMusicControlsInitialized) {
		updateNativeMusicControls()
	} else {
		updateWebMediaSession()
	}
}

function setSafeMediaActionHandler(action, handler) {
	try {
		navigator.mediaSession.setActionHandler(action, handler)
	} catch (e) {}
}

function initMediaSessionActions() {
	if (isNativeMusicControlsAvailable() || nativeMusicControlsInitialized) {
		clearWebMediaSession()
		return
	}
	if ('mediaSession' in navigator) {
		setSafeMediaActionHandler('play', () => {
			if (currentActiveStation) playAudio()
		})
		setSafeMediaActionHandler('pause', () => {
			stopAudio()
		})
		setSafeMediaActionHandler('stop', () => {
			stopAudio()
		})
		setSafeMediaActionHandler('previoustrack', () => {
			triggerLockedTrackSwitch(-1)
		})
		setSafeMediaActionHandler('nexttrack', () => {
			triggerLockedTrackSwitch(1)
		})
		// Disable seek buttons for live radio streams so Prev/Next stay visible
		setSafeMediaActionHandler('seekbackward', null)
		setSafeMediaActionHandler('seekforward', null)
		setSafeMediaActionHandler('seekto', null)
	}
}

function requestAndroidNotificationPermission() {
	try {
		const perms =
			window.cordova &&
			window.cordova.plugins &&
			window.cordova.plugins.permissions
		if (!perms || typeof perms.checkPermission !== 'function') return
		const postNotif =
			perms.POST_NOTIFICATIONS || 'android.permission.POST_NOTIFICATIONS'
		perms.checkPermission(
			postNotif,
			status => {
				if (!status || !status.hasPermission) {
					perms.requestPermission(
						postNotif,
						() => {},
						() => {},
					)
				}
			},
			() => {},
		)
	} catch (e) {}
}

function handleNativeMusicControlsAction(actionPayload) {
	try {
		let message = ''
		try {
			if (typeof actionPayload === 'string') {
				const parsed = JSON.parse(actionPayload)
				message = parsed && parsed.message ? parsed.message : actionPayload
			} else if (actionPayload && actionPayload.message) {
				message = actionPayload.message
			}
		} catch (e) {
			message = typeof actionPayload === 'string' ? actionPayload : ''
		}
		if (!message) return

		const now = Date.now()
		const normalizedGroup = message.replace('music-controls-media-button-', 'music-controls-')
		if (
			(normalizedGroup === lastNativeActionMsg || message === lastNativeActionMsg) &&
			now - lastNativeActionAt < 180
		) {
			return
		}
		lastNativeActionMsg = normalizedGroup
		lastNativeActionAt = now

		switch (message) {
			case 'music-controls-play':
			case 'music-controls-media-button-play':
				if (currentActiveStation && (!isPlaying || audio.paused)) {
					playAudio()
				}
				break
			case 'music-controls-pause':
			case 'music-controls-stop':
			case 'music-controls-media-button-pause':
			case 'music-controls-media-button-stop':
				if (isPlaying || isSwitching || !audio.paused) {
					stopAudio()
				}
				break
			case 'music-controls-toggle-play-pause':
			case 'music-controls-media-button-play-pause':
			case 'music-controls-media-button-headset-hook':
				if (now - lastNativeToggleAt < 250) break
				lastNativeToggleAt = now
				if (currentActiveStation) {
					const activelyPlaying = isPlaying || (isSwitching && !userPausedManually)
					activelyPlaying ? stopAudio() : playAudio()
				}
				break
			case 'music-controls-previous':
			case 'music-controls-media-button-previous':
				triggerLockedTrackSwitch(-1)
				break
			case 'music-controls-next':
			case 'music-controls-media-button-next':
				triggerLockedTrackSwitch(1)
				break
			case 'music-controls-headset-unplugged':
				if (isPlaying || isSwitching || !audio.paused) {
					stopAudio()
				}
				break
			case 'music-controls-destroy':
				nativeMusicControlsCreated = false
				lastNativeMusicMetadataKey = ''
				lastNativeIsPlaying = null
				if (nativeControlsUpdateTimer) {
					clearTimeout(nativeControlsUpdateTimer)
					nativeControlsUpdateTimer = null
				}
				if (isPlaying || isSwitching || !audio.paused) {
					stopAudio()
				}
				break
		}
	} catch (err) {
		console.warn('handleNativeMusicControlsAction failed:', err)
	}
}

function initNativeMusicControls() {
	if (nativeMusicControlsInitialized) return
	if (
		!window.MusicControls ||
		typeof window.MusicControls.subscribe !== 'function'
	) {
		return
	}
	nativeMusicControlsInitialized = true

	// Release WebView's Chromium MediaSession so native MediaSessionCompat has sole lock-screen ownership
	clearWebMediaSession()
	requestAndroidNotificationPermission()

	try {
		window.MusicControls.subscribe(handleNativeMusicControlsAction)
		window.MusicControls.listen()
	} catch (err) {
		console.warn('Failed to init native MusicControls:', err)
	}

	if (currentActiveStation) {
		updateNativeMusicControls()
	}
}

function initKeyboardControls() {
	window.addEventListener('keydown', e => {
		if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
		switch (e.code) {
			case 'Space':
				e.preventDefault()
				if (currentActiveStation) isPlaying ? stopAudio() : playAudio()
				break
			case 'ArrowRight':
				e.preventDefault()
				if (!isSwitching) playNextStation()
				break
			case 'ArrowLeft':
				e.preventDefault()
				if (!isSwitching) playPrevStation()
				break
		}
	})
}

let sleepTotalDurationSec = 0
let sleepFadeSeconds = (() => {
	try {
		const saved = parseInt(localStorage.getItem('radio_sleep_fade_sec'), 10)
		return [0, 10, 30, 60].includes(saved) ? saved : 30
	} catch {
		return 30
	}
})()

const timerEndTimeEl = document.getElementById('timer-end-time')
const timerProgressWrap = document.getElementById('timer-progress-wrap')
const timerProgressBar = document.getElementById('timer-progress-bar')
const timerActiveActions = document.getElementById('timer-active-actions')
const timerAdd5Btn = document.getElementById('timer-add-5')
const timerAdd15Btn = document.getElementById('timer-add-15')
const timerCancelBtn = document.getElementById('timer-cancel-btn')
const timerCustomSlider = document.getElementById('timer-custom-slider')
const timerCustomInput = document.getElementById('timer-custom-input')
const timerCustomReadout = document.getElementById('timer-custom-readout')
const timerMinusBtn = document.getElementById('timer-minus-btn')
const timerPlusBtn = document.getElementById('timer-plus-btn')
const timerApplyCustomBtn = document.getElementById('timer-apply-custom')
const timerFadeButtons = document.querySelectorAll('.timer-fade-btn')

function formatSleepMinutes(mins) {
	if (mins >= 60) {
		const h = Math.floor(mins / 60)
		const m = mins % 60
		return m > 0 ? `${h} ч ${m} мин` : `${h} ч`
	}
	return `${mins} мин`
}

function syncTimerCustomControls(mins) {
	const clamped = Math.max(1, Math.min(240, Math.round(Number(mins) || 25)))
	if (timerCustomSlider) timerCustomSlider.value = String(Math.min(180, clamped))
	if (timerCustomInput) timerCustomInput.value = String(clamped)
	if (timerCustomReadout) timerCustomReadout.textContent = formatSleepMinutes(clamped)
}

function syncTimerPresetHighlight(activeMinutes) {
	timerOptionButtons.forEach(btn => {
		const btnMin = parseInt(btn.getAttribute('data-time'), 10)
		btn.classList.toggle('selected', activeMinutes > 0 && btnMin === activeMinutes)
	})
}

function syncTimerFadeButtons() {
	timerFadeButtons.forEach(btn => {
		const sec = parseInt(btn.getAttribute('data-fade'), 10)
		btn.classList.toggle('selected', sec === sleepFadeSeconds)
	})
}

function setSleepFadeSeconds(sec) {
	sleepFadeSeconds = [0, 10, 30, 60].includes(sec) ? sec : 30
	try {
		localStorage.setItem('radio_sleep_fade_sec', String(sleepFadeSeconds))
	} catch {}
	syncTimerFadeButtons()
}

function startSleepTimerCountdown() {
	if (sleepTimerInterval) clearInterval(sleepTimerInterval)
	if (sleepTimerTimeout) clearTimeout(sleepTimerTimeout)

	updateTimerStatusText()

	sleepTimerInterval = setInterval(() => {
		sleepTimeRemaining--
		if (sleepTimeRemaining <= 0) {
			clearInterval(sleepTimerInterval)
			return
		}
		const minsLeft = Math.ceil(sleepTimeRemaining / 60)
		if (timerBadge) timerBadge.innerText = `${minsLeft}м`
		updateTimerStatusText()
		if (sleepFadeSeconds > 0 && sleepTimeRemaining <= sleepFadeSeconds && sleepTimeRemaining > 0) {
			const fadeFactor = Math.max(0.02, sleepTimeRemaining / sleepFadeSeconds)
			audio.volume = userTargetVolume * fadeFactor
		}
	}, 1000)

	sleepTimerTimeout = setTimeout(() => {
		stopAudio()
		setSleepTimer(0)
		if (timerStatusText) timerStatusText.innerText = 'Станция выключена таймером'
	}, sleepTimeRemaining * 1000)
}

function setSleepTimer(minutes) {
	if (sleepTimerInterval) clearInterval(sleepTimerInterval)
	if (sleepTimerTimeout) clearTimeout(sleepTimerTimeout)

	const safeMins = Math.max(0, Math.min(240, Math.round(Number(minutes) || 0)))

	if (safeMins === 0) {
		sleepTimeRemaining = 0
		sleepTotalDurationSec = 0
		if (timerBadge) timerBadge.classList.add('hidden')
		if (mainTimerBtn) mainTimerBtn.classList.remove('active-timer')
		if (timerStatusText) timerStatusText.innerText = 'Таймер не активен'
		if (timerEndTimeEl) timerEndTimeEl.classList.add('hidden')
		if (timerProgressWrap) timerProgressWrap.classList.add('hidden')
		if (timerActiveActions) timerActiveActions.classList.add('hidden')
		syncTimerPresetHighlight(0)
		audio.volume = userTargetVolume
		return
	}

	sleepTimeRemaining = safeMins * 60
	sleepTotalDurationSec = sleepTimeRemaining
	audio.volume = userTargetVolume
	if (timerBadge) {
		timerBadge.classList.remove('hidden')
		timerBadge.innerText = `${safeMins}м`
	}
	if (mainTimerBtn) mainTimerBtn.classList.add('active-timer')
	if (timerProgressWrap) timerProgressWrap.classList.remove('hidden')
	if (timerActiveActions) timerActiveActions.classList.remove('hidden')
	syncTimerPresetHighlight(safeMins)
	syncTimerCustomControls(safeMins)
	startSleepTimerCountdown()
}

function extendSleepTimer(extraMinutes) {
	if (sleepTimeRemaining <= 0) {
		setSleepTimer(extraMinutes)
		return
	}
	sleepTimeRemaining = Math.min(240 * 60, sleepTimeRemaining + extraMinutes * 60)
	sleepTotalDurationSec = Math.max(sleepTotalDurationSec, sleepTimeRemaining)
	audio.volume = userTargetVolume
	const minsLeft = Math.ceil(sleepTimeRemaining / 60)
	if (timerBadge) {
		timerBadge.classList.remove('hidden')
		timerBadge.innerText = `${minsLeft}м`
	}
	syncTimerPresetHighlight(0)
	startSleepTimerCountdown()
}

function updateTimerStatusText() {
	if (!timerStatusText) return
	const mins = Math.floor(sleepTimeRemaining / 60)
	const secs = sleepTimeRemaining % 60
	timerStatusText.innerText = `Осталось: ${mins}:${secs < 10 ? '0' + secs : secs}`

	if (timerEndTimeEl && sleepTimeRemaining > 0) {
		const end = new Date(Date.now() + sleepTimeRemaining * 1000)
		const hh = String(end.getHours()).padStart(2, '0')
		const mm = String(end.getMinutes()).padStart(2, '0')
		timerEndTimeEl.textContent = `Выключение в ${hh}:${mm}`
		timerEndTimeEl.classList.remove('hidden')
	}
	if (timerProgressBar && sleepTotalDurationSec > 0) {
		const pct = Math.max(0, Math.min(100, (sleepTimeRemaining / sleepTotalDurationSec) * 100))
		timerProgressBar.style.width = `${pct}%`
	}
}

syncTimerFadeButtons()
syncTimerCustomControls(25)

if (timerAdd5Btn) {
	timerAdd5Btn.addEventListener('click', e => {
		e.stopPropagation()
		extendSleepTimer(5)
		animatePress(timerAdd5Btn)
	})
}

if (timerAdd15Btn) {
	timerAdd15Btn.addEventListener('click', e => {
		e.stopPropagation()
		extendSleepTimer(15)
		animatePress(timerAdd15Btn)
	})
}

if (timerCancelBtn) {
	timerCancelBtn.addEventListener('click', e => {
		e.stopPropagation()
		setSleepTimer(0)
		animatePress(timerCancelBtn)
	})
}

if (timerCustomSlider) {
	timerCustomSlider.addEventListener('input', () => {
		syncTimerCustomControls(timerCustomSlider.value)
	})
}

if (timerCustomInput) {
	timerCustomInput.addEventListener('input', () => {
		const val = parseInt(timerCustomInput.value, 10)
		if (!Number.isNaN(val) && val >= 1 && val <= 240) {
			if (timerCustomSlider) timerCustomSlider.value = String(Math.min(180, val))
			if (timerCustomReadout) timerCustomReadout.textContent = formatSleepMinutes(val)
		}
	})
}

if (timerMinusBtn) {
	timerMinusBtn.addEventListener('click', e => {
		e.stopPropagation()
		const cur = parseInt((timerCustomInput && timerCustomInput.value) || '25', 10) || 25
		syncTimerCustomControls(Math.max(1, cur - 5))
		animatePress(timerMinusBtn)
	})
}

if (timerPlusBtn) {
	timerPlusBtn.addEventListener('click', e => {
		e.stopPropagation()
		const cur = parseInt((timerCustomInput && timerCustomInput.value) || '25', 10) || 25
		syncTimerCustomControls(Math.min(240, cur + 5))
		animatePress(timerPlusBtn)
	})
}

if (timerApplyCustomBtn) {
	timerApplyCustomBtn.addEventListener('click', e => {
		e.stopPropagation()
		const mins = parseInt((timerCustomInput && timerCustomInput.value) || (timerCustomSlider && timerCustomSlider.value) || '25', 10)
		if (!Number.isNaN(mins) && mins >= 1) {
			setSleepTimer(mins)
			animatePress(timerApplyCustomBtn)
		}
	})
}

timerFadeButtons.forEach(btn => {
	btn.addEventListener('click', e => {
		e.stopPropagation()
		const sec = parseInt(btn.getAttribute('data-fade'), 10)
		setSleepFadeSeconds(sec)
		animatePress(btn)
	})
})

mainTimerBtn.addEventListener('click', e => {
	e.stopPropagation()
	const eqPopup = document.getElementById('eq-popup')
	if (eqPopup) eqPopup.classList.add('hidden')
	timerPopup.classList.toggle('hidden')
	animatePress(mainTimerBtn)
})

closeTimerPopup.addEventListener('click', e => {
	e.stopPropagation()
	timerPopup.classList.add('hidden')
	animatePress(closeTimerPopup)
})

document.addEventListener('click', e => {
	if (
		!timerPopup.classList.contains('hidden') &&
		!timerPopup.contains(e.target) &&
		e.target !== mainTimerBtn &&
		!e.target.closest('#jp-drawer-timer')
	) {
		timerPopup.classList.add('hidden')
	}
	const eqPopup = document.getElementById('eq-popup')
	if (
		eqPopup &&
		!eqPopup.classList.contains('hidden') &&
		!eqPopup.contains(e.target) &&
		e.target !== mainEqBtn &&
		!e.target.closest('#jp-drawer-eq')
	) {
		eqPopup.classList.add('hidden')
	}
})

timerOptionButtons.forEach(btn => {
	btn.addEventListener('click', e => {
		e.stopPropagation()
		const minutes = parseInt(btn.getAttribute('data-time'), 10)
		setSleepTimer(minutes)
		animatePress(btn)
	})
})

function createAndInjectEqPopup() {
	if (document.getElementById('eq-popup')) return
	const eqPopupDiv = document.createElement('div')
	eqPopupDiv.id = 'eq-popup'
	eqPopupDiv.className = 'timer-popup eq-popup hidden'
	eqPopupDiv.setAttribute('role', 'dialog')
	eqPopupDiv.setAttribute('aria-label', 'Эквалайзер')

	let presetButtonsHtml = ''
	Object.keys(eqPresets).forEach(presetName => {
		presetButtonsHtml += `<button type="button" class="timer-opt-btn eq-preset-btn ${presetName === currentEqPreset ? 'selected' : ''}" data-preset="${presetName}">${presetName}</button>`
	})

	let slidersHtml = ''
	eqFrequencies.forEach((freq, idx) => {
		const label = freq >= 1000 ? `${freq / 1000}k` : `${freq}`
		const ariaLabel = freq >= 1000 ? `${freq / 1000} kHz` : `${freq} Hz`
		slidersHtml += `
      <div class="eq-slider-container">
        <span class="eq-freq-label" title="${ariaLabel}">${label}</span>
        <input type="range" class="eq-band-slider" data-index="${idx}" min="-10" max="10" step="1" value="0" aria-label="${ariaLabel}">
        <span class="eq-val-label" data-index="${idx}">0</span>
      </div>
    `
	})

	const presetDesc = eqPresetDescriptions[currentEqPreset] || ''
	eqPopupDiv.innerHTML = `
    <div class="timer-popup-header">
      <div>
        <h3 id="eq-status-text">Эквалайзер: ${currentEqPreset}</h3>
        <span id="eq-preset-desc" class="eq-subtitle">${presetDesc}</span>
      </div>
      <div class="timer-header-actions">
        <button type="button" id="reset-eq-btn" class="eq-reset-btn">Сброс</button>
        <button type="button" id="close-eq-popup" class="icon-btn timer-close-btn" aria-label="Закрыть эквалайзер">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>
    <div class="timer-section-label">Пресеты звучания (${Object.keys(eqPresets).length})</div>
    <div class="eq-presets-grid">
      ${presetButtonsHtml}
    </div>
    <div class="timer-section-label">Полосы частот (10, дБ)</div>
    <div class="eq-sliders-wrapper">
      ${slidersHtml}
    </div>
  `

	timerPopup.parentNode.insertBefore(eqPopupDiv, timerPopup.nextSibling)

	document.getElementById('close-eq-popup').addEventListener('click', e => {
		e.stopPropagation()
		eqPopupDiv.classList.add('hidden')
		animatePress(e.currentTarget)
	})

	const resetEqBtn = document.getElementById('reset-eq-btn')
	if (resetEqBtn) {
		resetEqBtn.addEventListener('click', e => {
			e.stopPropagation()
			setEqPreset('Flat')
			animatePress(resetEqBtn)
		})
	}

	eqPopupDiv.querySelectorAll('.eq-preset-btn').forEach(btn => {
		btn.addEventListener('click', e => {
			e.stopPropagation()
			setEqPreset(btn.getAttribute('data-preset'))
			animatePress(btn)
		})
	})

	eqPopupDiv.querySelectorAll('.eq-band-slider').forEach(slider => {
		slider.addEventListener('input', () => {
			const idx = parseInt(slider.getAttribute('data-index'), 10)
			const val = parseInt(slider.value, 10)
			if (eqFilters[idx]) eqFilters[idx].gain.value = val
			const labels = eqPopupDiv.querySelectorAll('.eq-val-label')
			if (labels[idx]) labels[idx].innerText = `${val > 0 ? '+' : ''}${val}`
			currentEqPreset = 'Custom'
			const statusEl = document.getElementById('eq-status-text')
			if (statusEl) statusEl.innerText = 'Эквалайзер: Custom'
			const descEl = document.getElementById('eq-preset-desc')
			if (descEl) descEl.innerText = eqPresetDescriptions.Custom
			eqPopupDiv
				.querySelectorAll('.eq-preset-btn')
				.forEach(b => b.classList.remove('selected'))
			saveEqSettings()
			updateEqButtonState()
		})
	})
}

function setEqPreset(presetName) {
	currentEqPreset = presetName
	const popup = document.getElementById('eq-popup')
	if (popup) {
		const statusText = popup.querySelector('#eq-status-text')
		if (statusText) statusText.innerText = `Эквалайзер: ${presetName}`
		const descEl = popup.querySelector('#eq-preset-desc')
		if (descEl) descEl.innerText = eqPresetDescriptions[presetName] || ''
		popup.querySelectorAll('.eq-preset-btn').forEach(b => {
			b.classList.toggle(
				'selected',
				b.getAttribute('data-preset') === presetName,
			)
		})
	}

	const gains = eqPresets[presetName] || eqFrequencies.map(() => 0)
	gains.forEach((gainVal, idx) => {
		if (eqFilters[idx]) eqFilters[idx].gain.value = gainVal
		if (popup) {
			const slider = popup.querySelector(`.eq-band-slider[data-index="${idx}"]`)
			const label = popup.querySelector(`.eq-val-label[data-index="${idx}"]`)
			if (slider) slider.value = gainVal
			if (label) label.innerText = `${gainVal > 0 ? '+' : ''}${gainVal}`
		}
	})
	saveEqSettings()
	updateEqButtonState()
}

function updateEqButtonState() {
	const isActive = currentEqPreset !== 'Flat'
	mainEqBtn.classList.toggle('active', isActive)
}

function saveEqSettings() {
	const currentGains = eqFilters.map(f => f.gain.value)
	localStorage.setItem('radio_eq_preset', currentEqPreset)
	localStorage.setItem('radio_eq_gains', JSON.stringify(currentGains))
}

function applySavedEqSettings() {
	try {
		const savedPreset = localStorage.getItem('radio_eq_preset')
		const savedGains = localStorage.getItem('radio_eq_gains')
		if (savedPreset) currentEqPreset = savedPreset
		if (savedGains && eqFilters.length > 0) {
			const gains = JSON.parse(savedGains)
			if (Array.isArray(gains) && gains.length === eqFrequencies.length) {
				gains.forEach((g, idx) => {
					if (eqFilters[idx]) eqFilters[idx].gain.value = Number(g) || 0
				})
			} else if (eqPresets[currentEqPreset]) {
				setEqPreset(currentEqPreset)
			} else {
				setEqPreset('Flat')
			}
		} else if (currentEqPreset !== 'Flat') {
			setEqPreset(eqPresets[currentEqPreset] ? currentEqPreset : 'Flat')
		}
		updateEqButtonState()
	} catch (e) {
		console.warn('Ошибка восстановления настроек эквалайзера:', e)
	}
}

function syncEqPopupUIElements() {
	const popup = document.getElementById('eq-popup')
	if (!popup) return
	const statusText = popup.querySelector('#eq-status-text')
	if (statusText) statusText.innerText = `Эквалайзер: ${currentEqPreset}`
	const descEl = popup.querySelector('#eq-preset-desc')
	if (descEl) descEl.innerText = eqPresetDescriptions[currentEqPreset] || ''
	popup.querySelectorAll('.eq-preset-btn').forEach(b => {
		b.classList.toggle(
			'selected',
			b.getAttribute('data-preset') === currentEqPreset,
		)
	})
	eqFrequencies.forEach((_, idx) => {
		const gainVal = eqFilters[idx] ? eqFilters[idx].gain.value : 0
		const slider = popup.querySelector(`.eq-band-slider[data-index="${idx}"]`)
		const label = popup.querySelector(`.eq-val-label[data-index="${idx}"]`)
		if (slider) slider.value = gainVal
		if (label) label.innerText = `${gainVal > 0 ? '+' : ''}${gainVal}`
	})
}

mainEqBtn.addEventListener('click', e => {
	e.stopPropagation()
	timerPopup.classList.add('hidden')
	initAudioAnalyzer()
	createAndInjectEqPopup()
	const eqPopup = document.getElementById('eq-popup')
	if (eqPopup) {
		syncEqPopupUIElements()
		eqPopup.classList.toggle('hidden')
	}
	animatePress(mainEqBtn)
})

miniPlayBtn.addEventListener('click', e => {
	e.stopPropagation()
	isPlaying ? stopAudio() : playAudio()
	animatePress(e.currentTarget)
})

mainPlayTrigger.addEventListener('click', () => {
	if (window.__vibeYt && document.body.getAttribute('data-media-mode') === 'yt') {
		window.__vibeYt.togglePlay()
		animatePress(mainPlayTrigger)
		return
	}
	isPlaying ? stopAudio() : playAudio()
	animatePress(mainPlayTrigger)
})

bannerPlayBtn.addEventListener('click', e => {
	e.stopPropagation()
	if (audio.src) isPlaying ? stopAudio() : playAudio()
	animatePress(e.currentTarget)
})

bannerLikeBtn.addEventListener('click', e => {
	e.stopPropagation()
	toggleLike()
	animatePress(e.currentTarget)
})

mainHeartBtn.addEventListener('click', () => {
	if (window.__vibeYt && document.body.getAttribute('data-media-mode') === 'yt') {
		window.__vibeYt.toggleFavorite()
		animatePress(mainHeartBtn)
		return
	}
	toggleLike()
	animatePress(mainHeartBtn)
})

bannerShareBtn.addEventListener('click', e => {
	e.stopPropagation()
	shareStream()
	animatePress(e.currentTarget)
})

mainNextBtn.addEventListener('click', e => {
	if (window.__vibeYt && document.body.getAttribute('data-media-mode') === 'yt') {
		window.__vibeYt.next()
		animatePress(e.currentTarget)
		return
	}
	playNextStation()
	animatePress(e.currentTarget)
})

mainPrevBtn.addEventListener('click', e => {
	if (window.__vibeYt && document.body.getAttribute('data-media-mode') === 'yt') {
		window.__vibeYt.prev()
		animatePress(e.currentTarget)
		return
	}
	playPrevStation()
	animatePress(e.currentTarget)
})

miniNextBtn.addEventListener('click', e => {
	e.stopPropagation()
	playNextStation()
	animatePress(e.currentTarget)
})

miniPrevBtn.addEventListener('click', e => {
	e.stopPropagation()
	playPrevStation()
	animatePress(e.currentTarget)
})

volumeSlider.addEventListener('input', e => {
	const val = e.target.value
	audio.volume = val
	userTargetVolume = parseFloat(val)
	if (window.__vibeYt && typeof window.__vibeYt.setVolume === 'function') {
		window.__vibeYt.setVolume(userTargetVolume)
	}
	volumeLabel.innerText = `Громкость: ${Math.round(val * 100)}%`
	updateSliderBackground(val)
	if (sleepTimeRemaining > 10) audio.volume = userTargetVolume
})

function updateSliderBackground(val) {
	const percentage = val * 100
	const activeColor = cachedThemeAccentHex || '#f7a1b8'
	const trackColor = 'rgba(255, 255, 255, 0.16)'
	volumeSlider.style.background = `linear-gradient(to right, ${activeColor} 0%, ${activeColor} ${percentage}%, ${trackColor} ${percentage}%, ${trackColor} 100%)`
}

tabButtons.forEach(button => {
	button.addEventListener('click', e => {
		const container = document.querySelector('.genre-tabs')
		if (container && container.classList.contains('dragging')) return
		tabButtons.forEach(btn => btn.classList.remove('active'))
		const target = e.currentTarget
		target.classList.add('active')
		loadStations(target.getAttribute('data-genre'))
		animatePress(target)
	})
})

themeToggleBtn.addEventListener('click', e => {
	const isDark = document.body.classList.toggle('dark-mode')
	isDarkThemeActive = isDark
	themeIcon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon'

	const themeMeta = document.querySelector('meta[name="theme-color"]')
	if (themeMeta) {
		themeMeta.setAttribute('content', isDark ? '#0d101d' : '#172ca3')
	}

	updateSliderBackground(volumeSlider.value)
	updateEqButtonState()

	if (isDark && desktopBgOverlay) {
		desktopBgOverlay.classList.remove('preblurred')
		const currentSrc =
			(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) || ''
		if (currentSrc && currentActiveStation) {
			desktopBgOverlay.style.backgroundImage = `url('${currentSrc}')`
		}
	}

	if (isPlaying && analyser) {
		cancelAnimationFrame(animationFrameId)
		const now = performance.now()
		lastFrameTime = now - fpsInterval
		renderAudioFrame(now)
	}

	animatePress(e.currentTarget)

	requestAnimationFrame(() => {
		updateGenreMarquee()

		// Обновляем обложки виниловых плейсхолдеров под новую цветовую тему без блокировки клика
		if (currentActiveStation && mainLogo) {
			if (mainLogo.src && mainLogo.src.startsWith('data:image/svg')) {
				const newPlaceholder = getDynamicPlaceholder(
					currentActiveStation.name,
					currentGenreVibe,
				)
				mainLogo.src = newPlaceholder
				if (miniLogo) miniLogo.src = newPlaceholder
			}
			const isTransparent = isTransparentStationLogo(
				mainLogo.src,
				currentActiveStation,
			)
			const coverBox = mainLogo.closest('.main-cover-container')
			if (coverBox) {
				coverBox.classList.toggle('has-transparent-cover', isTransparent)
			}
		}

		if (!isDark) {
			const activeLogoSrc =
				(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) ||
				'assets/icons/logo.jpg'
			updateLightPlayerBgCover(activeLogoSrc, mainLogo)
		}

		const listGenreTag =
			(currentActiveGenre === 'favorites'
				? 'DEFAULT'
				: currentActiveGenre
			).toUpperCase() || currentGenreVibe
		const dynamicImgs = playlist
			? playlist.querySelectorAll('img[src^="data:image/svg"]')
			: []
		dynamicImgs.forEach(img => {
			const parentLi = img.closest('li')
			const titleEl = parentLi ? parentLi.querySelector('.li-title') : null
			if (titleEl) {
				img.src = getDynamicPlaceholder(titleEl.textContent, listGenreTag)
			}
		})
	})
})

audio.addEventListener('playing', () => {
	clearStallRecoveryTimer()
	if (reconnectTimeout) {
		clearTimeout(reconnectTimeout)
		reconnectTimeout = null
	}
	isSwitching = false
	isPlaying = true
	pausedAtTimestamp = 0
	const playingStation = currentActiveStation
	const playingSelectionId = activeSelectionId
	if (stabilityResetTimeout) {
		clearTimeout(stabilityResetTimeout)
	}
	// Reset reconnect budget once stream stays healthy for 10s
	stabilityResetTimeout = setTimeout(() => {
		stabilityResetTimeout = null
		if (
			playingStation &&
			playingStation === currentActiveStation &&
			playingSelectionId === activeSelectionId &&
			isPlaying &&
			!audio.paused
		) {
			playingStation._reconnectAttempts = 0
			playingStation._retriedStall = false
		}
	}, 10000)
	if (audioContext && audioContext.state === 'suspended') {
		audioContext.resume().catch(() => {})
	}
	setControlsState(true)
	updateUIState(true)
})

audio.addEventListener('pause', () => {
	// Ignore synthetic pause events fired while swapping audio.src across stations
	if (isSwitching) return
	if (!pausedAtTimestamp) {
		pausedAtTimestamp = Date.now()
	}
	isPlaying = false
	updateUIState(false)
})

audio.addEventListener('ended', () => {
	// Live radio streams can close cleanly after edge/server timeouts — seamlessly reconnect instead of stopping
	if (userPausedManually || isSwitching || !currentActiveStation) return
	isPlaying = false
	if (!attemptLiveReconnect(currentActiveStation, activeSelectionId, 'ended')) {
		attemptProxyFallbackOrFail(
			currentActiveStation,
			activeSelectionId,
			currentAttemptUrl,
		)
	}
})

audio.addEventListener('waiting', handleAudioWaiting)

audio.addEventListener('error', () => {
	const failedAttr = audio.getAttribute('src')
	if (!failedAttr || !currentActiveStation || userPausedManually) return
	attemptProxyFallbackOrFail(currentActiveStation, activeSelectionId, failedAttr)
})

audio.addEventListener('stalled', () => {
	if (isPlaying && !userPausedManually && !isSwitching) {
		if (audio.readyState >= 2) {
			streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-loading'
		}
		scheduleStallRecovery(9000)
	}
})

document.addEventListener('visibilitychange', () => {
	if (document.hidden) {
		cancelAnimationFrame(animationFrameId)
		return
	}
	if (currentActiveStation) {
		if (!userPausedManually && !isSwitching && (audio.ended || audio.error)) {
			attemptLiveReconnect(currentActiveStation, activeSelectionId, 'resume')
			return
		}
		if (isPlaying && audio.paused && !userPausedManually && !isSwitching) {
			isPlaying = false
			if (!pausedAtTimestamp) pausedAtTimestamp = Date.now()
			updateUIState(false)
		} else if (!audio.paused && !isPlaying) {
			isPlaying = true
			updateUIState(true)
		}
		if (isPlaying) {
			if (audioContext && audioContext.state === 'suspended') {
				audioContext.resume().catch(() => {})
			}
			if (analyser) {
				cancelAnimationFrame(animationFrameId)
				const now = performance.now()
				lastFrameTime = now - fpsInterval
				renderAudioFrame(now)
			}
		}
		updateMediaSession()
	}
})

window.addEventListener('resize', () => {
	updateGenreMarquee()
	throttledTabsMaskUpdate()
	if (window.innerWidth > 680) {
		closePlayerScreen()
		if (desktopBgOverlay && desktopBgOverlay.classList.contains('preblurred')) {
			desktopBgOverlay.classList.remove('preblurred')
			const currentSrc =
				(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) || ''
			if (currentSrc && currentActiveStation) {
				desktopBgOverlay.style.backgroundImage = `url('${currentSrc}')`
			}
		}
	} else if (isLightMobileOrApk()) {
		const currentSrc =
			(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) ||
			'assets/icons/logo.jpg'
		updateLightPlayerBgCover(currentSrc, mainLogo)
	}
})

function throttledTabsMaskUpdate() {
	if (!isTabsMaskUpdatePending) {
		isTabsMaskUpdatePending = true
		requestAnimationFrame(() => {
			updateTabsMaskState()
			isTabsMaskUpdatePending = false
		})
	}
}

function updateTabsMaskState() {
	const slider = document.querySelector('.genre-tabs')
	const wrapper = document.getElementById('genre-tabs-container')
	if (!slider || !wrapper) return
	const scrollLeft = slider.scrollLeft
	const maxScrollLeft = slider.scrollWidth - slider.clientWidth
	let leftFade = scrollLeft > 2 ? 'transparent 0%, #000 8%' : '#000 0%'
	let rightFade =
		scrollLeft < maxScrollLeft - 2 ? '#000 92%, transparent 100%' : '#000 100%'
	const maskStyle = `linear-gradient(to right, ${leftFade}, ${rightFade})`
	wrapper.style.webkitMaskImage = maskStyle
	wrapper.style.maskImage = maskStyle
}

function initTabsDragScroll() {
	const slider = document.querySelector('.genre-tabs')
	if (!slider) return
	let isDown = false
	let startX, scrollLeft, startY
	let isScrolling = false

	slider.addEventListener('scroll', throttledTabsMaskUpdate)
	slider.addEventListener(
		'wheel',
		e => {
			e.preventDefault()
			slider.scrollLeft +=
				Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
			throttledTabsMaskUpdate()
		},
		{ passive: false },
	)

	slider.addEventListener('mousedown', e => {
		isDown = true
		isScrolling = false
		startX = e.pageX - slider.offsetLeft
		startY = e.pageY - slider.offsetTop
		scrollLeft = slider.scrollLeft
	})

	slider.addEventListener('mouseleave', () => {
		isDown = false
		slider.classList.remove('dragging')
	})

	slider.addEventListener('mouseup', () => {
		isDown = false
		setTimeout(() => slider.classList.remove('dragging'), 10)
	})

	slider.addEventListener('mousemove', e => {
		if (!isDown) return
		const x = e.pageX - slider.offsetLeft
		const y = e.pageY - slider.offsetTop
		if (Math.abs(x - startX) > 5 || Math.abs(y - startY) > 5) {
			isScrolling = true
			slider.classList.add('dragging')
		}
		if (isScrolling) {
			e.preventDefault()
			slider.scrollLeft = scrollLeft - (x - startX) * 1.5
			throttledTabsMaskUpdate()
		}
	})

	setTimeout(updateTabsMaskState, 200)
}

function initPlayerSwipeClose() {
	if (!screenRightEl) return
	let startY = 0
	let currentY = 0
	let isDragging = false

	function getClientY(e) {
		return e.touches ? e.touches[0].clientY : e.clientY
	}

	function handleStart(e) {
		if (document.body.classList.contains('jp-theme')) return
		if (!appWrapper.classList.contains('show-right-screen')) return
		if (
			e.target.closest('input[type="range"]') ||
			e.target.closest('.timer-popup') ||
			e.target.closest('#eq-popup')
		)
			return
		isDragging = true
		startY = getClientY(e)
		currentY = startY
		screenRightEl.classList.add('dragging-player')
	}

	function handleMove(e) {
		if (!isDragging) return
		currentY = getClientY(e)
		const diffY = currentY - startY
		if (diffY > 0) {
			if (e.cancelable) e.preventDefault()
			const maxDist = Math.max(window.innerHeight - 84, 300)
			const dragProgress = Math.min(1, diffY / maxDist)
			const scale = 1 - dragProgress * 0.08
			const radius = Math.min(24, dragProgress * 32)
			const opacity = Math.max(0.2, 1 - dragProgress * 0.75)

			screenRightEl.style.transform = `translateY(${diffY}px) scale(${scale})`
			screenRightEl.style.borderRadius = `${radius}px`
			screenRightEl.style.opacity = `${opacity}`

			if (miniPlayer && miniPlayer.classList.contains('show')) {
				miniPlayer.style.opacity = `${Math.min(1, dragProgress * 1.5)}`
				miniPlayer.style.transform = `translateY(0) scale(${0.95 + dragProgress * 0.05})`
				miniPlayer.style.pointerEvents = 'none'
			}
		} else {
			screenRightEl.style.transform = ''
			screenRightEl.style.borderRadius = ''
			screenRightEl.style.opacity = ''
		}
	}

	function handleEnd() {
		if (!isDragging) return
		isDragging = false
		screenRightEl.classList.remove('dragging-player')
		const diffY = currentY - startY

		if (miniPlayer) {
			miniPlayer.style.opacity = ''
			miniPlayer.style.transform = ''
			miniPlayer.style.pointerEvents = ''
		}

		if (diffY > 80) {
			closePlayerScreen()
		} else {
			screenRightEl.style.transition =
				'transform 0.3s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.3s ease, border-radius 0.3s ease'
			screenRightEl.style.transform = 'translateY(0px) scale(1)'
			screenRightEl.style.borderRadius = '0px'
			screenRightEl.style.opacity = '1'
			setTimeout(() => {
				if (!isDragging) {
					screenRightEl.style.transition = ''
					screenRightEl.style.transform = ''
					screenRightEl.style.borderRadius = ''
					screenRightEl.style.opacity = ''
				}
			}, 320)
		}
	}

	screenRightEl.addEventListener('touchstart', handleStart, { passive: true })
	screenRightEl.addEventListener('touchmove', handleMove, { passive: false })
	screenRightEl.addEventListener('touchend', handleEnd, { passive: true })
}



initLiveMirrors()

const urlParams = new URLSearchParams(window.location.search)
const stationUuid = urlParams.get('station')
const ALLOWED_GENRES = ['lofi', 'chill', 'ambient', 'deep', 'night', 'jazz', 'favorites']
const requestedGenre = (urlParams.get('genre') || 'lofi').toLowerCase()
const targetGenre = ALLOWED_GENRES.includes(requestedGenre) ? requestedGenre : 'lofi'

tabButtons.forEach(btn => {
	btn.classList.toggle('active', btn.getAttribute('data-genre') === targetGenre)
})

if (stationUuid) {
	loader.classList.remove('hidden')
	fetchFromFastestMirror(`/json/stations/byuuid/${stationUuid}`)
		.then(async data => {
			if (data && data.length > 0) {
				const stationData = data[0]
				await loadStations(targetGenre)
				syncCurrentStationIndex()
				const genreUpper = targetGenre.toUpperCase()
				const fallback = genreCovers[genreUpper] || genreCovers['DEFAULT']
				const icon = resolveStationIcon(stationData, null, genreUpper)
				selectStation(stationData, icon, fallback, genreUpper)

				const forcePlayOnInteraction = () => {
					if (audio.paused && isPlaying) audio.play().catch(() => {})
					document.removeEventListener('click', forcePlayOnInteraction)
				}
				document.addEventListener('click', forcePlayOnInteraction)
			} else {
				loadStations(targetGenre)
			}
		})
		.catch(() => loadStations(targetGenre))
} else {
	loadStations(targetGenre)
}

function initSortControls() {
	const sortToggleBtn = document.getElementById('sort-toggle-btn')
	const sortMenu = document.getElementById('sort-menu')
	const sortText = document.getElementById('current-sort-text')
	const sortMenuItems = document.querySelectorAll('.sort-menu-item')

	// Восстанавливаем сохраненный режим сортировки из localStorage если есть
	try {
		const savedSort = localStorage.getItem('vibe_sort_mode')
		if (savedSort && ['popular', 'name', 'bitrate'].includes(savedSort)) {
			currentSortMode = savedSort
		}
	} catch (e) {}

	const sortLabels = {
		popular: 'Популярные',
		name: 'По алфавиту',
		bitrate: 'По качеству',
	}

	const sortIcons = {
		popular: 'fa-arrow-down-wide-short',
		name: 'fa-arrow-down-a-z',
		bitrate: 'fa-bolt',
	}

	function updateSortButtonUI() {
		if (sortText && sortLabels[currentSortMode]) {
			sortText.innerText = sortLabels[currentSortMode]
		}
		const iconEl = sortToggleBtn
			? sortToggleBtn.querySelector('.sort-icon')
			: null
		if (iconEl && sortIcons[currentSortMode]) {
			iconEl.className = `fa-solid ${sortIcons[currentSortMode]} sort-icon`
		}
		sortMenuItems.forEach(item => {
			const itemSort = item.getAttribute('data-sort')
			item.classList.toggle('active', itemSort === currentSortMode)
		})
	}

	updateSortButtonUI()

	if (sortToggleBtn && sortMenu) {
		const toggleSortMenu = e => {
			if (e) e.stopPropagation()
			const isHidden = sortMenu.classList.contains('hidden')
			if (isHidden) {
				sortMenu.classList.remove('hidden')
				sortToggleBtn.classList.add('open')
				sortToggleBtn.setAttribute('aria-expanded', 'true')
			} else {
				sortMenu.classList.add('hidden')
				sortToggleBtn.classList.remove('open')
				sortToggleBtn.setAttribute('aria-expanded', 'false')
			}
		}

		sortToggleBtn.addEventListener('click', toggleSortMenu)

		// Закрытие при клике снаружи
		document.addEventListener('click', e => {
			if (!sortMenu.classList.contains('hidden')) {
				if (!sortToggleBtn.contains(e.target) && !sortMenu.contains(e.target)) {
					sortMenu.classList.add('hidden')
					sortToggleBtn.classList.remove('open')
					sortToggleBtn.setAttribute('aria-expanded', 'false')
				}
			}
		})

		// Закрытие по клавише Escape
		document.addEventListener('keydown', e => {
			if (e.key === 'Escape' && !sortMenu.classList.contains('hidden')) {
				sortMenu.classList.add('hidden')
				sortToggleBtn.classList.remove('open')
				sortToggleBtn.setAttribute('aria-expanded', 'false')
				sortToggleBtn.focus()
			}
		})
	}

	sortMenuItems.forEach(item => {
		item.addEventListener('click', e => {
			e.stopPropagation()
			const mode = item.getAttribute('data-sort')
			if (!mode) return

			currentSortMode = mode
			try {
				localStorage.setItem('vibe_sort_mode', mode)
			} catch (err) {}

			updateSortButtonUI()

			if (sortMenu) {
				sortMenu.classList.add('hidden')
			}
			if (sortToggleBtn) {
				sortToggleBtn.classList.remove('open')
				sortToggleBtn.setAttribute('aria-expanded', 'false')
			}

			// Сортируем текущий список станций и перерисовываем
			if (currentStationsList && currentStationsList.length > 0) {
				currentStationsList = sortStations(currentStationsList, currentSortMode)
				const activeTab = document.querySelector('.tab-btn.active')
				const genreTag =
					currentActiveGenre === 'favorites'
						? 'FAVORITES'
						: activeTab
							? (activeTab.getAttribute('data-genre') || 'lofi').toUpperCase()
							: 'LOFI'
				renderPlaylist(
					currentStationsList,
					genreTag,
					currentActiveGenre === 'favorites',
				)
				syncCurrentStationIndex()
			}
		})
	})
}

initSortControls()
initTabsDragScroll()
initMediaSessionActions()
initKeyboardControls()
initPlayerSwipeClose()
if (typeof renderTopLiveStations === 'function') {
	renderTopLiveStations(fallbackGenreStations.lofi || [])
}

function dismissNativeSplash() {
	if (
		window.navigator &&
		navigator.splashscreen &&
		typeof navigator.splashscreen.hide === 'function'
	) {
		try {
			navigator.splashscreen.hide()
		} catch (e) {
			console.warn('Error hiding native splashscreen:', e)
		}
	}
}

function hideAppSplashScreen() {
	dismissNativeSplash()
	const splash = document.getElementById('app-loader')
	if (splash && !splash.classList.contains('fade-out')) {
		splash.classList.add('fade-out')
		setTimeout(() => {
			if (splash.parentNode) splash.remove()
		}, 500)
	}
}

// Immediately dismiss native splash as soon as device/DOM is ready to show custom HTML loader
document.addEventListener(
	'deviceready',
	() => {
		document.body.classList.add('is-cordova')
		if (isLightMobileOrApk()) {
			const currentSrc =
				(mainLogo && (mainLogo.getAttribute('src') || mainLogo.src)) ||
				'assets/icons/logo.jpg'
			updateLightPlayerBgCover(currentSrc, mainLogo)
		}
		dismissNativeSplash()
		scheduleSplashHide()
		initNativeMusicControls()

		document.addEventListener(
			'resume',
			() => {
				if (currentActiveStation) {
					if (isPlaying && audio.paused && !userPausedManually && !isSwitching) {
						isPlaying = false
						if (!pausedAtTimestamp) pausedAtTimestamp = Date.now()
						updateUIState(false)
					} else if (isPlaying && audioContext && audioContext.state === 'suspended') {
						audioContext.resume().catch(() => {})
					}
					updateNativeMusicControls()
				}
			},
			false,
		)

		// Android physical / gesture back button handler
		document.addEventListener(
			'backbutton',
			e => {
				const eqPopup = document.getElementById('eq-popup')
				if (eqPopup && !eqPopup.classList.contains('hidden')) {
					eqPopup.classList.add('hidden')
					return
				}
				if (timerPopup && !timerPopup.classList.contains('hidden')) {
					timerPopup.classList.add('hidden')
					return
				}
				if (appWrapper && appWrapper.classList.contains('show-right-screen')) {
					closePlayerScreen()
					return
				}
				if (
					window.navigator &&
					navigator.app &&
					typeof navigator.app.exitApp === 'function'
				) {
					navigator.app.exitApp()
				}
			},
			false,
		)
	},
	false,
)

// Check all streams in currentStationsList (or provided list) via /api/check-stream
async function checkStationsHealth(stations = currentStationsList, concurrency = 8) {
	const list = Array.isArray(stations) ? stations : []
	const apiEndpoint = getAppApiUrl('/api/check-stream')
	const results = []
	let idx = 0

	async function worker() {
		while (idx < list.length) {
			const i = idx++
			const st = list[i]
			const rawUrl = getRawStationStreamUrl(st)
			if (!rawUrl) {
				results[i] = { name: st?.name || '', url: '', ok: false, status: 0 }
				continue
			}
			try {
				const res = await fetch(
					`${apiEndpoint}?url=${encodeURIComponent(rawUrl)}`,
					{ signal: createTimeoutSignal(9000) },
				)
				const data = res.ok ? await res.json() : { ok: false, status: res.status }
				results[i] = {
					name: st.name,
					stationuuid: st.stationuuid,
					url: rawUrl,
					ok: Boolean(data.ok),
					status: data.status || 0,
					contentType: data.contentType || '',
				}
			} catch (err) {
				results[i] = {
					name: st.name,
					stationuuid: st.stationuuid,
					url: rawUrl,
					ok: false,
					status: 0,
					error: err.message,
				}
			}
		}
	}

	await Promise.all(
		Array.from({ length: Math.min(concurrency, Math.max(1, list.length)) }, () =>
			worker(),
		),
	)
	return results
}

if (typeof window !== 'undefined') {
	window.checkStationsHealth = checkStationsHealth
}

// Ensure splash logo completes its full animation cycle before fading out
const SPLASH_MIN_DURATION_MS = 2600
let splashHideScheduled = false

function animateSplashProgress() {
	const fill = document.getElementById('splash-progress-fill')
	const sub = document.getElementById('splash-subtitle')
	if (!fill) return
	const steps = [
		{ delay: 40, pct: 26, text: 'Настраиваем волну...' },
		{ delay: 720, pct: 58, text: 'Подключаем радиоканалы...' },
		{ delay: 1480, pct: 84, text: 'Готовим атмосферу...' },
		{ delay: 2150, pct: 100, text: 'Готово к эфиру' },
	]
	steps.forEach(step => {
		setTimeout(() => {
			if (fill) fill.style.width = `${step.pct}%`
			if (sub && document.getElementById('app-loader')) {
				sub.textContent = step.text
			}
		}, step.delay)
	})
}

animateSplashProgress()

function scheduleSplashHide() {
	if (splashHideScheduled) return
	splashHideScheduled = true
	const elapsed =
		typeof performance !== 'undefined' && typeof performance.now === 'function'
			? performance.now()
			: 0
	const remaining = Math.max(0, SPLASH_MIN_DURATION_MS - elapsed)
	setTimeout(hideAppSplashScreen, remaining)
}

if (
	document.readyState === 'complete' ||
	document.readyState === 'interactive'
) {
	dismissNativeSplash()
	scheduleSplashHide()
} else {
	window.addEventListener('DOMContentLoaded', () => {
		dismissNativeSplash()
	})
	window.addEventListener('load', () => {
		dismissNativeSplash()
		scheduleSplashHide()
	})
}

// Guaranteed failsafe timer
setTimeout(hideAppSplashScreen, 3500)


// === Japanese Minimalist Teal & Pink UI Controller ===
;(function initJapaneseRadioUI() {
	const GENRE_TITLES = {
		lofi: 'Lo-Fi Radio',
		chill: 'Chill Radio',
		ambient: 'Ambient Radio',
		deep: 'Deep Radio',
		night: 'Night Radio',
		jazz: 'Jazz Radio',
		favorites: 'Избранное',
	}

	const body = document.body
	const headerTitle = document.getElementById('jp-header-title')
	const menuBtn = document.getElementById('jp-menu-btn')
	const drawer = document.getElementById('jp-drawer')
	const drawerBackdrop = document.getElementById('jp-drawer-backdrop')
	const drawerClose = document.getElementById('jp-drawer-close')
	const drawerItems = document.querySelectorAll('.jp-drawer-item')
	const drawerEq = document.getElementById('jp-drawer-eq')
	const drawerTimer = document.getElementById('jp-drawer-timer')
	const navBtns = document.querySelectorAll('.jp-nav-btn')
	const showAllBtn = document.getElementById('jp-show-all-btn')
	const catalogSection = document.getElementById('jp-catalog-section')
	const catalogHeading = document.getElementById('jp-catalog-heading')
	const settingsSection = document.getElementById('jp-settings-section')
	const searchInput = document.getElementById('jp-search-input')
	const volToggle = document.getElementById('jp-volume-toggle')
	const volPopover = document.getElementById('jp-volume-popover')
	const volIcon = document.getElementById('jp-vol-icon')
	const curatedCards = document.querySelectorAll('.jp-pl-card')

	body.setAttribute('data-jp-view', 'home')

	function syncHeaderAndDrawer(genre) {
		const g = (genre || 'lofi').toLowerCase()
		if (headerTitle) headerTitle.textContent = GENRE_TITLES[g] || 'Lo-Fi Radio'
		drawerItems.forEach(item => {
			item.classList.toggle('active', item.getAttribute('data-drawer-genre') === g)
		})
	}

	let isScrollLocked = false
	let lockedScrollY = 0

	function blockBackgroundScroll(e) {
		if (!isScrollLocked) return
		const target = e.target
		if (target && target.closest && target.closest('input[type="range"]')) return
		const scrollableOverlay =
			target && target.closest
				? target.closest('.jp-drawer-nav, #eq-popup, #timer-popup')
				: null
		if (!scrollableOverlay) {
			if (e.cancelable) e.preventDefault()
			return
		}
		if (scrollableOverlay.scrollHeight <= scrollableOverlay.clientHeight + 1) {
			if (e.cancelable) e.preventDefault()
		}
	}

	document.addEventListener('touchmove', blockBackgroundScroll, { passive: false, capture: true })
	document.addEventListener('wheel', blockBackgroundScroll, { passive: false, capture: true })

	function syncScrollLock() {
		const eqPopupEl = document.getElementById('eq-popup')
		const timerPopupEl = document.getElementById('timer-popup')
		const isOverlayOpen =
			(drawer && !drawer.classList.contains('hidden')) ||
			(eqPopupEl && !eqPopupEl.classList.contains('hidden')) ||
			(timerPopupEl && !timerPopupEl.classList.contains('hidden'))

		if (isOverlayOpen && !isScrollLocked) {
			lockedScrollY = window.scrollY || window.pageYOffset || 0
			isScrollLocked = true
			body.classList.add('jp-scroll-locked')
			if (window.innerWidth <= 900) {
				body.style.top = `-${lockedScrollY}px`
			}
		} else if (!isOverlayOpen && isScrollLocked) {
			isScrollLocked = false
			body.classList.remove('jp-scroll-locked')
			body.style.top = ''
			if (window.innerWidth <= 900) {
				window.scrollTo(0, lockedScrollY)
			}
		}
	}

	function setDrawerOpen(open) {
		if (!drawer || !drawerBackdrop) return
		drawer.classList.toggle('hidden', !open)
		drawerBackdrop.classList.toggle('hidden', !open)
		if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false')
		syncScrollLock()
	}

	const overlayClassObserver = new MutationObserver(() => syncScrollLock())
	if (drawer) overlayClassObserver.observe(drawer, { attributes: true, attributeFilter: ['class'] })
	const initialTimerPopup = document.getElementById('timer-popup')
	if (initialTimerPopup) {
		overlayClassObserver.observe(initialTimerPopup, { attributes: true, attributeFilter: ['class'] })
		if (initialTimerPopup.parentNode) {
			const childObserver = new MutationObserver(() => {
				const eqEl = document.getElementById('eq-popup')
				if (eqEl && !eqEl.dataset.scrollObserved) {
					eqEl.dataset.scrollObserved = '1'
					overlayClassObserver.observe(eqEl, { attributes: true, attributeFilter: ['class'] })
					syncScrollLock()
				}
			})
			childObserver.observe(initialTimerPopup.parentNode, { childList: true })
		}
	}
	syncScrollLock()

	if (menuBtn) menuBtn.addEventListener('click', () => setDrawerOpen(true))
	if (drawerClose) drawerClose.addEventListener('click', () => setDrawerOpen(false))
	if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => setDrawerOpen(false))

	drawerItems.forEach(item => {
		item.addEventListener('click', () => {
			const g = item.getAttribute('data-drawer-genre')
			setDrawerOpen(false)
			if (!g) return
			tabButtons.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-genre') === g))
			syncHeaderAndDrawer(g)
			if (g === 'favorites') {
				setView('favorites')
			} else {
				setView('home')
				body.classList.add('jp-expanded-catalog')
				if (showAllBtn) showAllBtn.textContent = 'Скрыть'
				loadStations(g)
			}
		})
	})

	if (drawerEq) {
		drawerEq.addEventListener('click', () => {
			setDrawerOpen(false)
			const eqBtn = document.getElementById('main-eq-btn')
			if (eqBtn) eqBtn.click()
		})
	}

	if (drawerTimer) {
		drawerTimer.addEventListener('click', () => {
			setDrawerOpen(false)
			const tBtn = document.getElementById('main-timer-btn')
			if (tBtn) tBtn.click()
		})
	}

	const contentScroll = document.querySelector('.jp-content-scroll')

	function scrollToTopSmooth() {
		try {
			window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
		} catch {
			window.scrollTo(0, 0)
			if (document.documentElement) document.documentElement.scrollTop = 0
			if (document.body) document.body.scrollTop = 0
		}
		if (contentScroll) {
			try {
				contentScroll.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
			} catch {
				contentScroll.scrollTop = 0
			}
		}
	}

	function setView(view, options = {}) {
		const { collapseCatalog = false, scrollTop = true } = options
		body.setAttribute('data-jp-view', view)
		navBtns.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-nav') === view))
		if (settingsSection) {
			settingsSection.classList.toggle('hidden', view !== 'settings')
		}
		if (view === 'favorites') {
			if (catalogHeading) catalogHeading.textContent = 'Избранное'
			syncHeaderAndDrawer('favorites')
			tabButtons.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-genre') === 'favorites'))
			loadStations('favorites')
		} else if (view === 'search') {
			if (catalogHeading) catalogHeading.textContent = 'Поиск станций'
			if (searchInput) setTimeout(() => {
				try {
					searchInput.focus({ preventScroll: true })
				} catch {
					searchInput.focus()
				}
			}, 60)
		} else if (view === 'home') {
			if (collapseCatalog) {
				body.classList.remove('jp-expanded-catalog')
				if (showAllBtn) showAllBtn.textContent = 'Все'
			}
			if (catalogHeading) catalogHeading.textContent = 'Эфир'
			const activeTab = document.querySelector('.tab-btn.active')
			const currentG = activeTab ? activeTab.getAttribute('data-genre') : 'lofi'
			if (currentG === 'favorites') {
				tabButtons.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-genre') === 'lofi'))
				syncHeaderAndDrawer('lofi')
				loadStations('lofi')
			} else {
				syncHeaderAndDrawer(currentG)
			}
		}
		if (scrollTop) {
			requestAnimationFrame(() => scrollToTopSmooth())
		}
	}

	if (headerTitle) {
		headerTitle.addEventListener('click', e => {
			e.preventDefault()
			setView('home', { collapseCatalog: true, scrollTop: true })
		})
	}

	navBtns.forEach(btn => {
		btn.addEventListener('click', () => {
			const view = btn.getAttribute('data-nav')
			if (!view) return
			if (view === 'home') {
				setView('home', { collapseCatalog: true, scrollTop: true })
			} else {
				setView(view, { scrollTop: true })
			}
		})
	})

	if (showAllBtn) {
		showAllBtn.addEventListener('click', () => {
			if (window.innerWidth <= 900) {
				const expanded = body.classList.toggle('jp-expanded-catalog')
				showAllBtn.textContent = expanded ? 'Подборка' : 'Все'
				if (expanded && catalogSection) {
					catalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
				}
			} else if (catalogSection) {
				catalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
				if (searchInput) searchInput.focus({ preventScroll: true })
			}
		})
	}

	// Wire curated atmospheric playlist cards to real live radio genres
	curatedCards.forEach(card => {
		card.addEventListener('click', async () => {
			const genre = card.getAttribute('data-curated-genre') || 'lofi'
			const title = card.getAttribute('data-curated-title') || 'Ночной дождь'
			const sub = card.getAttribute('data-curated-sub') || 'Тихий город'

			curatedCards.forEach(c => c.classList.toggle('active', c === card))
			tabButtons.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-genre') === genre))
			syncHeaderAndDrawer(genre)

			if (bannerStationName) bannerStationName.innerText = title
			if (bannerStatus) bannerStatus.innerText = sub

			await loadStations(genre)
			if (currentStationsList && currentStationsList.length > 0) {
				const firstStation = currentStationsList[0]
				const genreUpper = genre.toUpperCase()
				const fallback = genreCovers[genreUpper] || genreCovers['DEFAULT']
				const icon = resolveStationIcon(firstStation, null, genreUpper)
				selectStation(firstStation, icon, fallback, genreUpper)
				// Preserve atmospheric mood title until user picks a specific stream
				if (bannerStationName) bannerStationName.innerText = title
			}
		})
	})

	// Keep header title in sync when user clicks genre tabs directly
	tabButtons.forEach(btn => {
		btn.addEventListener('click', () => {
			const g = btn.getAttribute('data-genre')
			if (g) syncHeaderAndDrawer(g)
			if (searchInput) searchInput.value = ''
		})
	})

	// Live search filtering on rendered station rows
	if (searchInput) {
		searchInput.addEventListener('input', () => {
			const q = searchInput.value.trim().toLowerCase()
			const items = playlist ? playlist.querySelectorAll('li') : []
			let visible = 0
			items.forEach(li => {
				if (li.classList.contains('empty-msg')) return
				const text = (li.textContent || '').toLowerCase()
				const match = !q || text.includes(q)
				li.style.display = match ? '' : 'none'
				if (match) visible++
			})
			const countEl = document.getElementById('stations-count')
			if (countEl) countEl.textContent = String(visible)
		})
	}

	// Volume popover toggle & icon update
	if (volToggle && volPopover) {
		volToggle.addEventListener('click', e => {
			e.stopPropagation()
			const willOpen = volPopover.classList.contains('hidden')
			volPopover.classList.toggle('hidden', !willOpen)
			volToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false')
		})
		document.addEventListener('click', e => {
			if (!volPopover.classList.contains('hidden') && !volPopover.contains(e.target) && !volToggle.contains(e.target)) {
				volPopover.classList.add('hidden')
				volToggle.setAttribute('aria-expanded', 'false')
			}
		})
	}

	if (volumeSlider && volIcon) {
		const syncVolIcon = () => {
			const v = parseFloat(volumeSlider.value)
			volIcon.className = v <= 0.01 ? 'fa-solid fa-volume-xmark' : v < 0.5 ? 'fa-solid fa-volume-low' : 'fa-solid fa-volume-high'
		}
		volumeSlider.addEventListener('input', syncVolIcon)
		syncVolIcon()
	}

	// Escape closes drawer / popovers
	document.addEventListener('keydown', e => {
		if (e.key === 'Escape') {
			setDrawerOpen(false)
			if (volPopover) volPopover.classList.add('hidden')
		}
	})

	// Rainy-window color theme picker in Settings
	const COLOR_THEMES = {
		sakura: 'Сакура',
		rain: 'Дождь',
		amber: 'Огни',
		monstera: 'Монстера',
		twilight: 'Сумерки',
	}
	const themeSwatches = document.querySelectorAll('[data-color-theme-btn]')
	const themeCurrentLabel = document.getElementById('jp-theme-current-label')

	function applyColorTheme(themeKey, persist = true) {
		const validKey = COLOR_THEMES[themeKey] ? themeKey : 'sakura'
		if (validKey === 'sakura') {
			document.documentElement.removeAttribute('data-color-theme')
		} else {
			document.documentElement.setAttribute('data-color-theme', validKey)
		}
		if (persist) {
			try {
				localStorage.setItem('vibe_color_theme', validKey)
			} catch {}
		}
		if (themeCurrentLabel) {
			themeCurrentLabel.textContent = COLOR_THEMES[validKey]
		}
		themeSwatches.forEach(btn => {
			const isSelected = btn.getAttribute('data-color-theme-btn') === validKey
			btn.classList.toggle('active', isSelected)
			btn.setAttribute('aria-checked', isSelected ? 'true' : 'false')
		})
		if (typeof refreshThemeAccentCache === 'function') refreshThemeAccentCache()
		if (volumeSlider && typeof updateSliderBackground === 'function') {
			updateSliderBackground(volumeSlider.value)
		}
		if (typeof drawLayeredWave === 'function') {
			drawLayeredWave(isPlaying ? 0.35 : 0.16)
		}
	}

	let initialColorTheme = 'sakura'
	try {
		const savedColorTheme = localStorage.getItem('vibe_color_theme')
		if (savedColorTheme && COLOR_THEMES[savedColorTheme]) {
			initialColorTheme = savedColorTheme
		}
	} catch {}
	applyColorTheme(initialColorTheme, false)

	themeSwatches.forEach(btn => {
		btn.addEventListener('click', () => {
			const chosen = btn.getAttribute('data-color-theme-btn') || 'sakura'
			applyColorTheme(chosen, true)
			animatePress(btn)
		})
	})

	// =========================================================
	// Live YouTube Music Mode Controller (IFrame Player API)
	// =========================================================
	const YT_CATEGORY_TITLES = {
		lofi: 'YouTube · Lo-Fi',
		future_garage: 'YouTube · Future Garage',
		deep_house: 'YouTube · Deep House',
		chill: 'YouTube · Chillout',
		ambient: 'YouTube · Ambient',
		jazz: 'YouTube · Jazz',
		synthwave: 'YouTube · Synthwave',
		favorites: 'YouTube · Избранное',
	}
	const YT_FAVORITES_KEY = 'vibe_yt_favorites'

	const modeSwitchBtns = document.querySelectorAll('[data-drawer-mode]')
	const drawerRadioPanel = document.getElementById('jp-drawer-radio-panel')
	const drawerYtPanel = document.getElementById('jp-drawer-yt-panel')
	const drawerYtItems = document.querySelectorAll('.jp-drawer-yt-item[data-yt-category]')
	const ytTabs = document.querySelectorAll('.jp-yt-tab[data-yt-tab]')
	const ytCatalogSection = document.getElementById('jp-yt-catalog-section')
	const ytHeading = document.getElementById('jp-yt-heading')
	const ytCountEl = document.getElementById('jp-yt-count')
	const ytSearchInput = document.getElementById('jp-yt-search-input')
	const ytSearchGoBtn = document.getElementById('jp-yt-search-go-btn')
	const ytLoader = document.getElementById('jp-yt-loader')
	const ytList = document.getElementById('jp-yt-list')
	const backToRadioBtn = document.getElementById('jp-back-to-radio-btn')

	const ytStage = document.getElementById('jp-yt-stage')
	const ytPlayerSlot = document.getElementById('jp-yt-player-slot')
	const ytStatus = document.getElementById('jp-yt-status')
	const ytStatusSpinner = document.getElementById('jp-yt-status-spinner')
	const ytStatusText = document.getElementById('jp-yt-status-text')
	const ytNextFallbackBtn = document.getElementById('jp-yt-next-fallback-btn')
	const ytOpenExtBtn = document.getElementById('jp-yt-open-ext-btn')

	let mediaMode = 'radio'
	let activeYtCategory = 'lofi'
	let activeYtQuery = ''
	let ytStreams = []
	let activeYtStream = null
	let ytPlaying = false
	let ytPlayer = null
	let ytPlayerReady = false
	let pendingYtVideoId = null
	let ytLoadToken = 0
	const ytCategoryCache = new Map()

	function loadYtFavorites() {
		try {
			const raw = localStorage.getItem(YT_FAVORITES_KEY)
			const parsed = raw ? JSON.parse(raw) : []
			return Array.isArray(parsed) ? parsed.filter(s => s && s.id) : []
		} catch {
			return []
		}
	}

	function saveYtFavorites(list) {
		try {
			localStorage.setItem(YT_FAVORITES_KEY, JSON.stringify(list))
		} catch {}
	}

	function isYtFavorite(stream) {
		if (!stream || !stream.id) return false
		return loadYtFavorites().some(item => item.id === stream.id)
	}

	function setDrawerPanel(mode) {
		const isYt = mode === 'yt'
		modeSwitchBtns.forEach(btn => {
			const active = btn.getAttribute('data-drawer-mode') === (isYt ? 'yt' : 'radio')
			btn.classList.toggle('active', active)
			btn.setAttribute('aria-selected', active ? 'true' : 'false')
		})
		if (drawerRadioPanel) drawerRadioPanel.classList.toggle('hidden', isYt)
		if (drawerYtPanel) drawerYtPanel.classList.toggle('hidden', !isYt)
	}

	function setYtStatus(message, { loading = false, showNext = false, extUrl = '' } = {}) {
		if (!ytStatus) return
		if (!message) {
			ytStatus.classList.add('hidden')
			return
		}
		ytStatus.classList.remove('hidden')
		if (ytStatusText) ytStatusText.textContent = message
		if (ytStatusSpinner) ytStatusSpinner.classList.toggle('hidden', !loading)
		if (ytNextFallbackBtn) ytNextFallbackBtn.classList.toggle('hidden', !showNext)
		if (ytOpenExtBtn) {
			if (extUrl && /^https:\/\/www\.youtube\.com\/watch\?v=/.test(extUrl)) {
				ytOpenExtBtn.href = extUrl
				ytOpenExtBtn.classList.remove('hidden')
			} else {
				ytOpenExtBtn.classList.add('hidden')
			}
		}
	}

	function getTargetVolumePercent() {
		const raw = volumeSlider ? parseFloat(volumeSlider.value) : 0.6
		const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0.6
		return Math.round(clamped * 100)
	}

	function syncYtTransportUI() {
		if (mediaMode !== 'yt') return
		if (mainPlayBtn) {
			mainPlayBtn.className = ytPlaying
				? 'fa-solid fa-pause main-play-icon'
				: 'fa-solid fa-play main-play-icon'
		}
		if (mainHeartIcon) {
			const fav = isYtFavorite(activeYtStream)
			mainHeartIcon.className = fav
				? 'fa-solid fa-heart heart-icon liked-heart'
				: 'fa-regular fa-heart heart-icon'
		}
		if (ytList) {
			ytList.querySelectorAll('li[data-yt-id]').forEach(li => {
				const isCurrent = Boolean(activeYtStream && li.getAttribute('data-yt-id') === activeYtStream.id)
				li.classList.toggle('active-station', isCurrent)
				li.classList.toggle('is-playing', isCurrent && ytPlaying)
			})
		}
	}

	let ytIframe = null
	let ytIframeVideoId = ''
	let ytAutoSkipCount = 0

	function buildYtEmbedUrl(videoId, autoplay = true) {
		const params = new URLSearchParams({
			autoplay: autoplay ? '1' : '0',
			playsinline: '1',
			rel: '0',
			modestbranding: '1',
			iv_load_policy: '3',
			enablejsapi: '1',
		})
		return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`
	}

	function sendYtCommand(func, args = []) {
		if (!ytIframe || !ytIframe.contentWindow) return false
		try {
			ytIframe.contentWindow.postMessage(
				JSON.stringify({ event: 'command', func, args }),
				'*',
			)
			return true
		} catch {
			return false
		}
	}

	function mountYtIframe(videoId, autoplay = true) {
		if (!ytPlayerSlot || !videoId) return
		const src = buildYtEmbedUrl(videoId, autoplay)

		if (!ytIframe) {
			const iframe = document.createElement('iframe')
			iframe.id = 'jp-yt-iframe-target'
			iframe.title = 'YouTube Live Music Player'
			iframe.setAttribute(
				'allow',
				'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen',
			)
			iframe.setAttribute('allowfullscreen', '')
			iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
			iframe.setAttribute('frameborder', '0')
			iframe.style.width = '100%'
			iframe.style.height = '100%'
			iframe.style.border = '0'
			iframe.addEventListener('load', () => {
				try {
					iframe.contentWindow.postMessage(
						JSON.stringify({ event: 'listening', id: 'jp-yt-iframe-target' }),
						'*',
					)
				} catch {}
				setTimeout(() => {
					sendYtCommand('setVolume', [getTargetVolumePercent()])
					if (autoplay) sendYtCommand('playVideo', [])
				}, 400)
			})
			ytPlayerSlot.innerHTML = ''
			ytPlayerSlot.appendChild(iframe)
			ytIframe = iframe
		}

		ytIframeVideoId = videoId
		ytIframe.src = src
		ytPlayerReady = true
	}

	// Listen to YouTube embed postMessage state/error updates
	window.addEventListener('message', event => {
		if (!ytIframe || !event || event.source !== ytIframe.contentWindow) return
		let msg = event.data
		if (typeof msg === 'string') {
			try {
				msg = JSON.parse(msg)
			} catch {
				return
			}
		}
		if (!msg || typeof msg !== 'object') return

		if (msg.event === 'infoDelivery' && msg.info && typeof msg.info.playerState === 'number') {
			const st = msg.info.playerState
			if (st === 1) {
				ytAutoSkipCount = 0
				setYtStatus('')
				ytPlaying = true
				syncYtTransportUI()
			} else if (st === 2 || st === 0) {
				ytPlaying = false
				syncYtTransportUI()
			}
		} else if (msg.event === 'onStateChange' && typeof msg.info === 'number') {
			if (msg.info === 1) {
				ytAutoSkipCount = 0
				setYtStatus('')
				ytPlaying = true
				syncYtTransportUI()
			} else if (msg.info === 2 || msg.info === 0) {
				ytPlaying = false
				syncYtTransportUI()
			}
		} else if (msg.event === 'onError') {
			ytPlaying = false
			const errCode = Number(msg.info)
			const canSkip = ytStreams.length > 1 && ytAutoSkipCount < 3
			if (canSkip && [100, 101, 150, 153].includes(errCode)) {
				ytAutoSkipCount++
				stepYtStream(1)
				return
			}
			setYtStatus('Этот эфир недоступен для встраивания', {
				showNext: true,
				extUrl: activeYtStream ? activeYtStream.url : '',
			})
			syncYtTransportUI()
		}
	})

	function ensureYtPlayer(initialVideoId) {
		if (!initialVideoId) return
		mountYtIframe(initialVideoId, true)
	}

	function pauseYtPlayback() {
		if (ytIframe) {
			sendYtCommand('pauseVideo', [])
		}
		ytPlaying = false
	}

	function setMediaMode(nextMode) {
		const normalized = nextMode === 'yt' ? 'yt' : 'radio'
		mediaMode = normalized
		body.setAttribute('data-media-mode', normalized)
		setDrawerPanel(normalized)

		if (normalized === 'yt') {
			if (isPlaying && typeof stopAudio === 'function') {
				stopAudio()
			}
			if (ytStage) ytStage.classList.remove('hidden')
			if (ytCatalogSection) ytCatalogSection.classList.remove('hidden')
			if (settingsSection) settingsSection.classList.add('hidden')
			if (body.getAttribute('data-jp-view') === 'settings') {
				body.setAttribute('data-jp-view', 'home')
				navBtns.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-nav') === 'home'))
			}
			if (headerTitle) {
				headerTitle.textContent = activeYtQuery
					? `YouTube · ${activeYtQuery}`
					: YT_CATEGORY_TITLES[activeYtCategory] || 'YouTube Live'
			}
			if (!activeYtStream) {
				setYtStatus('Выберите эфир из списка ниже', { loading: false })
			} else {
				setYtStatus('')
			}
			syncYtTransportUI()
		} else {
			pauseYtPlayback()
			setYtStatus('')
			if (ytStage) ytStage.classList.add('hidden')
			if (ytCatalogSection) ytCatalogSection.classList.add('hidden')
			const activeTab = document.querySelector('.tab-btn:not(.jp-yt-tab).active')
			const currentG = activeTab ? activeTab.getAttribute('data-genre') : 'lofi'
			syncHeaderAndDrawer(currentG || 'lofi')
			if (typeof updateUIState === 'function') updateUIState(isPlaying)
			if (typeof updateHeartState === 'function') updateHeartState()
		}
	}

	function playYtStream(stream) {
		if (!stream || !stream.id) return
		activeYtStream = stream
		if (mediaMode !== 'yt') setMediaMode('yt')
		if (isPlaying && typeof stopAudio === 'function') stopAudio()

		// Hide overlay immediately so the native YouTube player is always visible & clickable
		setYtStatus('')
		ytPlaying = true
		ensureYtPlayer(stream.id)
		syncYtTransportUI()
	}

	function toggleYtFavorite(stream) {
		const target = stream || activeYtStream
		if (!target || !target.id) return
		const list = loadYtFavorites()
		const idx = list.findIndex(item => item.id === target.id)
		if (idx >= 0) {
			list.splice(idx, 1)
		} else {
			list.unshift({
				id: target.id,
				title: target.title || 'YouTube Live',
				channel: target.channel || 'YouTube',
				thumbnail: target.thumbnail || `https://i.ytimg.com/vi/${target.id}/hqdefault.jpg`,
				viewersLabel: target.viewersLabel || '',
				url: target.url || `https://www.youtube.com/watch?v=${target.id}`,
			})
		}
		saveYtFavorites(list)
		if (activeYtCategory === 'favorites' && !activeYtQuery) {
			ytStreams = list
			renderYtList()
		} else if (ytList) {
			ytList.querySelectorAll('li[data-yt-id]').forEach(li => {
				if (li.getAttribute('data-yt-id') === target.id) {
					const favBtn = li.querySelector('.jp-yt-fav-btn')
					if (favBtn) {
						const nowFav = idx < 0
						favBtn.classList.toggle('is-fav', nowFav)
						const ic = favBtn.querySelector('i')
						if (ic) ic.className = nowFav ? 'fa-solid fa-heart' : 'fa-regular fa-heart'
					}
				}
			})
		}
		syncYtTransportUI()
	}

	function renderYtList() {
		if (!ytList) return
		const q = ytSearchInput && !activeYtQuery ? ytSearchInput.value.trim().toLowerCase() : ''
		const favIds = new Set(loadYtFavorites().map(item => item.id))
		const filtered = ytStreams.filter(item => {
			if (!q) return true
			return (
				(item.title || '').toLowerCase().includes(q) ||
				(item.channel || '').toLowerCase().includes(q)
			)
		})

		if (ytCountEl) ytCountEl.textContent = String(filtered.length)
		ytList.innerHTML = ''

		if (!filtered.length) {
			const emptyLi = document.createElement('li')
			emptyLi.className = 'empty-msg'
			emptyLi.textContent =
				activeYtCategory === 'favorites' && !activeYtQuery
					? 'В избранном YouTube пока пусто'
					: 'Прямые эфиры не найдены'
			ytList.appendChild(emptyLi)
			return
		}

		filtered.forEach(item => {
			const li = document.createElement('li')
			li.setAttribute('data-yt-id', item.id)
			const isCurrent = Boolean(activeYtStream && activeYtStream.id === item.id)
			if (isCurrent) li.classList.add('active-station')
			if (isCurrent && ytPlaying) li.classList.add('is-playing')

			const safeTitle = typeof escapeForHtml === 'function' ? escapeForHtml(item.title) : item.title
			const safeChannel = typeof escapeForHtml === 'function' ? escapeForHtml(item.channel || 'YouTube') : (item.channel || 'YouTube')
			const safeViewers = typeof escapeForHtml === 'function' ? escapeForHtml(item.viewersLabel || '') : (item.viewersLabel || '')
			const rawThumb = item.thumbnail || `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`
			const safeThumb = typeof escapeForHtml === 'function' ? escapeForHtml(rawThumb) : rawThumb
			const isFav = favIds.has(item.id)

			li.innerHTML = `
				<div class="jp-yt-row-main">
					<div class="jp-yt-thumb-box">
						<img src="${safeThumb}" alt="" loading="lazy" referrerpolicy="no-referrer" />
						<span class="jp-yt-live-dot" aria-hidden="true"></span>
					</div>
					<div class="li-info">
						<div class="li-title">${safeTitle}</div>
						<div class="li-meta">${safeChannel}</div>
					</div>
				</div>
				<div class="jp-yt-row-right">
					${safeViewers ? `<span class="jp-yt-viewers-badge"><i class="fa-solid fa-eye" aria-hidden="true"></i>${safeViewers}</span>` : ''}
					<span class="li-playing-indicator" aria-hidden="true"><span></span><span></span><span></span></span>
					<button type="button" class="jp-yt-fav-btn ${isFav ? 'is-fav' : ''}" aria-label="Избранное YouTube">
						<i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
					</button>
				</div>
			`

			const img = li.querySelector('img')
			if (img) {
				img.addEventListener('error', () => {
					const box = img.parentElement
					if (box) box.innerHTML = '<i class="fa-brands fa-youtube" aria-hidden="true"></i>'
				})
			}

			const favBtn = li.querySelector('.jp-yt-fav-btn')
			if (favBtn) {
				favBtn.addEventListener('click', e => {
					e.stopPropagation()
					toggleYtFavorite(item)
				})
			}

			li.addEventListener('click', () => playYtStream(item))
			ytList.appendChild(li)
		})
	}

	async function loadYtCategory(category, customQuery = '') {
		const cat = category || 'lofi'
		const q = String(customQuery || '').trim()
		activeYtCategory = cat
		activeYtQuery = q
		const token = ++ytLoadToken

		drawerYtItems.forEach(btn => {
			btn.classList.toggle('active', !q && btn.getAttribute('data-yt-category') === cat)
		})
		ytTabs.forEach(btn => {
			btn.classList.toggle('active', !q && btn.getAttribute('data-yt-tab') === cat)
		})
		if (ytHeading) {
			ytHeading.textContent = q
				? `Поиск · ${q}`
				: YT_CATEGORY_TITLES[cat] || 'YouTube Live'
		}
		if (mediaMode === 'yt' && headerTitle) {
			headerTitle.textContent = q
				? `YouTube · ${q}`
				: YT_CATEGORY_TITLES[cat] || 'YouTube Live'
		}

		if (!q && cat === 'favorites') {
			if (ytLoader) ytLoader.classList.add('hidden')
			ytStreams = loadYtFavorites()
			renderYtList()
			return
		}

		const cacheKey = q ? `q:${q.toLowerCase()}` : `cat:${cat}`
		if (ytCategoryCache.has(cacheKey)) {
			if (ytLoader) ytLoader.classList.add('hidden')
			ytStreams = ytCategoryCache.get(cacheKey)
			renderYtList()
			if (!activeYtStream && ytStreams.length > 0 && mediaMode === 'yt') {
				playYtStream(ytStreams[0])
			}
			return
		}

		if (ytLoader) ytLoader.classList.remove('hidden')
		if (ytList) ytList.innerHTML = ''
		if (ytCountEl) ytCountEl.textContent = '...'

		try {
			const apiUrl = q
				? `/api/youtube-live?q=${encodeURIComponent(q)}`
				: `/api/youtube-live?category=${encodeURIComponent(cat)}`
			const res = await fetch(apiUrl)
			if (!res.ok) throw new Error(`HTTP ${res.status}`)
			const data = await res.json()
			if (token !== ytLoadToken) return
			const list = Array.isArray(data.streams) ? data.streams : []
			ytCategoryCache.set(cacheKey, list)
			ytStreams = list
			renderYtList()
			if (!activeYtStream && ytStreams.length > 0 && mediaMode === 'yt') {
				playYtStream(ytStreams[0])
			}
		} catch {
			if (token !== ytLoadToken) return
			ytStreams = []
			if (ytCountEl) ytCountEl.textContent = '0'
			if (ytList) {
				ytList.innerHTML = '<li class="empty-msg">Не удалось загрузить прямые эфиры YouTube</li>'
			}
		} finally {
			if (token === ytLoadToken && ytLoader) ytLoader.classList.add('hidden')
		}
	}

	function toggleYtPlay() {
		if (!activeYtStream) {
			if (ytStreams.length > 0) {
				playYtStream(ytStreams[0])
			}
			return
		}
		if (!ytIframe || !ytIframeVideoId) {
			ensureYtPlayer(activeYtStream.id)
			return
		}
		if (ytPlaying) {
			sendYtCommand('pauseVideo', [])
			ytPlaying = false
		} else {
			if (isPlaying && typeof stopAudio === 'function') stopAudio()
			sendYtCommand('playVideo', [])
			sendYtCommand('setVolume', [getTargetVolumePercent()])
			ytPlaying = true
		}
		syncYtTransportUI()
	}

	function stepYtStream(delta) {
		if (!ytStreams.length) return
		const idx = activeYtStream
			? ytStreams.findIndex(item => item.id === activeYtStream.id)
			: -1
		const nextIdx = (idx + delta + ytStreams.length) % ytStreams.length
		playYtStream(ytStreams[nextIdx])
	}

	if (ytNextFallbackBtn) {
		ytNextFallbackBtn.addEventListener('click', () => stepYtStream(1))
	}

	// Segmented Radio / YouTube switch inside burger drawer (keeps drawer open)
	modeSwitchBtns.forEach(btn => {
		btn.addEventListener('click', () => {
			const target = btn.getAttribute('data-drawer-mode') === 'yt' ? 'yt' : 'radio'
			setDrawerPanel(target)
		})
	})

	// Radio genre clicks always return cleanly to Radio mode
	drawerItems.forEach(item => {
		if (!item.hasAttribute('data-drawer-genre')) return
		item.addEventListener('click', () => {
			if (mediaMode === 'yt') setMediaMode('radio')
		}, true)
	})

	// YouTube category clicks switch to YouTube mode and load live broadcasts
	drawerYtItems.forEach(item => {
		item.addEventListener('click', () => {
			const cat = item.getAttribute('data-yt-category') || 'lofi'
			setDrawerOpen(false)
			setMediaMode('yt')
			if (ytSearchInput) ytSearchInput.value = ''
			loadYtCategory(cat, '')
			requestAnimationFrame(() => scrollToTopSmooth())
		})
	})

	ytTabs.forEach(btn => {
		btn.addEventListener('click', () => {
			const cat = btn.getAttribute('data-yt-tab') || 'lofi'
			if (ytSearchInput) ytSearchInput.value = ''
			loadYtCategory(cat, '')
		})
	})

	const triggerYtCustomSearch = () => {
		const q = ytSearchInput ? ytSearchInput.value.trim() : ''
		if (!q) {
			loadYtCategory(activeYtCategory, '')
			return
		}
		loadYtCategory(activeYtCategory, q)
	}

	if (ytSearchInput) {
		ytSearchInput.addEventListener('input', () => {
			if (activeYtQuery) {
				if (!ytSearchInput.value.trim()) {
					loadYtCategory(activeYtCategory, '')
				}
				return
			}
			renderYtList()
		})
		ytSearchInput.addEventListener('keydown', e => {
			if (e.key === 'Enter') {
				e.preventDefault()
				triggerYtCustomSearch()
			}
		})
	}

	if (ytSearchGoBtn) {
		ytSearchGoBtn.addEventListener('click', triggerYtCustomSearch)
	}

	if (backToRadioBtn) {
		backToRadioBtn.addEventListener('click', () => {
			setMediaMode('radio')
			setView('home', { collapseCatalog: false, scrollTop: true })
		})
	}

	if (headerTitle) {
		headerTitle.addEventListener('click', () => {
			if (mediaMode === 'yt') setMediaMode('radio')
		}, true)
	}

	navBtns.forEach(btn => {
		btn.addEventListener('click', () => {
			const view = btn.getAttribute('data-nav')
			if (mediaMode === 'yt' && view && view !== 'settings') {
				setMediaMode('radio')
			}
		}, true)
	})

	window.__vibeYt = {
		togglePlay: toggleYtPlay,
		next: () => stepYtStream(1),
		prev: () => stepYtStream(-1),
		toggleFavorite: () => toggleYtFavorite(activeYtStream),
		setVolume: val => {
			if (ytIframe && Number.isFinite(val)) {
				sendYtCommand('setVolume', [Math.round(Math.max(0, Math.min(1, val)) * 100)])
			}
		},
		setMode: setMediaMode,
	}

	// Sync initial wave and header title
	syncHeaderAndDrawer(typeof targetGenre !== 'undefined' ? targetGenre : 'lofi')
	requestAnimationFrame(() => {
		if (typeof resizeCanvas === 'function') resizeCanvas()
		if (typeof drawLayeredWave === 'function') drawLayeredWave(0.18)
	})

	// Mark first card subtle idle wave even after audio stop
	const origResetCheck = setInterval(() => {
		if (!isPlaying && typeof drawLayeredWave === 'function') {
			jpWavePhase += 0.012
			drawLayeredWave(0.12)
		}
	}, 90)
	void origResetCheck
})()
