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
let currentGenreVibe = 'pop'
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
let currentActiveGenre = 'pop'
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
let activeSelectionId = 0
let currentAttemptUrl = ''
let userPausedManually = false
let isSwitching = false
let pausedAtTimestamp = 0
let lastLockTrackSwitchAt = 0
let isTabsMaskUpdatePending = false
let eqFilters = []
const eqFrequencies = [60, 250, 1000, 4000, 16000]
let currentEqPreset = 'Flat'

const eqPresets = {
	Flat: [0, 0, 0, 0, 0],
	'Bass+': [6, 4, 0, -1, -2],
	Techno: [5, 3, -1, 3, 4],
	Vocal: [-3, -1, 4, 3, 1],
	Clear: [1, 2, 1, 3, 5],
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

const customRussianStations = [
	{
		changeuuid: 'custom-max-1',
		stationuuid: 'maximum-radio-ru',
		name: 'Радио MAXIMUM',
		url: 'https://maximum.hostingradio.ru/maximum128.mp3',
		url_resolved: 'https://maximum.hostingradio.ru/maximum128.mp3',
		homepage: 'https://maximum.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/mamimum2.jpg',
		tags: 'rock,pop,russian,maximum',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9999,
	},
	{
		changeuuid: 'custom-record-1',
		stationuuid: 'record-radio-ru',
		name: 'Радио Record',
		url: 'https://radiorecord.hostingradio.ru/rr_main64.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/rr_main64.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'dance,electronic,russian,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 64,
		codec: 'AAC',
		clickcount: 9800,
	},
	{
		changeuuid: 'custom-europa-1',
		stationuuid: 'europa-plus-ru',
		name: 'Европа Плюс',
		url: 'http://ep256.hostingradio.ru:8052/europaplus256.mp3',
		url_resolved: 'http://ep256.hostingradio.ru:8052/europaplus256.mp3',
		homepage: 'https://europaplus.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/europa-plus.png',
		tags: 'pop,top40,hits,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 256,
		codec: 'MP3',
		clickcount: 9700,
	},
	{
		changeuuid: 'custom-dfm-1',
		stationuuid: 'dfm-radio-ru',
		name: 'DFM',
		url: 'https://dfm.hostingradio.ru/dfm128.mp3',
		url_resolved: 'https://dfm.hostingradio.ru/dfm128.mp3',
		homepage: 'https://dfm.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/dfm.png',
		tags: 'dance,pop,club,dfm,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9600,
	},
	{
		changeuuid: 'custom-rusradio-1',
		stationuuid: 'russkoe-radio-ru',
		name: 'Русское Радио',
		url: 'https://rusradio.hostingradio.ru/rusradio128.mp3',
		url_resolved: 'https://rusradio.hostingradio.ru/rusradio128.mp3',
		homepage: 'https://rusradio.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/russkoe-radio.jpg',
		tags: 'pop,russian,hits',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9500,
	},
	{
		changeuuid: 'custom-nashe-1',
		stationuuid: 'nashe-radio-ru',
		name: 'Наше Радио',
		url: 'https://nashe1.hostingradio.ru/nashe-128.mp3',
		url_resolved: 'https://nashe1.hostingradio.ru/nashe-128.mp3',
		homepage: 'https://nashe.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/nashe-radio.png',
		tags: 'rock,russian,nashe',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9400,
	},
	{
		changeuuid: 'custom-retro-1',
		stationuuid: 'retro-fm-ru',
		name: 'Ретро FM',
		url: 'http://retroserver.streamr.ru:8043/retro256.mp3',
		url_resolved: 'http://retroserver.streamr.ru:8043/retro256.mp3',
		homepage: 'https://retrofm.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/retro-fm.png',
		tags: 'retro,80s,90s,disco,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 256,
		codec: 'MP3',
		clickcount: 9350,
	},
	{
		changeuuid: 'custom-hitfm-1',
		stationuuid: 'hit-fm-ru',
		name: 'Хит FM',
		url: 'https://hitfm.hostingradio.ru/hitfm128.mp3',
		url_resolved: 'https://hitfm.hostingradio.ru/hitfm128.mp3',
		homepage: 'https://hitfm.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/hit-fm.png',
		tags: 'pop,hits,top40,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9300,
	},
	{
		changeuuid: 'custom-monte-1',
		stationuuid: 'monte-carlo-ru',
		name: 'Радио Монте-Карло',
		url: 'https://montecarlo.hostingradio.ru/montecarlo128.mp3',
		url_resolved: 'https://montecarlo.hostingradio.ru/montecarlo128.mp3',
		homepage: 'https://montecarlo.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/monte-carlo.png',
		tags: 'lounge,chillout,pop,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9200,
	},
	{
		changeuuid: 'custom-silver-1',
		stationuuid: 'silver-rain-ru',
		name: 'Серебряный Дождь',
		url: 'https://silverrain.hostingradio.ru/silver128.mp3',
		url_resolved: 'https://silverrain.hostingradio.ru/silver128.mp3',
		homepage: 'https://silver.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/silver-rain.png',
		tags: 'indie,talk,rock,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9100,
	},
	{
		changeuuid: 'custom-vesti-1',
		stationuuid: 'vesti-fm-ru',
		name: 'Вести FM',
		url: 'https://icecast-vgtrk.cdnvideo.ru/vestifm_mp3_128kbps',
		url_resolved: 'https://icecast-vgtrk.cdnvideo.ru/vestifm_mp3_128kbps',
		homepage: 'https://radiovesti.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/vesti-fm.png',
		tags: 'news,talk,vesti,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9050,
	},
	{
		changeuuid: 'custom-dorozhnoe-1',
		stationuuid: 'dorozhnoe-radio-ru',
		name: 'Дорожное Радио',
		url: 'http://dorognoe.hostingradio.ru:8000/radio',
		url_resolved: 'http://dorognoe.hostingradio.ru:8000/radio',
		homepage: 'https://dorognoe.ru/',
		favicon: '',
		tags: 'chanson,pop,nostalgia,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 9000,
	},
	{
		changeuuid: 'custom-shanson-1',
		stationuuid: 'radio-shanson-ru',
		name: 'Радио Шансон',
		url: 'http://chanson.hostingradio.ru:8041/chanson128.mp3',
		url_resolved: 'http://chanson.hostingradio.ru:8041/chanson128.mp3',
		homepage: 'https://radioshanson.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/shanson.png',
		tags: 'chanson,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 8950,
	},
	{
		changeuuid: 'custom-rec-rus-1',
		stationuuid: 'record-rusmix-ru',
		name: 'Record Russian Mix',
		url: 'https://radiorecord.hostingradio.ru/rus96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/rus96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'dance,russian,club,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 8900,
	},
	{
		changeuuid: 'custom-rec-sd90-1',
		stationuuid: 'record-superdisko-ru',
		name: 'Record Супердискотека 90-х',
		url: 'https://radiorecord.hostingradio.ru/sd9096.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/sd9096.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'retro,90s,dance,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 8850,
	},
	{
		changeuuid: 'custom-rec-ps-1',
		stationuuid: 'record-pirate-ru',
		name: 'Record Pirate Station',
		url: 'https://radiorecord.hostingradio.ru/ps96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/ps96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'dnb,drum and bass,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 8800,
	},
	{
		changeuuid: 'custom-rec-tm-1',
		stationuuid: 'record-trancemission-ru',
		name: 'Record Trancemission',
		url: 'https://radiorecord.hostingradio.ru/tm96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/tm96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'trance,vocal trance,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 8750,
	},
	{
		changeuuid: 'custom-rec-mdl-1',
		stationuuid: 'record-medlyak-ru',
		name: 'Record Медляк FM',
		url: 'https://radiorecord.hostingradio.ru/mdl96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/mdl96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'chillout,lounge,pop,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 8700,
	},
	{
		changeuuid: 'custom-rec-phonk-1',
		stationuuid: 'record-phonk-ru',
		name: 'Record Phonk',
		url: 'https://radiorecord.hostingradio.ru/phonk96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/phonk96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://radiogoose.ru/res/logo/phonk.png',
		tags: 'phonk,drift,bass,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 8650,
	},
	{
		changeuuid: 'custom-rec-deep-1',
		stationuuid: 'record-deep-ru',
		name: 'Record Deep',
		url: 'https://radiorecord.hostingradio.ru/deep96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/deep96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'house,deephouse,club,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 8600,
	},
	{
		changeuuid: 'custom-rec-chil-1',
		stationuuid: 'record-chill-ru',
		name: 'Record Chillout',
		url: 'https://radiorecord.hostingradio.ru/chil96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/chil96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'ambient,chillout,lounge,record',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 8550,
	},
	{
		changeuuid: 'custom-comedy-1',
		stationuuid: 'comedy-radio-ru',
		name: 'Comedy Radio',
		url: 'http://23.105.238.4/gpm-comedyradio495.aacp',
		url_resolved: 'http://23.105.238.4/gpm-comedyradio495.aacp',
		homepage: 'https://comedy-radio.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/comedy-radio.png',
		tags: 'humor,comedy,talk,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 64,
		codec: 'AAC',
		clickcount: 8450,
	},
	{
		changeuuid: 'custom-like-1',
		stationuuid: 'like-fm-ru',
		name: 'Like FM',
		url: 'https://stream.laut.fm/radiolikefm',
		url_resolved: 'https://stream.laut.fm/radiolikefm',
		homepage: 'https://likefm.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/likefm.png',
		tags: 'pop,hits,trending,russian',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 8400,
	},
]

const customTechnoStations = [
	{
		changeuuid: 'custom-sunshine-techno-1',
		stationuuid: 'custom-sunshine-techno',
		name: 'Sunshine Live - Techno',
		url: 'https://stream.sunshine-live.de/techno/mp3-128',
		url_resolved: 'https://stream.sunshine-live.de/techno/mp3-128',
		homepage: 'https://www.sunshine-live.de/',
		favicon:
			'https://upload.wikimedia.org/wikipedia/commons/0/00/Sunshine_live_Logo_2022.svg',
		tags: 'techno,berlin,club',
		country: 'Germany',
		countrycode: 'DE',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 99999,
	},
	{
		changeuuid: 'custom-technobase-fm-1',
		stationuuid: 'custom-technobase-fm',
		name: 'TechnoBase.FM',
		url: 'https://listener3.mp3.tb-group.fm/tb.mp3',
		url_resolved: 'https://listener3.mp3.tb-group.fm/tb.mp3',
		homepage: 'https://www.technobase.fm/',
		favicon: 'https://www.trancebase.fm/media/icons/trb/apple-touch-icon.png',
		tags: 'techno,electronic,rave',
		country: 'Germany',
		countrycode: 'DE',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 95000,
	},
	{
		changeuuid: 'custom-rec-techno-1',
		stationuuid: 'custom-rec-techno',
		name: 'Record Techno',
		url: 'https://radiorecord.hostingradio.ru/techno96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/techno96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'techno,minimal,peak time',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 92000,
	},
	{
		changeuuid: 'custom-rec-hard-techno-1',
		stationuuid: 'custom-rec-hard-techno',
		name: 'Record Hard Techno',
		url: 'https://radiorecord.hostingradio.ru/teo96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/teo96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'https://top-radio.ru/assets/image/radio/180/record.png',
		tags: 'hard techno,industrial,rave',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 89000,
	},
	{
		changeuuid: 'custom-rautemusik-techno-1',
		stationuuid: 'custom-rautemusik-techno',
		name: 'rautemusik.fm Techno',
		url: 'https://techno-high.rautemusik.fm/listen.mp3',
		url_resolved: 'https://techno-high.rautemusik.fm/listen.mp3',
		homepage: 'https://rm.fm/',
		favicon: 'https://rm.fm/favicon.ico',
		tags: 'techno,club,electronic',
		country: 'Germany',
		countrycode: 'DE',
		bitrate: 192,
		codec: 'MP3',
		clickcount: 87000,
	},
	{
		changeuuid: 'custom-90s90s-techno-1',
		stationuuid: 'custom-90s90s-techno',
		name: '90s90s Techno',
		url: 'https://streams.90s90s.de/techno/mp3-192/',
		url_resolved: 'https://streams.90s90s.de/techno/mp3-192/',
		homepage: 'https://90s90s.de/',
		tags: 'techno,rave,90s',
		country: 'Germany',
		countrycode: 'DE',
		bitrate: 192,
		codec: 'MP3',
		clickcount: 85000,
	},
]

const customDnbStations = [
	{
		changeuuid: 'custom-rec-piratestation-1',
		stationuuid: 'custom-rec-piratestation',
		name: 'Record Pirate Station',
		url: 'https://radiorecord.hostingradio.ru/ps96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/ps96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'assets/stations/rec_piratestation.png',
		tags: 'dnb,drum and bass,pirate station,rave',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 120000,
	},
	{
		changeuuid: 'custom-rec-liquidfunk-1',
		stationuuid: 'custom-rec-liquidfunk',
		name: 'Record Liquid Funk',
		url: 'https://radiorecord.hostingradio.ru/liquidfunk96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/liquidfunk96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'assets/stations/rec_liquidfunk.png',
		tags: 'dnb,liquid funk,liquid dnb,melodic',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 110000,
	},
	{
		changeuuid: 'custom-rec-neurofunk-1',
		stationuuid: 'custom-rec-neurofunk',
		name: 'Record Neurofunk',
		url: 'https://radiorecord.hostingradio.ru/neurofunk96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/neurofunk96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'assets/stations/rec_neurofunk.png',
		tags: 'dnb,neurofunk,dark,heavy',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 105000,
	},
	{
		changeuuid: 'custom-rec-jungle-1',
		stationuuid: 'custom-rec-jungle',
		name: 'Record Jungle',
		url: 'https://radiorecord.hostingradio.ru/jungle96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/jungle96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'assets/stations/rec_jungle.png',
		tags: 'jungle,ragga jungle,breakbeat,oldschool',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 98000,
	},
	{
		changeuuid: 'custom-rec-dnbhits-1',
		stationuuid: 'custom-rec-dnbhits',
		name: "Record D'n'B Hits",
		url: 'https://radiorecord.hostingradio.ru/drumhits96.aacp',
		url_resolved: 'https://radiorecord.hostingradio.ru/drumhits96.aacp',
		homepage: 'https://radiorecord.ru/',
		favicon: 'assets/stations/rec_dnbhits.png',
		tags: 'dnb,drum and bass,hits,bangers',
		country: 'Russian Federation',
		countrycode: 'RU',
		bitrate: 96,
		codec: 'AAC',
		clickcount: 95000,
	},
	{
		changeuuid: 'custom-dnb-bassdrive-1',
		stationuuid: 'custom-dnb-bassdrive',
		name: 'BassDrive Worldwide DnB',
		url: 'https://bassdrive.radioca.st/stream',
		url_resolved: 'https://bassdrive.radioca.st/stream',
		homepage: 'https://bassdrive.com/',
		favicon: 'assets/stations/bassdrive.png',
		tags: 'dnb,drum and bass,liquid dnb',
		country: 'United States',
		countrycode: 'US',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 94000,
	},
	{
		changeuuid: 'custom-dnb-koolfm-1',
		stationuuid: 'custom-dnb-koolfm',
		name: 'Kool FM London',
		url: 'https://admin.stream.rinse.fm/proxy/kool/stream',
		url_resolved: 'https://admin.stream.rinse.fm/proxy/kool/stream',
		homepage: 'https://rinse.fm/',
		favicon: 'assets/stations/koolfm.jpg',
		tags: 'jungle,drum and bass,london,oldschool',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 128,
		codec: 'AAC',
		clickcount: 92000,
	},
	{
		changeuuid: 'custom-dnb-rinse-1',
		stationuuid: 'custom-dnb-rinse',
		name: 'Rinse FM UK',
		url: 'https://admin.stream.rinse.fm/proxy/rinse_uk/stream',
		url_resolved: 'https://admin.stream.rinse.fm/proxy/rinse_uk/stream',
		homepage: 'https://rinse.fm/',
		favicon: 'assets/stations/rinsefm.png',
		tags: 'bass,drum and bass,grime,uk',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 128,
		codec: 'AAC',
		clickcount: 90000,
	},
	{
		changeuuid: 'custom-dnb-swufm-1',
		stationuuid: 'custom-dnb-swufm',
		name: 'SWU FM Bristol',
		url: 'https://admin.stream.rinse.fm/proxy/swu/stream',
		url_resolved: 'https://admin.stream.rinse.fm/proxy/swu/stream',
		homepage: 'https://rinse.fm/',
		favicon: 'assets/stations/swufm.webp',
		tags: 'drum and bass,jungle,bristol,underground',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 88000,
	},
	{
		changeuuid: 'custom-dnb-subfm-1',
		stationuuid: 'custom-dnb-subfm',
		name: 'Sub FM Bass & Jungle',
		url: 'http://subfm.radioca.st/Sub.FM',
		url_resolved: 'http://subfm.radioca.st/Sub.FM',
		homepage: 'https://sub.fm/',
		favicon: 'assets/stations/subfm.png',
		tags: 'dubstep,drum and bass,jungle,sub',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 86000,
	},
	{
		changeuuid: 'custom-dnb-ukbass-1',
		stationuuid: 'custom-dnb-ukbass',
		name: 'UK Bass Radio',
		url: 'https://ukbassradio.com/stream',
		url_resolved: 'https://ukbassradio.com/stream',
		homepage: 'https://ukbassradio.com/',
		favicon: 'assets/stations/ukbass.png',
		tags: 'drum and bass,jungle,breakbeat,uk',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 192,
		codec: 'MP3',
		clickcount: 84000,
	},
	{
		changeuuid: 'custom-dnb-skyplus-1',
		stationuuid: 'custom-dnb-skyplus',
		name: 'Intamixx UK DnB',
		url: 'https://radio.intamixx.uk:8443/radio2',
		url_resolved: 'https://radio.intamixx.uk:8443/radio2',
		homepage: 'https://intamixx.uk/',
		favicon: 'assets/stations/skyplus.svg',
		tags: 'dnb,electronic,club',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 192,
		codec: 'MP3',
		clickcount: 82000,
	},
	{
		changeuuid: 'custom-dnb-brokenbeats-1',
		stationuuid: 'custom-dnb-brokenbeats',
		name: 'EDM & DnB Radio',
		url: 'https://edmdnb.com:448/radio/8000/radio.mp3',
		url_resolved: 'https://edmdnb.com:448/radio/8000/radio.mp3',
		homepage: 'https://edmdnb.com/',
		favicon: 'assets/stations/edmdnb_radio.png',
		tags: 'atmospheric dnb,liquid,deep',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 80000,
	},
	{
		changeuuid: 'custom-dnb-sunshine-1',
		stationuuid: 'custom-dnb-sunshine',
		name: "Sunshine Live - Drum 'N' Bass",
		url: 'http://stream.sunshine-live.de/dnb/mp3-192/stream.sunshine-live.de/',
		url_resolved:
			'http://stream.sunshine-live.de/dnb/mp3-192/stream.sunshine-live.de/',
		homepage: 'https://www.sunshine-live.de/',
		favicon: 'assets/stations/sunshinelive.png',
		tags: 'drum and bass,electronic,club',
		country: 'Germany',
		countrycode: 'DE',
		bitrate: 192,
		codec: 'MP3',
		clickcount: 79000,
	},
	{
		changeuuid: 'custom-dnb-dnbradio-1',
		stationuuid: 'custom-dnb-dnbradio',
		name: 'DnBRadio.com Main Channel',
		url: 'http://trace.dnbradio.com:8000/dnbradio_main.mp3',
		url_resolved: 'http://trace.dnbradio.com:8000/dnbradio_main.mp3',
		homepage: 'https://dnbradio.com/',
		favicon: 'assets/stations/dnbradio.jpg',
		tags: 'dnb,drum and bass,live djs',
		country: 'Germany',
		countrycode: 'DE',
		bitrate: 192,
		codec: 'MP3',
		clickcount: 78000,
	},
	{
		changeuuid: 'custom-dnb-georgefm-1',
		stationuuid: 'custom-dnb-georgefm',
		name: 'George FM DnB',
		url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/GEORGE_DNB_S01.aac',
		url_resolved:
			'https://playerservices.streamtheworld.com/api/livestream-redirect/GEORGE_DNB_S01.aac',
		homepage: 'https://www.georgefm.co.nz/',
		favicon: 'assets/stations/georgefm_dnb.png',
		tags: 'drum and bass,dance,nz',
		country: 'New Zealand',
		countrycode: 'NZ',
		bitrate: 128,
		codec: 'AAC',
		clickcount: 76000,
	},
	{
		changeuuid: 'custom-dnb-undergroundbass-1',
		stationuuid: 'custom-dnb-undergroundbass',
		name: 'Underground Bass UK',
		url: 'https://listen.undergroundbass.com:8804/stream',
		url_resolved: 'https://listen.undergroundbass.com:8804/stream',
		homepage: 'https://undergroundbass.com/',
		favicon: 'assets/stations/undergroundbass.svg',
		tags: 'drum and bass,jungle,underground',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 256,
		codec: 'MP3',
		clickcount: 74000,
	},
	{
		changeuuid: 'custom-dnb-liquiddnb-1',
		stationuuid: 'custom-dnb-liquiddnb',
		name: 'Liquid DnB Stream',
		url: 'https://antares.dribbcast.com/proxy/dave1/stream/',
		url_resolved: 'https://antares.dribbcast.com/proxy/dave1/stream/',
		homepage: 'https://antares.dribbcast.com/',
		favicon: 'assets/stations/liquiddnb.svg',
		tags: 'liquid dnb,vocal,atmospheric',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 72000,
	},
	{
		changeuuid: 'custom-dnb-liquified-1',
		stationuuid: 'custom-dnb-liquified',
		name: 'DnB Liquified',
		url: 'http://antares.dribbcast.com:5000/stream',
		url_resolved: 'http://antares.dribbcast.com:5000/stream',
		homepage: 'https://antares.dribbcast.com/',
		favicon: 'assets/stations/liquiddnb.svg',
		tags: 'liquid dnb,melodic,chill',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 70000,
	},
	{
		changeuuid: 'custom-dnb-nujungle-1',
		stationuuid: 'custom-dnb-nujungle',
		name: 'NuJungle Radio',
		url: 'https://streaming.radionomy.com/NuJungleRadio',
		url_resolved: 'https://streaming.radionomy.com/NuJungleRadio',
		homepage: 'https://nujungle.com/',
		favicon: 'assets/stations/nujungle.png',
		tags: 'ragga jungle,jungle,dub',
		country: 'United States',
		countrycode: 'US',
		bitrate: 128,
		codec: 'MP3',
		clickcount: 68000,
	},
	{
		changeuuid: 'custom-dnb-flexfm-1',
		stationuuid: 'custom-dnb-flexfm',
		name: 'Flex FM 101.4 London',
		url: 'https://a2.asurahosting.com:7400/radio.mp3',
		url_resolved: 'https://a2.asurahosting.com:7400/radio.mp3',
		homepage: 'https://flexfm.co.uk/',
		favicon: 'assets/stations/flexfm.png',
		tags: 'drum and bass,uk garage,bass,london',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 192,
		codec: 'MP3',
		clickcount: 67000,
	},
	{
		changeuuid: 'custom-dnb-jungleplanet-1',
		stationuuid: 'custom-dnb-jungleplanet',
		name: 'Jungle & Bass UK',
		url: 'https://radio.intamixx.uk:8443/radio2',
		url_resolved: 'https://radio.intamixx.uk:8443/radio2',
		homepage: 'https://intamixx.uk/',
		favicon: 'assets/stations/jungleplanet.png',
		tags: 'jungle,drum and bass,ragga jungle',
		country: 'United Kingdom',
		countrycode: 'GB',
		bitrate: 192,
		codec: 'MP3',
		clickcount: 66000,
	},
]

const fallbackGenreStations = {
	pop: [
		{
			changeuuid: "fallback-pop-europa-1",
			stationuuid: "europa-plus-ru",
			name: "Европа Плюс",
			url: "http://ep256.hostingradio.ru:8052/europaplus256.mp3",
			url_resolved: "http://ep256.hostingradio.ru:8052/europaplus256.mp3",
			homepage: "https://europaplus.ru/",
			favicon: "https://top-radio.ru/assets/image/radio/180/europa-plus.png",
			tags: "pop,top40,hits",
			country: "Russian Federation",
			countrycode: "RU",
			bitrate: 256,
			codec: "MP3",
			clickcount: 99000,
		},
		{
			changeuuid: "fallback-pop-capital-1",
			stationuuid: "fallback-pop-capital",
			name: "Capital FM UK",
			url: "https://media-ice.musicradio.com/CapitalMP3",
			url_resolved: "https://media-ice.musicradio.com/CapitalMP3",
			homepage: "https://www.capitalfm.com/",
			favicon: "https://upload.wikimedia.org/wikipedia/commons/8/86/Capital_FM_logo.svg",
			tags: "pop,hits,top40",
			country: "United Kingdom",
			countrycode: "GB",
			bitrate: 128,
			codec: "MP3",
			clickcount: 95000,
		},
		{
			changeuuid: "fallback-pop-record-1",
			stationuuid: "record-radio-ru",
			name: "Радио Record",
			url: "https://radiorecord.hostingradio.ru/rr_main64.aacp",
			url_resolved: "https://radiorecord.hostingradio.ru/rr_main64.aacp",
			homepage: "https://radiorecord.ru/",
			favicon: "https://top-radio.ru/assets/image/radio/180/record.png",
			tags: "dance,pop,edm",
			country: "Russian Federation",
			countrycode: "RU",
			bitrate: 64,
			codec: "AAC",
			clickcount: 94000,
		},
		{
			changeuuid: "fallback-pop-monte-1",
			stationuuid: "monte-carlo-ru",
			name: "Радио Монте-Карло",
			url: "https://montecarlo.hostingradio.ru/montecarlo128.mp3",
			url_resolved: "https://montecarlo.hostingradio.ru/montecarlo128.mp3",
			homepage: "https://montecarlo.ru/",
			favicon: "https://top-radio.ru/assets/image/radio/180/monte-carlo.png",
			tags: "pop,lounge",
			country: "Russian Federation",
			countrycode: "RU",
			bitrate: 128,
			codec: "MP3",
			clickcount: 91000,
		},
	],
	dance: [
		{
			changeuuid: "fallback-dance-wave-1",
			stationuuid: "fallback-dance-wave",
			name: "Dance Wave!",
			url: "https://dancewave.online/dance.mp3",
			url_resolved: "https://dancewave.online/dance.mp3",
			homepage: "https://dancewave.online/",
			favicon: "assets/stations/dancewave.png",
			tags: "dance,electronic",
			country: "Hungary",
			countrycode: "HU",
			bitrate: 128,
			codec: "MP3",
			clickcount: 99000,
		},
		{
			changeuuid: "fallback-dance-fun-1",
			stationuuid: "fallback-fun-radio",
			name: "Fun Radio",
			url: "https://funradiobe.ice.infomaniak.ch/funradiobe-high.mp3",
			url_resolved: "https://funradiobe.ice.infomaniak.ch/funradiobe-high.mp3",
			homepage: "https://www.funradio.fr/",
			favicon: "assets/stations/fun_radio.svg",
			tags: "dance,pop,edm,club",
			country: "France",
			countrycode: "FR",
			bitrate: 128,
			codec: "MP3",
			clickcount: 99500,
		},
		{
			changeuuid: "fallback-dance-rec-1",
			stationuuid: "record-radio-ru",
			name: "Радио Record Dance",
			url: "https://radiorecord.hostingradio.ru/rr_main64.aacp",
			url_resolved: "https://radiorecord.hostingradio.ru/rr_main64.aacp",
			homepage: "https://radiorecord.ru/",
			favicon: "https://top-radio.ru/assets/image/radio/180/record.png",
			tags: "dance,edm",
			country: "Russian Federation",
			countrycode: "RU",
			bitrate: 64,
			codec: "AAC",
			clickcount: 98000,
		},
		{
			changeuuid: "fallback-dance-sunshine-1",
			stationuuid: "custom-sunshine-live",
			name: "Sunshine Live - Dance",
			url: "https://stream.sunshine-live.de/live/mp3-128",
			url_resolved: "https://stream.sunshine-live.de/live/mp3-128",
			homepage: "https://www.sunshine-live.de/",
			favicon: "https://upload.wikimedia.org/wikipedia/commons/0/00/Sunshine_live_Logo_2022.svg",
			tags: "dance,electronic",
			country: "Germany",
			countrycode: "DE",
			bitrate: 128,
			codec: "MP3",
			clickcount: 96000,
		},
	],
	rock: [
		{
			changeuuid: "fallback-rock-max-1",
			stationuuid: "maximum-radio-ru",
			name: "Радио MAXIMUM",
			url: "https://maximum.hostingradio.ru/maximum128.mp3",
			url_resolved: "https://maximum.hostingradio.ru/maximum128.mp3",
			homepage: "https://maximum.ru/",
			favicon: "https://top-radio.ru/assets/image/radio/180/mamimum2.jpg",
			tags: "rock,alternative",
			country: "Russian Federation",
			countrycode: "RU",
			bitrate: 128,
			codec: "MP3",
			clickcount: 99000,
		},
		{
			changeuuid: "fallback-rock-rec-1",
			stationuuid: "custom-rec-rock",
			name: "Record Rock",
			url: "https://radiorecord.hostingradio.ru/rock96.aacp",
			url_resolved: "https://radiorecord.hostingradio.ru/rock96.aacp",
			homepage: "https://radiorecord.ru/",
			favicon: "https://top-radio.ru/assets/image/radio/180/record.png",
			tags: "rock,hard rock",
			country: "Russian Federation",
			countrycode: "RU",
			bitrate: 96,
			codec: "AAC",
			clickcount: 94000,
		},
		{
			changeuuid: "fallback-rock-antenne-1",
			stationuuid: "custom-rock-antenne",
			name: "Rock Antenne",
			url: "https://stream.rockantenne.de/rockantenne/stream/mp3",
			url_resolved: "https://stream.rockantenne.de/rockantenne/stream/mp3",
			homepage: "https://www.rockantenne.de/",
			favicon: "https://www.rockantenne.de/favicon.ico",
			tags: "rock,classic rock",
			country: "Germany",
			countrycode: "DE",
			bitrate: 128,
			codec: "MP3",
			clickcount: 92000,
		},
	],
	techno: [
		{
			changeuuid: "fallback-techno-sunshine-1",
			stationuuid: "custom-sunshine-techno",
			name: "Sunshine Live - Techno",
			url: "https://stream.sunshine-live.de/techno/mp3-128",
			url_resolved: "https://stream.sunshine-live.de/techno/mp3-128",
			homepage: "https://www.sunshine-live.de/",
			favicon: "https://upload.wikimedia.org/wikipedia/commons/0/00/Sunshine_live_Logo_2022.svg",
			tags: "techno,electronic",
			country: "Germany",
			countrycode: "DE",
			bitrate: 128,
			codec: "MP3",
			clickcount: 98000,
		},
		{
			changeuuid: "fallback-techno-tb-1",
			stationuuid: "custom-technobase-fm",
			name: "TechnoBase.FM",
			url: "https://listener3.mp3.tb-group.fm/tb.mp3",
			url_resolved: "https://listener3.mp3.tb-group.fm/tb.mp3",
			homepage: "https://www.technobase.fm/",
			favicon: "https://www.technobase.fm/favicon.ico",
			tags: "techno,handsup",
			country: "Germany",
			countrycode: "DE",
			bitrate: 128,
			codec: "MP3",
			clickcount: 95000,
		},
	],
	house: [
		{
			changeuuid: "fallback-house-dw-1",
			stationuuid: "fallback-house-dancewave",
			name: "Dance Wave House",
			url: "https://dancewave.online/dance.mp3",
			url_resolved: "https://dancewave.online/dance.mp3",
			homepage: "https://dancewave.online/",
			favicon: "https://dancewave.online/dw_logo.png",
			tags: "house,club,dance",
			country: "Hungary",
			countrycode: "HU",
			bitrate: 128,
			codec: "MP3",
			clickcount: 96000,
		},
		{
			changeuuid: "fallback-house-ibiza-1",
			stationuuid: "fallback-house-ibiza-x",
			name: "Ibiza X Radio - House",
			url: "https://0nlineradio.radioho.st/lounge-ibiza-chillout-lounge?ref=rb26",
			url_resolved: "https://0nlineradio.radioho.st/lounge-ibiza-chillout-lounge?ref=rb26",
			homepage: "https://ibizaxradio.com/",
			favicon: "",
			tags: "house,tech house,ibiza",
			country: "Spain",
			countrycode: "ES",
			bitrate: 128,
			codec: "MP3",
			clickcount: 92000,
		},
		{
			changeuuid: "fallback-house-intense-1",
			stationuuid: "fallback-house-intense",
			name: "Intense Radio - House & Club",
			url: "https://secure.live-streams.nl/main",
			url_resolved: "https://secure.live-streams.nl/main",
			homepage: "https://intenseradio.net/",
			favicon: "",
			tags: "house,club",
			country: "Netherlands",
			countrycode: "NL",
			bitrate: 256,
			codec: "MP3",
			clickcount: 88000,
		},
	],
	trance: [
		{
			changeuuid: "fallback-trance-sunshine-1",
			stationuuid: "custom-sunshine-trance",
			name: "Sunshine Live - Trance",
			url: "https://stream.sunshine-live.de/trance/mp3-128",
			url_resolved: "https://stream.sunshine-live.de/trance/mp3-128",
			homepage: "https://www.sunshine-live.de/",
			favicon: "https://upload.wikimedia.org/wikipedia/commons/0/00/Sunshine_live_Logo_2022.svg",
			tags: "trance,vocal trance",
			country: "Germany",
			countrycode: "DE",
			bitrate: 128,
			codec: "MP3",
			clickcount: 97000,
		},
		{
			changeuuid: "fallback-trance-rec-1",
			stationuuid: "custom-rec-trance",
			name: "Record Trance",
			url: "https://radiorecord.hostingradio.ru/tm96.aacp",
			url_resolved: "https://radiorecord.hostingradio.ru/tm96.aacp",
			homepage: "https://radiorecord.ru/",
			favicon: "https://top-radio.ru/assets/image/radio/180/record.png",
			tags: "trance,uplifting",
			country: "Russian Federation",
			countrycode: "RU",
			bitrate: 96,
			codec: "AAC",
			clickcount: 94000,
		},
	],
	dnb: customDnbStations,
	lofi: [
		{
			changeuuid: "fallback-lofi-247-1",
			stationuuid: "fallback-lofi-247",
			name: "Lofi 24/7 Beats",
			url: "https://lofi.stream.laut.fm/lofi",
			url_resolved: "https://lofi.stream.laut.fm/lofi",
			homepage: "https://laut.fm/lofi",
			favicon: "assets/stations/lofi_laut_fm.jpg",
			tags: "lofi,chillhop,study beats",
			country: "Germany",
			countrycode: "DE",
			bitrate: 128,
			codec: "MP3",
			clickcount: 99000,
		},
		{
			changeuuid: "fallback-lofi-box-1",
			stationuuid: "fallback-lofi-box",
			name: "Box Lofi Radio",
			url: "https://play.streamafrica.net/lofiradio",
			url_resolved: "https://play.streamafrica.net/lofiradio",
			homepage: "https://boxradio.net",
			favicon: "assets/stations/box_lofi.png",
			tags: "lofi,chillhop,lo-fi",
			country: "United Kingdom",
			countrycode: "GB",
			bitrate: 128,
			codec: "MP3",
			clickcount: 93000,
		},
		{
			changeuuid: "fallback-lofi-isekoi-1",
			stationuuid: "fallback-lofi-isekoi",
			name: "ISEKOI Radio | Chill Zone",
			url: "https://public.isekoi-radio.com/listen/chill/radio.mp3",
			url_resolved: "https://public.isekoi-radio.com/listen/chill/radio.mp3",
			homepage: "https://isekoi-radio.com/",
			favicon: "",
			tags: "lofi,chillhop,lo-fi",
			country: "France",
			countrycode: "FR",
			bitrate: 128,
			codec: "MP3",
			clickcount: 91000,
		},
	],
	ambient: [
		{
			changeuuid: "fallback-amb-dz-1",
			stationuuid: "fallback-ambient-dronezone",
			name: "SomaFM: Drone Zone",
			url: "https://ice2.somafm.com/dronezone-128-mp3",
			url_resolved: "https://ice2.somafm.com/dronezone-128-mp3",
			homepage: "https://somafm.com/dronezone/",
			favicon: "https://somafm.com/img/dronezone120.jpg",
			tags: "ambient,drone,space",
			country: "United States",
			countrycode: "US",
			bitrate: 128,
			codec: "MP3",
			clickcount: 99000,
		},
		{
			changeuuid: "fallback-amb-gs-1",
			stationuuid: "fallback-ambient-groovesalad",
			name: "SomaFM: Groove Salad",
			url: "https://ice2.somafm.com/groovesalad-128-mp3",
			url_resolved: "https://ice2.somafm.com/groovesalad-128-mp3",
			homepage: "https://somafm.com/groovesalad/",
			favicon: "https://somafm.com/img/groovesalad120.png",
			tags: "ambient,chillout,downtempo",
			country: "United States",
			countrycode: "US",
			bitrate: 128,
			codec: "MP3",
			clickcount: 98000,
		},
		{
			changeuuid: "fallback-amb-rec-1",
			stationuuid: "custom-rec-chill",
			name: "Record Chill-Out",
			url: "https://radiorecord.hostingradio.ru/chil96.aacp",
			url_resolved: "https://radiorecord.hostingradio.ru/chil96.aacp",
			homepage: "https://radiorecord.ru/",
			favicon: "https://top-radio.ru/assets/image/radio/180/record.png",
			tags: "ambient,chillout",
			country: "Russian Federation",
			countrycode: "RU",
			bitrate: 96,
			codec: "AAC",
			clickcount: 94000,
		},
	],
	classical: [
		{
			changeuuid: "fallback-class-uk-1",
			stationuuid: "fallback-classicfm-uk",
			name: "Classic FM UK",
			url: "https://media-ice.musicradio.com/ClassicFMMP3",
			url_resolved: "https://media-ice.musicradio.com/ClassicFMMP3",
			homepage: "https://www.classicfm.com/",
			favicon: "https://upload.wikimedia.org/wikipedia/commons/2/23/Classic_FM_logo.svg",
			tags: "classical,symphony,baroque",
			country: "United Kingdom",
			countrycode: "GB",
			bitrate: 128,
			codec: "MP3",
			clickcount: 99000,
		},
		{
			changeuuid: "fallback-class-swiss-1",
			stationuuid: "fallback-swiss-classic",
			name: "Radio Swiss Classic",
			url: "https://stream.srg-ssr.ch/m/rsc_de/mp3_128",
			url_resolved: "https://stream.srg-ssr.ch/m/rsc_de/mp3_128",
			homepage: "https://www.radioswissclassic.ch/",
			favicon: "assets/stations/radio_swiss_classic.png",
			tags: "classical,orchestra",
			country: "Switzerland",
			countrycode: "CH",
			bitrate: 128,
			codec: "MP3",
			clickcount: 96000,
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
	POP: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=90',
	DANCE:
		'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=90',
	ROCK: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=1200&auto=format&fit=crop&q=90',
	TECHNO:
		'https://images.unsplash.com/photo-1574169208507-84376144848b?w=1200&auto=format&fit=crop&q=90',
	HOUSE:
		'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&auto=format&fit=crop&q=90',
	DEEPHOUSE:
		'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?w=1200&auto=format&fit=crop&q=90',
	TRANCE:
		'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=1200&auto=format&fit=crop&q=90',
	PSYTRANCE:
		'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=90',
	DNB: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1200&auto=format&fit=crop&q=90',
	PHONK:
		'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=90',
	SYNTHWAVE:
		'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1200&auto=format&fit=crop&q=90',
	LOFI: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=1200&auto=format&fit=crop&q=90',
	AMBIENT:
		'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=1200&auto=format&fit=crop&q=90',
	CHILLOUT:
		'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=90',
	JAZZ: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=1200&auto=format&fit=crop&q=90',
	BLUES:
		'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=90',
	CLASSICAL:
		'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=1200&auto=format&fit=crop&q=90',
	RETRO:
		'https://images.unsplash.com/photo-1526478806334-5fd488fcaabc?w=1200&auto=format&fit=crop&q=90',
	RAP: 'https://images.unsplash.com/photo-1509718443690-d8e2fb3474b7?w=1200&auto=format&fit=crop&q=90',
	RNB: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200&auto=format&fit=crop&q=90',
	METAL:
		'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&auto=format&fit=crop&q=90',
	INDIE:
		'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200&auto=format&fit=crop&q=90',
	REGGAE:
		'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=1200&auto=format&fit=crop&q=90',
	LATIN:
		'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&auto=format&fit=crop&q=90',
	COUNTRY:
		'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=1200&auto=format&fit=crop&q=90',
	RUSSIAN:
		'https://images.unsplash.com/photo-1513326738677-b964603b136d?w=1200&auto=format&fit=crop&q=90',
	DEFAULT:
		'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200&auto=format&fit=crop&q=90',
}

const customStationStreams = {
	rtl2: 'https://streaming-ice.audiomeans.fr/rtl/feed-rtl2-mp3-128',
	'rtl 2': 'https://streaming-ice.audiomeans.fr/rtl/feed-rtl2-mp3-128',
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
	// Russian Stations
	maximum: 'https://top-radio.ru/assets/image/radio/180/mamimum2.jpg',
	максимум: 'https://top-radio.ru/assets/image/radio/180/mamimum2.jpg',
	record: 'https://top-radio.ru/assets/image/radio/180/record.png',
	рекорд: 'https://top-radio.ru/assets/image/radio/180/record.png',
	radiorecord: 'https://top-radio.ru/assets/image/radio/180/record.png',
	nashe: 'https://top-radio.ru/assets/image/radio/180/nashe-radio.png',
	наше: 'https://top-radio.ru/assets/image/radio/180/nashe-radio.png',
	dfm: 'https://top-radio.ru/assets/image/radio/180/dfm.png',
	дфм: 'https://top-radio.ru/assets/image/radio/180/dfm.png',
	'retro fm': 'https://top-radio.ru/assets/image/radio/180/retro-fm.png',
	'ретро фм': 'https://top-radio.ru/assets/image/radio/180/retro-fm.png',
	'ретро fm': 'https://top-radio.ru/assets/image/radio/180/retro-fm.png',
	retrofm: 'https://top-radio.ru/assets/image/radio/180/retro-fm.png',
	'europa plus': 'https://top-radio.ru/assets/image/radio/180/europa-plus.png',
	'европа плюс': 'https://top-radio.ru/assets/image/radio/180/europa-plus.png',
	europaplus: 'https://top-radio.ru/assets/image/radio/180/europa-plus.png',
	'russkoe radio':
		'https://top-radio.ru/assets/image/radio/180/russkoe-radio.jpg',
	'русское радио':
		'https://top-radio.ru/assets/image/radio/180/russkoe-radio.jpg',
	'русские песни':
		'https://top-radio.ru/assets/image/radio/180/russkoe-radio.jpg',
	'русский рок': 'https://top-radio.ru/assets/image/radio/180/rockfm.jpg',
	'дискотека ссср': 'https://top-radio.ru/assets/image/radio/180/retro-fm.png',
	шансон: 'https://top-radio.ru/assets/image/radio/180/shanson.png',
	shanson: 'https://top-radio.ru/assets/image/radio/180/shanson.png',
	'радио энергия':
		'https://top-radio.ru/assets/image/radio/180/radio-energy.png',
	'радио energy':
		'https://top-radio.ru/assets/image/radio/180/radio-energy.png',
	'energy nrj': 'https://top-radio.ru/assets/image/radio/180/radio-energy.png',
	energy: 'https://top-radio.ru/assets/image/radio/180/radio-energy.png',
	nrj: 'https://top-radio.ru/assets/image/radio/180/radio-energy.png',
	'релакс фм': 'https://top-radio.ru/assets/image/radio/180/relax-fm.png',
	'relax fm': 'https://top-radio.ru/assets/image/radio/180/relax-fm.png',
	'радио дача': 'https://top-radio.ru/assets/image/radio/180/radio-dacha.png',
	'radio dacha': 'https://top-radio.ru/assets/image/radio/180/radio-dacha.png',
	'хит фм': 'https://top-radio.ru/assets/image/radio/180/hit-fm.png',
	'hit fm': 'https://top-radio.ru/assets/image/radio/180/hit-fm.png',
	'серебряный дождь':
		'https://top-radio.ru/assets/image/radio/180/silver-rain.png',
	'silver rain': 'https://top-radio.ru/assets/image/radio/180/silver-rain.png',
	'монте-карло': 'https://top-radio.ru/assets/image/radio/180/monte-carlo.png',
	'monte carlo': 'https://top-radio.ru/assets/image/radio/180/monte-carlo.png',
	'вести фм': 'https://top-radio.ru/assets/image/radio/180/vesti-fm.png',
	'вести fm': 'https://top-radio.ru/assets/image/radio/180/vesti-fm.png',
	'vesti fm': 'https://top-radio.ru/assets/image/radio/180/vesti-fm.png',
	'юмор фм': 'https://top-radio.ru/assets/image/radio/180/yumor-fm.png',
	'радио 7': 'assets/stations/radio_7_moscow.jpg',
	'radio 7 moscow': 'assets/stations/radio_7_moscow.jpg',
	'radio7.ru': 'assets/stations/radio_7_moscow.jpg',
	'studio 21': 'https://top-radio.ru/assets/image/radio/180/studio21.png',
	'rock fm': 'https://top-radio.ru/assets/image/radio/180/rockfm.jpg',
	'comedy radio':
		'https://top-radio.ru/assets/image/radio/180/comedy-radio.png',
	комеди: 'https://top-radio.ru/assets/image/radio/180/comedy-radio.png',
	'like fm': 'https://top-radio.ru/assets/image/radio/180/likefm.png',
	'лайк фм': 'https://top-radio.ru/assets/image/radio/180/likefm.png',
	'дорожное радио': 'assets/stations/dorozhnoe_radio.png',
	'dorozhnoe radio': 'assets/stations/dorozhnoe_radio.png',
	'dorognoe radio': 'assets/stations/dorozhnoe_radio.png',
	'dorognoe.ru': 'assets/stations/dorozhnoe_radio.png',
	'радио «комсомольская правда» | кп россия':
		'assets/stations/radio_kp.png',
	'радио «комсомольская правда»': 'assets/stations/radio_kp.png',
	'комсомольская правда': 'assets/stations/radio_kp.png',
	'radiokp.ru': 'assets/stations/radio_kp.png',
	'радио маяк (radio mayak)': 'assets/stations/radio_mayak.jpg',
	'радиостация маяк москва 128kbs': 'assets/stations/radio_mayak.jpg',
	'радио "маяк"': 'assets/stations/radio_mayak.jpg',
	'радио маяк': 'assets/stations/radio_mayak.jpg',
	'маяк москва': 'assets/stations/radio_mayak.jpg',
	'radio mayak': 'assets/stations/radio_mayak.jpg',
	'radiomayak.ru': 'assets/stations/radio_mayak.jpg',
	'smotrim.ru/radiomayak': 'assets/stations/radio_mayak.jpg',
	'wave anime radio': 'assets/stations/wave_anime_radio.jpg',
	'waveani.fun': 'assets/stations/wave_anime_radio.jpg',
	'радио книга': 'assets/stations/radio_kniga.jpg',
	'radiokniga.com': 'assets/stations/radio_kniga.jpg',
	'радио звезда': 'assets/stations/radio_zvezda.png',
	'звезда 95.6': 'assets/stations/radio_zvezda.png',
	'radiozvezda.ru': 'assets/stations/radio_zvezda.png',
	'спокойное радио': 'assets/stations/spokoinoe_radio.jpg',
	'spokoinoeradio.ru': 'assets/stations/spokoinoe_radio.jpg',
	'маруся фм': 'assets/stations/marusya_fm.png',
	'маруся fm': 'assets/stations/marusya_fm.png',
	'marusya fm': 'assets/stations/marusya_fm.png',
	'enigmatic 3 - magnetic chillout': 'assets/stations/enigmatic_3.jpg',
	'enigmatic 3': 'assets/stations/enigmatic_3.jpg',
	'enigmatic.su': 'assets/stations/enigmatic_3.jpg',
	'radio caprice - classical piano':
		'assets/stations/radcap_classical_piano.png',
	'radio caprice classical piano':
		'assets/stations/radcap_classical_piano.png',
	'говорит москва': 'assets/stations/govorit_moskva.jpg',
	'govoritmoskva.ru': 'assets/stations/govorit_moskva.jpg',
	'радио спутник': 'assets/stations/radio_sputnik.png',
	'михаил круг радио': 'assets/stations/mikhail_krug_radio.jpg',
	'михаил круг': 'assets/stations/mikhail_krug_radio.jpg',
	'бизнес fm —  business fm (moscow)':
		'assets/stations/business_fm.jpg',
	'бизнес fm — business fm (moscow)': 'assets/stations/business_fm.jpg',
	'business fm (moscow)': 'assets/stations/business_fm.jpg',
	'бизнес fm': 'assets/stations/business_fm.jpg',
	'bfm.ru': 'assets/stations/business_fm.jpg',
	'дядя ваня на даче (18+)': 'assets/stations/dyadya_vanya_dacha.jpg',
	'дядя ваня на даче': 'assets/stations/dyadya_vanya_dacha.jpg',
	'радио россии (radio russia)': 'assets/stations/radio_rossii.jpg',
	'радио россии': 'assets/stations/radio_rossii.jpg',
	'radiorus.ru': 'assets/stations/radio_rossii.jpg',
	'radcap - russian punk rock':
		'assets/stations/radcap_russian_punk.png',
	'russian punk rock': 'assets/stations/radcap_russian_punk.png',
	'radcap.ru/punkru': 'assets/stations/radcap_russian_punk.png',
	'radio caprice - future garage':
		'assets/stations/radcap_future_garage.png',
	'radcap.ru/futuregarage': 'assets/stations/radcap_future_garage.png',
	'radio caprice - relaxation music':
		'assets/stations/radcap_relaxation.png',
	'radio caprice relaxation': 'assets/stations/radcap_relaxation.png',
	'russian lounge': 'assets/stations/russian_lounge.png',
	'muzdolet.com': 'assets/stations/russian_lounge.png',
	'виктор цой (кино)': 'assets/stations/viktor_tsoi_kino.jpg',
	'виктор цой': 'assets/stations/viktor_tsoi_kino.jpg',
	'oriat fm': 'assets/stations/oriat_fm.png',
	'oriatfm.uz': 'assets/stations/oriat_fm.png',
	'sputnik arabic': 'assets/stations/sputnik_arabic.png',
	'sarabic.ae': 'assets/stations/sputnik_arabic.png',
	'auto radio kazakhstan': 'assets/stations/avtoradio_kz.png',
	'avtoradio.kz': 'assets/stations/avtoradio_kz.png',
	'101.ru ддт': 'assets/stations/101_ddt.png',
	'101.ru/radio/channel/112': 'assets/stations/101_ddt.png',
	'radio tabassum': 'assets/stations/radio_tabassum.png',
	'tabassum.uz': 'assets/stations/radio_tabassum.png',
	'101.ru любэ': 'assets/stations/101_lube.png',
	'101.ru/radio/channel/158': 'assets/stations/101_lube.png',
	'радио sana': 'assets/stations/radio_sana.jpg',
	radiosana: 'assets/stations/radio_sana.jpg',
	'hordelo.kz': 'assets/stations/radio_sana.jpg',
	'wsnr 620 "davidzon radio" jersey city, nj':
		'assets/stations/davidzon_radio.png',
	'davidzon radio': 'assets/stations/davidzon_radio.png',
	'davidzonradio.com': 'assets/stations/davidzon_radio.png',
	'канал "русский хит" radio rusrek радио русская реклама':
		'assets/stations/radio_rusrek.png',
	'радио русская реклама': 'assets/stations/radio_rusrek.png',
	'radio rusrek': 'assets/stations/radio_rusrek.png',
	'rusrek.com': 'assets/stations/radio_rusrek.png',
	'101.ru агата кристи': 'assets/stations/101_agata_kristi.png',
	'101.ru/radio/channel/139': 'assets/stations/101_agata_kristi.png',
	'101.ru алексей брянцев': 'assets/stations/101_bryancev.jpg',
	'алексей брянцев': 'assets/stations/101_bryancev.jpg',
	'101.ru/radio/user/927583': 'assets/stations/101_bryancev.jpg',
	'радио орфей - популярная классика 256kbps':
		'assets/stations/radio_orfey.png',
	'радио орфей': 'assets/stations/radio_orfey.png',
	'orpheusradio.ru': 'assets/stations/radio_orfey.png',
	'radio caprice - russian rock':
		'assets/stations/radcap_russian_rock.png',
	'radio caprice russian rock':
		'assets/stations/radcap_russian_rock.png',
	'жана fm': 'assets/stations/zhana_fm.png',
	'жана фм': 'assets/stations/zhana_fm.png',
	'zhanafm.kz': 'assets/stations/zhana_fm.png',
	'radio caprice - авторская / бардовская песня':
		'assets/stations/radcap_bard.png',
	'бардовская песня': 'assets/stations/radcap_bard.png',
	'radcap.ru/bard': 'assets/stations/radcap_bard.png',
	'zhulduz radio': 'assets/stations/zhulduz_radio.png',
	'zhuldyzfm.kz': 'assets/stations/zhulduz_radio.png',
	'101.ru чайф': 'assets/stations/101_chaif.png',
	'101.ru/radio/channel/106': 'assets/stations/101_chaif.png',
	'детский хит - kids hit': 'assets/stations/kids_hit.jpg',
	'детский хит': 'assets/stations/kids_hit.jpg',
	kidshitvolna: 'assets/stations/kids_hit.jpg',
	'err raadio 4': 'assets/stations/err_raadio4.png',
	'raadio 4': 'assets/stations/err_raadio4.png',
	'r4.err.ee': 'assets/stations/err_raadio4.png',
	'??????? ????? (russian wave)': 'assets/stations/russian_wave.jpg',
	'russian wave': 'assets/stations/russian_wave.jpg',
	'русская волна': 'assets/stations/russian_wave.jpg',
	'ru.volna.top': 'assets/stations/russian_wave.jpg',
	'radio laluna': 'assets/stations/radio_laluna.png',
	laluna: 'assets/stations/radio_laluna.png',
	'radio orthodox chants': 'assets/stations/radio_orthodox_chants.png',
	'orthodox-chants.ru': 'assets/stations/radio_orthodox_chants.png',
	'bolshoe radio': 'assets/stations/bolshoe_radio.png',
	'big-radio.ru': 'assets/stations/bolshoe_radio.png',
	'brooklyn fm': 'assets/stations/brooklyn_fm.png',
	'bfmradio.us': 'assets/stations/brooklyn_fm.png',
	'апекс-радио новокузнецк 100.5 fm': 'assets/stations/apex_radio.png',
	'апекс-радио': 'assets/stations/apex_radio.png',
	'apexradio.ru': 'assets/stations/apex_radio.png',
	'radio caprice - russian pop music': 'assets/stations/radcap_russian_pop.png',
	'radcap.ru/popru': 'assets/stations/radcap_russian_pop.png',
	'caprice radio - dark dubstep': 'assets/stations/radcap_dark_dubstep.png',
	'radio caprice - dark dubstep': 'assets/stations/radcap_dark_dubstep.png',
	'radcap.ru/darkdubstep': 'assets/stations/radcap_dark_dubstep.png',
	'radio of russia - moscow': 'assets/stations/radio_rossii.jpg',
	'radio of russia': 'assets/stations/radio_rossii.jpg',
	'радио sputnik (россия) 256 кбит/с': 'assets/stations/radio_sputnik_ru.png',
	'радио sputnik': 'assets/stations/radio_sputnik_ru.png',
	'ria.ru/radio': 'assets/stations/radio_sputnik_ru.png',
	'гарик сукачёв': 'assets/stations/garik_sukachev.jpg',
	'гарик сукачев': 'assets/stations/garik_sukachev.jpg',
	'soloviev fm': 'assets/stations/soloviev_fm.jpg',
	'соловьёв fm': 'assets/stations/soloviev_fm.jpg',
	'соловьев fm': 'assets/stations/soloviev_fm.jpg',
	'90-е россия': 'assets/stations/90e_rossiya.jpg',
	'90ru': 'assets/stations/90e_rossiya.jpg',
	'athens radio trance': 'assets/stations/athens_radio_trance.png',
	'tranceathena.com': 'assets/stations/athens_radio_trance.png',
	'radio caprice - acid house / trance / techno':
		'assets/stations/radcap_acid_house.png',
	'radio caprice - acid house': 'assets/stations/radcap_acid_house.png',
	'radcap.ru/acid': 'assets/stations/radcap_acid_house.png',
	'ravefm.org': 'assets/stations/rave_fm.png',
	'sonic flow radio': 'assets/stations/sonic_flow_radio.png',
	'sonicflowradio.co.uk': 'assets/stations/sonic_flow_radio.png',
	'radiozora chill': 'assets/stations/radiozora_chill.png',
	'radio ozora chill': 'assets/stations/radiozora_chill.png',
	radiozora: 'assets/stations/radiozora.png',
	'radio ozora': 'assets/stations/radiozora.png',
	'goa world': 'assets/stations/goa_world.png',
	'goa.world': 'assets/stations/goa_world.png',
	'getarum radio': 'assets/stations/getarum_radio.jpg',
	'getarum.com': 'assets/stations/getarum_radio.jpg',
	'dmt-fm - eu server 320k': 'assets/stations/dmt_fm.png',
	'dmt-fm': 'assets/stations/dmt_fm.png',
	'dmt-fm.com': 'assets/stations/dmt_fm.png',
	bluffphonica: 'assets/stations/bluffphonica.jpg',
	'bluffphonica.at': 'assets/stations/bluffphonica.jpg',
	'radio caprice - suomisaundi': 'assets/stations/radcap_suomisaundi.png',
	'suomisaundi / freeform psytrance': 'assets/stations/radcap_suomisaundi.png',
	'radcap.ru/suomisaundi': 'assets/stations/radcap_suomisaundi.png',
	'evolvian radio': 'assets/stations/evolvian_radio.png',
	'evolvianradio.co.uk': 'assets/stations/evolvian_radio.png',
	'radio caprice - psychobilly': 'assets/stations/radcap_psychobilly.png',
	'radcap.ru/psychobilly': 'assets/stations/radcap_psychobilly.png',
	'krautrock-world': 'assets/stations/krautrock_world.png',
	'krautrock world': 'assets/stations/krautrock_world.png',
	'exclusively the doors': 'assets/stations/exclusively_the_doors.jpg',
	'radio caprice - psybient': 'assets/stations/radcap_psybient.png',
	'exclusively santana': 'assets/stations/exclusively_santana.jpg',
	'rockserwis.fm': 'assets/stations/rockserwis_fm.png',
	rockserwis: 'assets/stations/rockserwis_fm.png',
	'psychedelik ambient chill by yuman':
		'assets/stations/psychedelik_ambient.png',
	'psychedelik ambient chill': 'assets/stations/psychedelik_ambient.png',
	'psychedelik.com/ambient': 'assets/stations/psychedelik_ambient.png',
	'exclusively the beatles': 'assets/stations/exclusively_the_beatles.jpg',

	// Pop & Top 40
	'channel 955': 'assets/stations/channel955_dark.jpg',
	'channel 95.5': 'assets/stations/channel955_dark.jpg',
	wkqi: 'assets/stations/channel955_dark.jpg',
	'102.7 kiis': 'assets/stations/kiis_fm.svg',
	kiis: 'assets/stations/kiis_fm.svg',
	'capital fm london': 'assets/stations/capital_fm_london.png',
	'capital london': 'assets/stations/capital_fm_london.png',
	'capital fm': 'assets/stations/capital_fm_london.png',
	whtz: 'https://upload.wikimedia.org/wikipedia/en/e/e2/WHTZ_logo.png',
	z100: 'https://upload.wikimedia.org/wikipedia/en/e/e2/WHTZ_logo.png',
	mirchi:
		'https://onlineradiohub.com/wp-content/uploads/2023/05/mirchi-top20-fm.jpg',
	swr3: 'https://swr3.de/assets/swr3/icons/apple-touch-icon.png',
	'los 40':
		'https://los40es00.epimg.net/estaticos/recursosgraficos/v1/img/app/los40_192.png',
	los40:
		'https://los40es00.epimg.net/estaticos/recursosgraficos/v1/img/app/los40_192.png',
	'80s80s':
		'https://upload.80s80s.de/production/static/1697296555757/icons/icon_512.ewwAEi8A30w.png',
	'heart 80s':
		'https://www.heart.co.uk/assets_v4r/heart/img/favicon-196x196.png',
	'radio italia': 'https://www.radioitalia.it/images/logo-radioitalia.png',
	'radio deejay':
		'https://static2.mytuner.mobi/media/tvos_radios/299/radio-deejay.ca197396.jpg',
	'deejay.it':
		'https://static2.mytuner.mobi/media/tvos_radios/299/radio-deejay.ca197396.jpg',
	'radio 105':
		'https://www.105.net/wp-content/uploads/2026/01/Radio_105_logo.png',
	'105 network':
		'https://www.105.net/wp-content/uploads/2026/01/Radio_105_logo.png',
	'bayern 3':
		'https://api.ardmediathek.de/image-service/images/urn:ard:image:52fd25fc45de7c6a?w=512',
	'power pop':
		'https://cdn.powergroup.com.tr/image/700x700/powerapp/new_logo_v2.png',
	powerpop:
		'https://cdn.powergroup.com.tr/image/700x700/powerapp/new_logo_v2.png',
	rtl2: 'https://static.rtl2.fr/versions/www/7.0.413/img/util/rtl2.png',
	'rtl 2': 'https://static.rtl2.fr/versions/www/7.0.413/img/util/rtl2.png',
	'super fm':
		'https://mediacdns.karnaval.com/media/station_media/1/default_images/meta_image.png',
	superfm:
		'https://mediacdns.karnaval.com/media/station_media/1/default_images/meta_image.png',
	'süper fm':
		'https://mediacdns.karnaval.com/media/station_media/1/default_images/meta_image.png',
	süperfm:
		'https://mediacdns.karnaval.com/media/station_media/1/default_images/meta_image.png',
	'radio eins':
		'https://www.radioeins.de/content/dam/rbb/rbb/logos/touch/rad-192.png',
	radioeins:
		'https://www.radioeins.de/content/dam/rbb/rbb/logos/touch/rad-192.png',
	'rmf fm': 'assets/stations/rmf_fm.png',
	'rmf.fm': 'assets/stations/rmf_fm.png',
	'europe 2': 'assets/stations/europe_2.png',
	europe2: 'assets/stations/europe_2.png',
	'heart.co.uk': 'assets/stations/heart_fm.png',
	'heart uk': 'assets/stations/heart_fm.png',
	'heart london': 'assets/stations/heart_fm.png',
	'heart 90s': 'assets/stations/heart_fm.png',
	'heart dance': 'assets/stations/heart_fm.png',
	'heart 00s': 'assets/stations/heart_fm.png',
	'heart xmas': 'assets/stations/heart_fm.png',
	'ndr 2': 'assets/stations/ndr2.png',
	ndr2: 'assets/stations/ndr2.png',
	'r101 fm': 'assets/stations/r101_fm.png',
	r101: 'assets/stations/r101_fm.png',
	'antena 1': 'assets/stations/antena1.png',
	antena1: 'assets/stations/antena1.png',
	'hit radio ffh': 'assets/stations/hit_radio_ffh.png',
	'ffh.de': 'assets/stations/hit_radio_ffh.png',
	'radio romania actualitati': 'assets/stations/radio_romania_actualitati.png',
	'radio romania actualități': 'assets/stations/radio_romania_actualitati.png',
	'romania-actualitati.ro': 'assets/stations/radio_romania_actualitati.png',
	'radiox.co.uk': 'assets/stations/radio_x.png',
	'radio x classic': 'assets/stations/radio_x.png',
	'radio x manchester': 'assets/stations/radio_x.png',
	'radio x london': 'assets/stations/radio_x.png',
	'radio x uk': 'assets/stations/radio_x.png',
	'i-radio jakarta': 'assets/stations/iradio_jakarta.png',
	'iradiofm.com': 'assets/stations/iradio_jakarta.png',
	'i-radio': 'assets/stations/iradio_jakarta.png',
	'bigfm deutschland': 'assets/stations/bigfm.png',
	'bigfm.de': 'assets/stations/bigfm.png',
	bigfm: 'assets/stations/bigfm.png',
	'j-pop christmas': 'assets/stations/jpop_christmas.png',
	'jpop christmas': 'assets/stations/jpop_christmas.png',
	'dr p3': 'assets/stations/dr_p3.png',
	'dr.dk/p3': 'assets/stations/dr_p3.png',
	'dr.dk/lyd/p3': 'assets/stations/dr_p3.png',
	'radio srf 3': 'assets/stations/radio_srf3.png',
	'srf 3': 'assets/stations/radio_srf3.png',
	'radio-srf-3': 'assets/stations/radio_srf3.png',
	'big b radio - kpop': 'assets/stations/big_b_kpop.png',
	'big b radio': 'assets/stations/big_b_kpop.png',
	'bigbradio.net': 'assets/stations/big_b_kpop.png',
	'loca fm urban': 'assets/stations/loca_fm_urban.svg',
	'loca urban': 'assets/stations/loca_fm_urban.svg',
	'locafm.com/loca-urban': 'assets/stations/loca_fm_urban.svg',
	'chocolate fm': 'assets/stations/chocolate_fm.png',
	'chocolatefm.com': 'assets/stations/chocolate_fm.png',
	qmusic: 'assets/stations/qmusic.png',
	'q-music': 'assets/stations/qmusic.png',
	'qmusic.nl': 'assets/stations/qmusic.png',
	'qmusic.be': 'assets/stations/qmusic.png',
	'shonan beach fm 78.9': 'assets/stations/shonan_beach_fm.png',
	'shonan beach fm': 'assets/stations/shonan_beach_fm.png',
	'beachfm.co.jp': 'assets/stations/shonan_beach_fm.png',
	'yojosuknam radio': 'assets/stations/yojosuknam.png',
	yojosuknam: 'assets/stations/yojosuknam.png',
	'music.yojosuknam.com': 'assets/stations/yojosuknam.png',
	'radio birikina': 'assets/stations/radio_birikina.png',
	'birikina.it': 'assets/stations/radio_birikina.png',
	birikina: 'assets/stations/radio_birikina.png',
	'jovem pan fm - florianopolis': 'assets/stations/jovem_pan_florianopolis.png',
	'jovem pan fm - florianópolis': 'assets/stations/jovem_pan_florianopolis.png',
	'jovem pan fm florianopolis': 'assets/stations/jovem_pan_florianopolis.png',
	'afiliada/floripa-fm': 'assets/stations/jovem_pan_florianopolis.png',
	'radio piterpan': 'assets/stations/radio_piterpan.png',
	'piterpan.it': 'assets/stations/radio_piterpan.png',
	piterpan: 'assets/stations/radio_piterpan.png',
	'radio popolare': 'assets/stations/radio_popolare.png',
	'radiopopolare.it': 'assets/stations/radio_popolare.png',
	'mixadance fm': 'assets/stations/mixadance_fm.png',
	'mixadance.fm': 'assets/stations/mixadance_fm.png',
	mixadance: 'assets/stations/mixadance_fm.png',
	bollywood_dance: 'assets/stations/bollywood_dance.png',
	'bollywood dance': 'assets/stations/bollywood_dance.png',
	bollywooddance: 'assets/stations/bollywood_dance.png',
	'abba radio': 'assets/stations/abba_radio.png',
	abbaradio: 'assets/stations/abba_radio.png',
	'101.ru/radio/user/1785788': 'assets/stations/abba_radio.png',
	'club hits 2000s': 'assets/stations/club_hits_2000s.png',
	'lan.fm': 'assets/stations/club_hits_2000s.png',
	'power dance': 'assets/stations/power_dance.png',
	powerdance: 'assets/stations/power_dance.png',
	discovertranceradio: 'assets/stations/discover_trance.png',
	'discover trance': 'assets/stations/discover_trance.png',
	'discovertrance.com': 'assets/stations/discover_trance.png',
	'141.164.38.238/public/ara_fm': 'assets/stations/ara_fm.png',
	'public/ara_fm': 'assets/stations/ara_fm.png',
	'pure ibiza radio': 'assets/stations/pure_ibiza.png',
	'pure ibiza': 'assets/stations/pure_ibiza.png',
	'pureibizaradio.com': 'assets/stations/pure_ibiza.png',
	'radio club dj': 'assets/stations/radio_club_dj.png',
	'radioclubdj.prv.pl': 'assets/stations/radio_club_dj.png',
	radioclubdj: 'assets/stations/radio_club_dj.png',
	'virgin radio romania': 'assets/stations/virgin_radio_romania.png',
	'virgin radio românia': 'assets/stations/virgin_radio_romania.png',
	'virginradio.ro': 'assets/stations/virgin_radio_romania.png',
	'__club__ by rautemusik': 'assets/stations/rautemusik_club.png',
	'club by rautemusik': 'assets/stations/rautemusik_club.png',
	'rautemusik club': 'assets/stations/rautemusik_club.png',
	'rm.fm/club': 'assets/stations/rautemusik_club.png',
	'radio red phuket': 'assets/stations/radio_red_phuket.png',
	'radioredphuket.com': 'assets/stations/radio_red_phuket.png',
	'red phuket': 'assets/stations/radio_red_phuket.png',
	'eska - do pracy': 'assets/stations/eska_do_pracy.png',
	'eska do pracy': 'assets/stations/eska_do_pracy.png',
	'orbital.pt': 'assets/stations/orbital.png',
	'technolovers eurodance': 'assets/stations/technolovers_eurodance.png',
	'technolovers - eurodance': 'assets/stations/technolovers_eurodance.png',
	'bkk.fm': 'assets/stations/bkk_fm.png',
	'bkk fm': 'assets/stations/bkk_fm.png',
	'urbano 106': 'assets/stations/urbano_106.png',
	'urbano106.com': 'assets/stations/urbano_106.png',
	'dance uk radio': 'assets/stations/dance_uk_radio.png',
	danceradiouk: 'assets/stations/dance_uk_radio.png',
	'danceradiouk.com': 'assets/stations/dance_uk_radio.png',
	'diab fm': 'assets/stations/diab_fm.png',
	'amr diab fm': 'assets/stations/diab_fm.png',
	'amr-diab-fm': 'assets/stations/diab_fm.png',
	'jam fm': 'assets/stations/jam_fm.png',
	'jam.fm': 'assets/stations/jam_fm.png',
	'after hours – melodic house': 'assets/stations/after_hours.png',
	'after hours - melodic house': 'assets/stations/after_hours.png',
	'melodic house & dnb': 'assets/stations/after_hours.png',
	'bgp.rodeo/public/after_hours': 'assets/stations/after_hours.png',
	'dj radio romania': 'assets/stations/dj_radio_romania.png',
	'djradio.ro': 'assets/stations/dj_radio_romania.png',
	'ghetto vibes radio': 'assets/stations/ghetto_vibes.png',
	'ghetto vibes': 'assets/stations/ghetto_vibes.png',
	'radio-romantic.ro': 'assets/stations/romantic_radio.png',
	'christmas hits radio nl': 'assets/stations/christmas_hits_nl.png',
	'christmashits.net': 'assets/stations/christmas_hits_nl.png',
	'hard rock radio fm': 'assets/stations/hard_rock_radio_fm.png',
	'hardrockradiofm.weebly.com': 'assets/stations/hard_rock_radio_fm.png',
	'radio paradise rock mix': 'assets/stations/rp_rock_mix.png',
	'hard rock heaven': 'assets/stations/hard_rock_heaven.png',
	'hrhradio.com': 'assets/stations/hard_rock_heaven.png',
	'virgin radio classic rock': 'assets/stations/virgin_classic_rock.png',
	'virgin-radio-rock-classic': 'assets/stations/virgin_classic_rock.png',
	'oldies internet radio': 'assets/stations/oldies_internet_radio.png',
	'oldiesinternetradio.com': 'assets/stations/oldies_internet_radio.png',
	'antenne bayern - classic rock': 'assets/stations/antenne_classic_rock.png',
	'antenne bayern classic rock': 'assets/stations/antenne_classic_rock.png',
	'radio bob! bobs alternative': 'assets/stations/radiobob_alt_rock.png',
	'bobs alternative rock': 'assets/stations/radiobob_alt_rock.png',
	"bob's alternative rock": 'assets/stations/radiobob_alt_rock.png',
	'radio bob alternative rock': 'assets/stations/radiobob_alt_rock.png',
	'radio bob! classic rock': 'assets/stations/radiobob_classic_rock.png',
	'radio bob classic rock': 'assets/stations/radiobob_classic_rock.png',
	'bobs classic rock': 'assets/stations/radiobob_classic_rock.png',
	'radio bob': 'assets/stations/radiobob.png',
	'radiobob.de': 'assets/stations/radiobob.png',
	schwarzwaldradio: 'assets/stations/schwarzwaldradio.png',
	'el fonografo': 'assets/stations/el_fonografo.png',
	'elfonografo.mx': 'assets/stations/el_fonografo.png',
	'radio rock - 89,1': 'assets/stations/radio_rock_891.png',
	'radio rock 89,1': 'assets/stations/radio_rock_891.png',
	'radio rock - 89.1': 'assets/stations/radio_rock_891.png',
	'radiorock.com.br': 'assets/stations/radio_rock_891.png',
	'hey radyo': 'assets/stations/hey_radyo.png',
	'heyradyo.com': 'assets/stations/hey_radyo.png',
	'947.co.za': 'assets/stations/radio_947.png',
	'radio 88.6': 'assets/stations/radio_886.png',
	'radio886.at': 'assets/stations/radio_886.png',
	'rdmix love songs': 'assets/stations/rdmix_love_songs.png',
	'rdmix love': 'assets/stations/rdmix_love_songs.png',
	'88.9 noticias': 'assets/stations/noticias_889.png',
	'889noticias.mx': 'assets/stations/noticias_889.png',
	'exclusively pink floyd - hits': 'assets/stations/pink_floyd_hits.png',
	'exclusively pink floyd': 'assets/stations/pink_floyd_hits.png',
	'static – 90s': 'assets/stations/static_alt_rock.png',
	'static - 90s': 'assets/stations/static_alt_rock.png',
	'bgp.rodeo/public/static': 'assets/stations/static_alt_rock.png',
	'1000 oldies': 'assets/stations/laut_1000_oldies.png',
	'1000oldies': 'assets/stations/laut_1000_oldies.png',
	'mix ochentas': 'assets/stations/mix_ochentas.png',
	"virgin radio rock '70": 'assets/stations/virgin_rock_70.png',
	'virgin radio rock 70': 'assets/stations/virgin_rock_70.png',
	'virgin-radio-rock-70': 'assets/stations/virgin_rock_70.png',
	'neu radio': 'assets/stations/neu_radio.png',
	'neuradio.it': 'assets/stations/neu_radio.png',
	'__techno__ by rautemusik': 'assets/stations/rautemusik_techno.png',
	'rautemusik - techno': 'assets/stations/rautemusik_techno.png',
	'rautemusik.fm techno': 'assets/stations/rautemusik_techno.png',
	'rm.fm/techno': 'assets/stations/rautemusik_techno.png',
	'electrodanceworld radio': 'assets/stations/electrodanceworld.png',
	electrodanceworld: 'assets/stations/electrodanceworld.png',
	'uzic.ch': 'assets/stations/uzic_ch.png',
	'minimal mix radio': 'assets/stations/minimal_mix.png',
	'minimalmix.com': 'assets/stations/minimal_mix.png',
	'fluxfm - techno underground': 'assets/stations/fluxfm_techno.png',
	'fluxfm techno underground': 'assets/stations/fluxfm_techno.png',
	"friends of 'csb": 'assets/stations/wcsb_893.png',
	'friends of csb': 'assets/stations/wcsb_893.png',
	'wcsb.org': 'assets/stations/wcsb_893.png',
	'radio caprice - dub techno': 'assets/stations/radcap_dub_techno.png',
	'radio caprice dub techno': 'assets/stations/radcap_dub_techno.png',
	progressiveua: 'assets/stations/progressive_ua.png',
	'progressive ua': 'assets/stations/progressive_ua.png',
	'radio 1550': 'assets/stations/radio_1550.png',
	'la radio joven': 'assets/stations/radio_1550.png',
	'radio1550.com': 'assets/stations/radio_1550.png',
	'__house__ by rautemusik': 'assets/stations/rautemusik_house.png',
	'house by rautemusik': 'assets/stations/rautemusik_house.png',
	'rautemusik - house': 'assets/stations/rautemusik_house.png',
	'rautemusik house': 'assets/stations/rautemusik_house.png',
	'rm.fm/house': 'assets/stations/rautemusik_house.png',
	'radio caprice - dark techno': 'assets/stations/radcap_dark_techno.png',
	'radio caprice dark techno': 'assets/stations/radcap_dark_techno.png',
	'laut.fm/best-of-techno': 'assets/stations/best_of_techno.png',
	'traxx fm - tech minimal': 'assets/stations/traxx_tech_minimal.png',
	'traxx fm tech minimal': 'assets/stations/traxx_tech_minimal.png',
	'109fm': 'assets/stations/fm109.png',
	'109fm.net': 'assets/stations/fm109.png',
	'radio dance music anos 2000': 'assets/stations/dance_music_2000.png',
	'dancemusic2000.com': 'assets/stations/dance_music_2000.png',
	'toxors minimalradio': 'assets/stations/toxor_minimal.png',
	'toxor.de': 'assets/stations/toxor_minimal.png',
	'balearic fm': 'assets/stations/balearic_fm.png',
	'balearic-fm.com': 'assets/stations/balearic_fm.png',
	'__breakz.fm__': 'assets/stations/breakz_fm.png',
	'breakz.fm by rm.fm': 'assets/stations/breakz_fm.png',
	'breakz.fm by rautemusik': 'assets/stations/breakz_fm.png',
	'breakz.fm': 'assets/stations/breakz_fm.png',
	mixcult: 'assets/stations/mixcult.png',
	'mixcult.net': 'assets/stations/mixcult.png',
	'laut.fm/techno_classics': 'assets/stations/techno_classics.png',
	'radio caprice - minimal techno': 'assets/stations/radcap_minimal_techno.png',
	'radio caprice minimal techno': 'assets/stations/radcap_minimal_techno.png',
	'70s 80s 90s rdmix': 'assets/stations/rdmix_network.png',
	'capital dance': 'assets/stations/capital_dance.png',
	'italia dance music': 'assets/stations/italia_dance_music.png',
	'italiadancemusic.com': 'assets/stations/italia_dance_music.png',
	'total instrumental': 'assets/stations/total_instrumental.png',
	'radio-total-instrumental.de': 'assets/stations/total_instrumental.png',
	'beirut nights': 'assets/stations/beirut_nights.png',
	'beirutnights.com': 'assets/stations/beirut_nights.png',
	'discoradio - il ritmo': 'assets/stations/discoradio.png',
	'discoradio.it': 'assets/stations/discoradio.png',
	'somafm indie pop rocks': 'assets/stations/somafm_indiepop.png',
	'indie pop rocks': 'assets/stations/somafm_indiepop.png',
	'somafm.com/indiepop': 'assets/stations/somafm_indiepop.png',
	'radyo sputnik': 'assets/stations/radyo_sputnik.png',
	'anlatilaninotesi.com.tr': 'assets/stations/radyo_sputnik.png',
	'la noventera': 'assets/stations/la_noventera.png',
	'__christmas schlager__': 'assets/stations/christmas_schlager.png',
	'christmas schlager': 'assets/stations/christmas_schlager.png',
	'rm.fm/christmas-schlager': 'assets/stations/christmas_schlager.png',
	'rádio disney 91.3': 'assets/stations/radio_disney_913.png',
	'radio disney 91.3': 'assets/stations/radio_disney_913.png',
	'disney.com.br/radio': 'assets/stations/radio_disney_913.png',
	'104 christmas hits': 'assets/stations/christmas_hits_104.png',
	'playfm dublin': 'assets/stations/playfm_dublin.png',
	'playfmdublin.com': 'assets/stations/playfm_dublin.png',
	'laut.fm katzenpuff': 'assets/stations/katzenpuff.png',
	katzenpuff: 'assets/stations/katzenpuff.png',
	'laut.fm/katzenpuff': 'assets/stations/katzenpuff.png',
	'italian dance network': 'assets/stations/italian_dance_network.png',
	'italiandancenetwork.com': 'assets/stations/italian_dance_network.png',
	'coldstar radio': 'assets/stations/coldstar_radio.png',
	'coldstar.online': 'assets/stations/coldstar_radio.png',
	'1000 techno': 'assets/stations/techno_1000.png',
	'1000techno': 'assets/stations/techno_1000.png',
	'anima amoris dub techno mix': 'assets/stations/anima_amoris_dub.png',
	'anima amoris dub techno': 'assets/stations/anima_amoris_dub.png',
	'anima amoris': 'assets/stations/anima_amoris_dub.png',
	'anima.sknt.ru': 'assets/stations/anima_amoris_dub.png',
	'181.fm - techno club': 'assets/stations/techno_club_181.png',
	'181.fm techno club': 'assets/stations/techno_club_181.png',
	'techno trance techtrance': 'assets/stations/techtrance.png',
	techtrance: 'assets/stations/techtrance.png',
	'radcap.ru/techtrance': 'assets/stations/techtrance.png',
	'partyfm.dk': 'assets/stations/party_fm.png',
	'radio jovem pan 99.1 fm belo horizonte': 'assets/stations/jovem_pan_bh.png',
	'jovem pan 99.1 fm belo horizonte': 'assets/stations/jovem_pan_bh.png',
	'dnb&edm': 'assets/stations/dnb_edm.png',
	'dnb & edm': 'assets/stations/dnb_edm.png',
	'gds.fm': 'assets/stations/gds_fm.png',
	'gds fm': 'assets/stations/gds_fm.png',
	'remix fm': 'assets/stations/remix_fm.png',
	'remixfm.ru': 'assets/stations/remix_fm.png',
	'dance fm moldova': 'assets/stations/dance_fm_moldova.png',
	'dancefmmoldova.md': 'assets/stations/dance_fm_moldova.png',
	'radioparty.pl house party': 'assets/stations/radioparty_house.png',
	'technolovers - funky house': 'assets/stations/technolovers_funky_house.png',
	'technolovers funky house': 'assets/stations/technolovers_funky_house.png',
	'thegooshradio deep house': 'assets/stations/thegooshradio.png',
	thegooshradio: 'assets/stations/thegooshradio.png',
	'frequence 3 - dance': 'assets/stations/frequence3_dance.png',
	'frequence 3 dance': 'assets/stations/frequence3_dance.png',
	'кинозал.тв': 'assets/stations/kinozal_tv.png',
	'kinozal.tv': 'assets/stations/kinozal_tv.png',
	'ibiza live radio': 'assets/stations/ibiza_live_radio.png',
	'ibizaliveradio.com': 'assets/stations/ibiza_live_radio.png',
	'technolovers - bass house': 'assets/stations/technolovers_bass_house.png',
	'technolovers bass house': 'assets/stations/technolovers_bass_house.png',
	'miami paradise radio': 'assets/stations/miami_paradise.png',
	'mpradio.net': 'assets/stations/miami_paradise.png',
	'epic lounge - ibiza chillout lounge': 'assets/stations/epic_lounge_ibiza.png',
	'ibiza chillout lounge': 'assets/stations/epic_lounge_ibiza.png',
	'extravaganza radio': 'assets/stations/extravaganza_radio.png',
	'extravaganzaradio.com': 'assets/stations/extravaganza_radio.png',
	'jam progressive': 'assets/stations/jam_progressive.png',
	'jam5.uk': 'assets/stations/jam_progressive.png',
	'take a dj - radio': 'assets/stations/take_a_dj.png',
	'take a dj radio': 'assets/stations/take_a_dj.png',
	'laut.fm/takeadj-radio': 'assets/stations/take_a_dj.png',
	'b4b club dance': 'assets/stations/b4b_club_dance.png',
	'b4b club dance official': 'assets/stations/b4b_club_dance.png',
	'beatline – house & electronic mixes': 'assets/stations/beatline.png',
	'beatline - house & electronic mixes': 'assets/stations/beatline.png',
	'beatline.live': 'assets/stations/beatline.png',
	'best lounge radio': 'assets/stations/best_lounge.png',
	'nui radio': 'assets/stations/nui_radio.png',
	'nuiradio.ru': 'assets/stations/nui_radio.png',
	'radio samui online': 'assets/stations/radio_samui.png',
	'radiosamui.online': 'assets/stations/radio_samui.png',
	radioplaylive: 'assets/stations/radioplaylive.png',
	'radioplaylive.it': 'assets/stations/radioplaylive.png',
	'slim radio': 'assets/stations/slim_radio.png',
	'slimradio.co.uk': 'assets/stations/slim_radio.png',
	'soundvibe radio': 'assets/stations/soundvibe.png',
	'soundviberadio.com': 'assets/stations/soundvibe.png',
	'yellow party': 'assets/stations/yellow_party.png',
	'yellow.radio/radiochannel/yellow-party': 'assets/stations/yellow_party.png',
	'1.fm - amsterdam trance': 'assets/stations/onefm_amsterdam_trance.png',
	'1.fm amsterdam trance': 'assets/stations/onefm_amsterdam_trance.png',
	'amsterdam trance radio': 'assets/stations/onefm_amsterdam_trance.png',
	'eska gorąca 100': 'assets/stations/eska_goraca_100.png',
	'eska goraca 100': 'assets/stations/eska_goraca_100.png',
	'__trance__ by rautemusik': 'assets/stations/rautemusik_trance.png',
	'trance by rautemusik': 'assets/stations/rautemusik_trance.png',
	'rautemusik trance': 'assets/stations/rautemusik_trance.png',
	'rm.fm/trance': 'assets/stations/rautemusik_trance.png',
	'1.fm - ambient psychill': 'assets/stations/onefm_ambient_psychill.png',
	'1.fm ambient psychill': 'assets/stations/onefm_ambient_psychill.png',
	'ambient psychill': 'assets/stations/onefm_ambient_psychill.png',
	'radio club 80 trance': 'assets/stations/radioclub80_trance.png',
	'radioclub80.com/trance': 'assets/stations/radioclub80_trance.png',
	'101.ru trance': 'assets/stations/trance_101ru.png',
	'101.ru - trance': 'assets/stations/trance_101ru.png',
	'101.ru/radio/channel/92': 'assets/stations/trance_101ru.png',
	'1.fm - absolute trance': 'assets/stations/onefm_absolute_trance.png',
	'1.fm absolute trance': 'assets/stations/onefm_absolute_trance.png',
	'absolute trance (euro)': 'assets/stations/onefm_absolute_trance.png',
	'progressive trance mix': 'assets/stations/progressive_trance_mix.png',
	'laut.fm/progressive-trance-mix': 'assets/stations/progressive_trance_mix.png',
	'dancefmlive trance': 'assets/stations/dancefmlive_trance.png',
	'dancefmlive - trance': 'assets/stations/dancefmlive_trance.png',
	'generation dance radio': 'assets/stations/generation_dance.png',
	'generation dance': 'assets/stations/generation_dance.png',
	'generation.dance': 'assets/stations/generation_dance.png',
	'technolovers vocal trance': 'assets/stations/technolovers_vocal_trance.png',
	'technolovers - vocal trance': 'assets/stations/technolovers_vocal_trance.png',
	'cовременная зарубежная музыка': 'assets/stations/life_radio.png',
	'современная зарубежная музыка': 'assets/stations/life_radio.png',
	'life-radio.ru': 'assets/stations/life_radio.png',
	'1mix radio - trance': 'assets/stations/mix1_trance.png',
	'1mix radio trance': 'assets/stations/mix1_trance.png',
	'1mix trance': 'assets/stations/mix1_trance.png',
	psystream: 'assets/stations/psystream.png',
	'psystream.net': 'assets/stations/psystream.png',
	'psymusic.co.uk': 'assets/stations/psystream.png',
	'radioparty.pl trance party': 'assets/stations/radioparty_trance.png',
	'radioparty.pl - trance': 'assets/stations/radioparty_trance.png',
	'technolovers - uplifting trance': 'assets/stations/technolovers_uplifting_trance.png',
	'technolovers uplifting trance': 'assets/stations/technolovers_uplifting_trance.png',
	'1mix edm radio': 'assets/stations/mix1_edm.png',
	'1mix edm': 'assets/stations/mix1_edm.png',
	"hari rama's happy eternal mix": 'assets/stations/hari_rama_eternal.png',
	'hari rama': 'assets/stations/hari_rama_eternal.png',
	'hari_ramas_eternal_mix': 'assets/stations/hari_rama_eternal.png',
	'trancepulse fm': 'assets/stations/trancepulse_fm.png',
	trancepulse: 'assets/stations/trancepulse_fm.png',
	'trance.ie': 'assets/stations/trancepulse_fm.png',
	'trancetechnic radio': 'assets/stations/trancetechnic.png',
	trancetechnic: 'assets/stations/trancetechnic.png',
	'trancetechnique.uk': 'assets/stations/trancetechnic.png',
	goanight: 'assets/stations/goanight.png',
	'goanight.net': 'assets/stations/goanight.png',
	'rádio laskaro': 'assets/stations/radio_laskaro.png',
	'radio laskaro': 'assets/stations/radio_laskaro.png',
	'radiolaskaro.sk': 'assets/stations/radio_laskaro.png',
	laskaro: 'assets/stations/radio_laskaro.png',
	'technolovers handsup': 'assets/stations/technolovers_handsup.png',
	'technolovers - handsup': 'assets/stations/technolovers_handsup.png',
	'truckers rave': 'assets/stations/truckers_rave.png',
	'truckersrave.com': 'assets/stations/truckers_rave.png',
	'dance club radio': 'assets/stations/dance_club_radio.png',
	technotune: 'assets/stations/technotune.png',
	'laut.fm/technotune': 'assets/stations/technotune.png',
	'radiobest.eu': 'assets/stations/best_radio.png',
	'home 89.1': 'assets/stations/home_891.png',
	'home891.gr': 'assets/stations/home_891.png',
	'radio caprice - vocal trance': 'assets/stations/radcap_vocal_trance.png',
	'radio caprice vocal trance': 'assets/stations/radcap_vocal_trance.png',

	// Electronic / Dance / Trance / House / Techno / Deep House
	'dance wave': 'assets/stations/dancewave.png',
	dancewave: 'assets/stations/dancewave.png',
	'fun radio': 'assets/stations/fun_radio.svg',
	funradio: 'assets/stations/fun_radio.svg',
	'fun radio latino': 'assets/stations/fun_radio.svg',
	'eurodance 90': 'https://eurodance90.fr/img/logos/logo.png',
	eurodance90: 'https://eurodance90.fr/img/logos/logo.png',
	'intense radio':
		'https://www.intenseradio.net/wp-content/uploads/2023/09/intense-radio-vierkant-4d-2026.jpg',
	'radio ibiza':
		'https://radioibiza.it/wp-content/uploads/2021/07/cropped-favicon-ibiza-180x180.png',
	'ibiza x radio':
		'https://radioibiza.it/wp-content/uploads/2021/07/cropped-favicon-ibiza-180x180.png',
	'sunshine live': 'assets/stations/sunshinelive.png',
	technobase: 'https://www.trancebase.fm/media/icons/trb/apple-touch-icon.png',
	trancebase: 'https://www.trancebase.fm/media/icons/trb/apple-touch-icon.png',
	'record techno': 'https://top-radio.ru/assets/image/radio/180/record.png',
	'record hard techno':
		'https://top-radio.ru/assets/image/radio/180/record.png',
	'record deep': 'https://top-radio.ru/assets/image/radio/180/record.png',
	'dfm deep': 'https://top-radio.ru/assets/image/radio/180/dfm.png',
	rautemusik: 'https://rm.fm/favicon.ico',
	'techno bunker': 'assets/stations/techno_bunker.png',
	technobunkerfm: 'assets/stations/techno_bunker.png',
	'techno.fm': 'assets/stations/techno_fm.png',
	frisky: 'assets/stations/frisky_radio.png',
	psyradio:
		'https://lh6.ggpht.com/dU5W-XpgWgEgtIt3Ho990I9bre5IZTq7AK2ffSt_bXTDTNQ6eUkTG-WqERh6c_EHPb8=w300',
	psyndora: 'https://www.psyndora.com/images/favicon-144x144.png',
	'breaking bass':
		'https://breaking-bass.ru/wp-content/uploads/2024/05/bb-air-logo-1.png',
	'anon.fm': 'assets/stations/anon_fm.png',
	'anon.radio.fm': 'assets/stations/anon_fm.png',

	// Drum & Bass / Jungle / Bass
	'pirate station': 'assets/stations/rec_piratestation.png',
	'пиратская станция': 'assets/stations/rec_piratestation.png',
	'record pirate': 'assets/stations/rec_piratestation.png',
	'record liquid funk': 'assets/stations/rec_liquidfunk.png',
	'record liquid': 'assets/stations/rec_liquidfunk.png',
	'liquid funk': 'assets/stations/rec_liquidfunk.png',
	'record neurofunk': 'assets/stations/rec_neurofunk.png',
	neurofunk: 'assets/stations/rec_neurofunk.png',
	'record jungle': 'assets/stations/rec_jungle.png',
	"record d'n'b hits": 'assets/stations/rec_dnbhits.png',
	'record dnb': 'assets/stations/rec_dnbhits.png',
	drumhits: 'assets/stations/rec_dnbhits.png',
	bassdrive: 'assets/stations/bassdrive.png',
	'kool fm': 'assets/stations/koolfm.jpg',
	rinse: 'assets/stations/rinsefm.png',
	'rinse fm': 'assets/stations/rinsefm.png',
	'rinse uk': 'assets/stations/rinsefm.png',
	'swu fm': 'assets/stations/swufm.webp',
	'sub fm': 'assets/stations/subfm.png',
	subfm: 'assets/stations/subfm.png',
	'sub.fm': 'assets/stations/subfm.png',
	'uk bass': 'assets/stations/ukbass.png',
	'sky plus d': 'assets/stations/skyplus.svg',
	brokenbeats: 'assets/stations/brokenbeats.png',
	'sunshine live - drum': 'assets/stations/sunshinelive.png',
	'dnbradio': 'assets/stations/dnbradio.jpg',
	'george fm dnb': 'assets/stations/georgefm_dnb.png',
	'george fm': 'assets/stations/georgefm_dnb.png',
	'underground bass': 'assets/stations/undergroundbass.svg',
	'liquid dnb': 'assets/stations/liquiddnb.svg',
	'liquified': 'assets/stations/liquiddnb.svg',
	nujungle: 'assets/stations/nujungle.png',
	'flex fm': 'assets/stations/flexfm.png',
	'jungle planet': 'assets/stations/jungleplanet.png',
	'nr1 dnb': 'assets/stations/nr1dnb.png',

	// Phonk & Synthwave / Retrowave
	'record phonk': 'https://radiogoose.ru/res/logo/phonk.png',
	'гусь.фонк': 'https://radiogoose.ru/res/logo/phonk.png',
	radiogoose: 'https://radiogoose.ru/res/logo/phonk.png',
	badradio:
		'https://yt3.ggpht.com/ytc/AMLnZu8eXtkd-wn5s-Ww_RXId5AsUc0kqfM-1hikJJtzjw=s88-c-k-c0x00ffffff-no-rj',
	'phonk radio': 'https://zeno.fm/static/icons/apple-icon-152x152.png',
	'nightwave plaza': 'https://files.catbox.moe/ml9j8f.png',
	'plaza.one': 'https://files.catbox.moe/ml9j8f.png',
	nightride: 'https://f4.bcbits.com/img/0021204033_20.jpg',
	'retrowave.one':
		'https://retrowave.one/wp-content/uploads/2020/03/cropped-RW.png',
	'luxury lounge': 'https://lounge.luxury/img/apple-touch-icon.png',
	'stereo anime':
		'https://static2.mytuner.mobi/media/tvos_radios/820/stereo-anime.ed20ebb6.jpg',
	'japan city pop':
		'https://ik.imagekit.io/boxradio/radios/j1kz0ciWwloZg9rRC7X720aC7gBShWfExYDj2WBX.jpg',
	日本のシティポップ:
		'https://ik.imagekit.io/boxradio/radios/j1kz0ciWwloZg9rRC7X720aC7gBShWfExYDj2WBX.jpg',
	'night drive radio – synthwave & retrowave':
		'assets/stations/night_drive_radio.jpg',
	'night drive radio': 'assets/stations/night_drive_radio.jpg',
	'сибирская станция 2.0': 'assets/stations/sibirskaya_stanciya.jpg',
	'сибирская станция': 'assets/stations/sibirskaya_stanciya.jpg',
	'radio caprice - retrowave': 'assets/stations/radcap_retrowave.png',
	'radio caprice retrowave': 'assets/stations/radcap_retrowave.png',
	'yumi co. radio': 'assets/stations/yumi_co_radio.png',
	'magic city radio wata-db': 'assets/stations/magic_city_wata.png',
	'magic city radio': 'assets/stations/magic_city_wata.png',
	'laut.fm vaporwave': 'assets/stations/laut_vaporwave.jpg',
	'vaporwave.stream.laut.fm': 'assets/stations/laut_vaporwave.jpg',
	panorama80: 'assets/stations/panorama80.jpg',
	'xraydio 1 – your kaleidoscope of sounds':
		'assets/stations/xraydio_1.png',
	'xraydio 1': 'assets/stations/xraydio_1.png',
	'chaos fm': 'assets/stations/chaos_fm.png',
	'dizgraf radio': 'assets/stations/dizgraf_radio.png',
	papoz56: 'assets/stations/papoz56.png',
	'radio paweł': 'assets/stations/radio_pawel.png',
	'radio pawel': 'assets/stations/radio_pawel.png',
	'rekt network': 'assets/stations/rekt_network.png',
	synthradio: 'assets/stations/synthradio.png',
	petshopboys: 'assets/stations/petshopboys_laut.jpg',
	'pet shop boys': 'assets/stations/petshopboys_laut.jpg',
	'sound-check radiostation': 'assets/stations/sound_check_laut.jpg',
	'sound-check': 'assets/stations/sound_check_laut.jpg',
	xenfm: 'assets/stations/xenfm.jpg',
	'roger radio': 'assets/stations/roger_radio.png',

	// Ambient, Chillout & Lofi
	'groove salad': 'https://somafm.com/img3/groovesalad-400.jpg',
	'secret agent': 'https://somafm.com/img3/secretagent-400.jpg',
	'sf 10-33': 'https://somafm.com/img3/sf1033-400.jpg',
	'ambient sleeping pill': 'assets/stations/ambient_sleeping_pill.png',
	kexp: 'https://www.kexp.org/static/assets/img/logo-black.svg',
	'box lofi': 'assets/stations/box_lofi.png',
	'box lofi radio': 'assets/stations/box_lofi.png',
	'box : lofi radio': 'assets/stations/box_lofi.png',
	'box radio lofi': 'assets/stations/box_lofi.png',
	'lofi 24/7 beats': 'assets/stations/lofi_laut_fm.jpg',
	'[laut.fm] lofi': 'assets/stations/lofi_laut_fm.jpg',
	'laut.fm/lofi': 'assets/stations/lofi_laut_fm.jpg',
	'lofi 24/7': 'assets/stations/lofi_247.jpg',
	'lofi247.com': 'assets/stations/lofi_247.jpg',
	'france info (lofi)': 'assets/stations/franceinfo_lofi.png',
	'franceinfo-lofi': 'assets/stations/franceinfo_lofi.png',
	'moe lofi': 'assets/stations/moe_lofi.jpg',
	'24dubstep.pl || calmflow': 'assets/stations/calmflow_24dubstep.png',
	'24dubstep.pl': 'assets/stations/calmflow_24dubstep.png',
	calmflow: 'assets/stations/calmflow_24dubstep.png',
	'0nlineradio lo-fi': 'assets/stations/onlineradio_lofi.png',
	'0r - lo-fi': 'assets/stations/onlineradio_lofi.png',
	'epic lounge - workday lounge': 'assets/stations/epic_lounge_workday.png',
	'workday lounge': 'assets/stations/epic_lounge_workday.png',
	'legacy indie radio': 'assets/stations/legacy_indie_radio.png',
	'low key - infinite mixtapes | nts': 'assets/stations/nts_low_key.jpg',
	'low key - infinite mixtapes': 'assets/stations/nts_low_key.jpg',
	'il camillofono': 'assets/stations/il_camillofono.png',
	'radio caprice - chillwave': 'assets/stations/radcap_chillwave.jpg',
	'radcap.ru/chillwave': 'assets/stations/radcap_chillwave.jpg',
	'food and lounge': 'assets/stations/food_and_lounge.jpg',
	'nia radio lo-fi': 'assets/stations/nia_lofi.jpg',
	'hotmix lofi': 'assets/stations/hotmix_lofi.jpg',
	'hotmix lo-fi': 'assets/stations/hotmix_lofi.jpg',
	'radio caprice - lo-fi [2]': 'assets/stations/radcap_lofi.jpg',
	'radio caprice - lo-fi [1]': 'assets/stations/radcap_lofi.jpg',
	'radio caprice - lo-fi': 'assets/stations/radcap_lofi.jpg',
	'radcap.ru/lo-fi': 'assets/stations/radcap_lofi.jpg',
	'rádio xpsky': 'assets/stations/radio_xpsky.jpg',
	'radio xpsky': 'assets/stations/radio_xpsky.jpg',
	'reyfm -#lofi': 'assets/stations/reyfm_lofi.png',
	'reyfm - #lofi': 'assets/stations/reyfm_lofi.png',
	'reyfm lofi': 'assets/stations/reyfm_lofi.png',
	'zocker-fm': 'assets/stations/zocker_fm.jpg',
	'meder fm': 'assets/stations/meder_fm.jpg',
	'radioone - lo-fi nyelvtanuló': 'assets/stations/radioone_lofi.jpg',
	'radioone - lo-fi nyelvtanulo': 'assets/stations/radioone_lofi.jpg',
	'radioone - lo-fi': 'assets/stations/radioone_lofi.jpg',
	'ashraven radio': 'assets/stations/ashraven_radio.png',
	'chillhop радио': 'assets/stations/chillhop_radio.png',
	'chillhop radio': 'assets/stations/chillhop_radio.png',
	devradio: 'assets/stations/devradio.png',
	'nicecream.fm blue': 'assets/stations/nicecream_blue.png',
	'radio san pancho': 'assets/stations/radio_san_pancho.png',
	'syno radio': 'assets/stations/syno_radio.png',
	'radio syno': 'assets/stations/syno_radio.png',
	'infrared.fm': 'assets/stations/infrared_fm.png',
	'future sounds radio': 'assets/stations/future_sounds_radio.png',
	'futuresoundsradio.com': 'assets/stations/future_sounds_radio.png',
	'chunt fm': 'assets/stations/chunt_fm.png',
	'chunt.org': 'assets/stations/chunt_fm.png',
	bpmcast: 'assets/stations/bpmcast.png',
	'bpmcast.one': 'assets/stations/bpmcast.png',
	subjam: 'assets/stations/subjam.png',
	'subjam.co.uk': 'assets/stations/subjam.png',
	rudefm: 'assets/stations/rudefm.png',
	'rude fm': 'assets/stations/rudefm.png',
	'rudefm.com': 'assets/stations/rudefm.png',
	'kniteforce radio': 'assets/stations/kniteforce_radio.svg',
	'kniteforceradio.com': 'assets/stations/kniteforce_radio.svg',
	'kniteforce-radio.com': 'assets/stations/kniteforce_radio.svg',
	'dzhon radio': 'assets/stations/dzhon_radio.png',
	'джон радио': 'assets/stations/dzhon_radio.png',
	'dzradio.ru': 'assets/stations/dzhon_radio.png',
	'16bit.fm b.t.m.': 'assets/stations/16bit_btm.png',
	'16bit.fm': 'assets/stations/16bit_btm.png',
	'16bitfm.com': 'assets/stations/16bit_btm.png',
	'drumbases.pace': 'assets/stations/drumbase_space.png',
	'drumbase.space': 'assets/stations/drumbase_space.png',
	'australian digital radio network - jungle and breakbeat':
		'assets/stations/adrn_jungle.png',
	'australian digital radio network': 'assets/stations/adrn_jungle.png',
	'australiandigitalradio.com': 'assets/stations/adrn_jungle.png',
	'lifefm.tv': 'assets/stations/lifefm_tv.png',
	'future pressure radio': 'assets/stations/future_pressure.jpg',
	'future pressure': 'assets/stations/future_pressure.jpg',
	'fly foot selecta': 'assets/stations/fly_foot_selecta.png',
	'radio-fly-foot-selecta.com': 'assets/stations/fly_foot_selecta.png',
	'brokenbeats.net': 'assets/stations/brokenbeats.png',
	'radio kampus 97,1 fm': 'assets/stations/radio_kampus.png',
	'radio kampus': 'assets/stations/radio_kampus.png',
	'radiokampus.fm': 'assets/stations/radio_kampus.png',
	"radio caprice - drum 'n' bass [1]": 'assets/stations/radcap_dnb.png',
	"radio caprice - drum 'n' bass [2]": 'assets/stations/radcap_dnb.png',
	"radio caprice - drum 'n' bass": 'assets/stations/radcap_dnb.png',
	'radcap.ru/drumbass': 'assets/stations/radcap_dnb.png',
	'break pirates': 'assets/stations/break_pirates.jpg',
	'breakpirates.com': 'assets/stations/break_pirates.jpg',
	'renegade radio': 'assets/stations/renegade_radio.png',
	'1360khnc.com': 'assets/stations/renegade_radio.png',
	'674fm': 'assets/stations/674fm.png',
	'674 fm': 'assets/stations/674fm.png',
	'674.fm': 'assets/stations/674fm.png',
	'technolovers drum n bass': 'assets/stations/technolovers_dnb.png',
	'technolovers - drum n bass': 'assets/stations/technolovers_dnb.png',
	"technolovers - drum'n'bass": 'assets/stations/technolovers_dnb.png',
	'technolovers - drum`n`bass': 'assets/stations/technolovers_dnb.png',
	'oldskool uk': 'assets/stations/oldskool_uk.png',
	'oldskool.uk': 'assets/stations/oldskool_uk.png',
	'edmcolorado.com radio': 'assets/stations/edmcolorado.png',
	'edmcolorado.com': 'assets/stations/edmcolorado.png',
	edmcolorado: 'assets/stations/edmcolorado.png',
	'dutch delite drum and bass': 'assets/stations/dutch_delite.png',
	'dutch delite': 'assets/stations/dutch_delite.png',
	'mixcloud.com/dutchdelite': 'assets/stations/dutch_delite.png',
	'__bass__ by rautemusik (rm.fm)': 'assets/stations/rautemusik_bass.png',
	'__bass__ by rautemusik': 'assets/stations/rautemusik_bass.png',
	'bass by rautemusik': 'assets/stations/rautemusik_bass.png',
	'rautemusik bass': 'assets/stations/rautemusik_bass.png',
	'rm.fm/bass': 'assets/stations/rautemusik_bass.png',
	'edm & dnb radio': 'assets/stations/edmdnb_radio.png',
	'edmdnb.com': 'assets/stations/edmdnb_radio.png',
	'journeyscapes radio': 'assets/stations/journeyscapes.png',
	journeyscapes: 'assets/stations/journeyscapes.png',
	'journeyscapesradio.com': 'assets/stations/journeyscapes.png',
	'epic classical - classical dinner':
		'assets/stations/epic_classical_dinner.png',
	'antenne niedersachsen x-mas': 'assets/stations/antenne_nds_xmas.png',
	'1000 melodien': 'assets/stations/1000_melodien.png',
	'1000melodien.de': 'assets/stations/1000_melodien.png',
	'hopsain radio': 'assets/stations/hopsain_radio.png',
	'hopsain.live': 'assets/stations/hopsain_radio.png',
	'traxx fm - ambient': 'assets/stations/traxx_ambient.png',
	'traxx fm ambient': 'assets/stations/traxx_ambient.png',
	'rain & thunderstorms sounds': 'assets/stations/rain_thunderstorms.png',
	'culture failure': 'assets/stations/culture_failure.png',
	'culturefailure.com': 'assets/stations/culture_failure.png',
	ambiento: 'assets/stations/ambiento.png',
	'ambientoradio.com': 'assets/stations/ambiento.png',
	'sleepscapes |rain': 'assets/stations/sleepscapes_rain.png',
	'sleepscapes | rain': 'assets/stations/sleepscapes_rain.png',
	'willstare.com/sleep': 'assets/stations/sleepscapes_rain.png',
	'epic classical - classical chillout':
		'assets/stations/epic_classical_chillout.png',
	'hirschmilch radio': 'assets/stations/hirschmilch.png',
	'hirschmilch.de': 'assets/stations/hirschmilch.png',
	'epic classical - classical music for sleep':
		'assets/stations/epic_classical_sleep.png',
	'nature radio sleep': 'assets/stations/nature_radio_sleep.png',
	'natureradiosleep.weebly.com': 'assets/stations/nature_radio_sleep.png',
	'costa del mar - zen': 'assets/stations/costa_del_mar_zen.png',
	'costa del mar zen': 'assets/stations/costa_del_mar_zen.png',
	'__lounge__ by rautemusik (rm.fm)': 'assets/stations/rautemusik_lounge.png',
	'__lounge__ by rautemusik': 'assets/stations/rautemusik_lounge.png',
	'lounge by rautemusik': 'assets/stations/rautemusik_lounge.png',
	'rautemusik lounge': 'assets/stations/rautemusik_lounge.png',
	'rm.fm/lounge': 'assets/stations/rautemusik_lounge.png',
	'epic lounge - sleep & meditation': 'assets/stations/epic_lounge_sleep.png',
	'nature radio rain': 'assets/stations/nature_radio_rain.png',
	'nature-radio-rain': 'assets/stations/nature_radio_rain.png',
	'radio dimensione relax': 'assets/stations/dimensione_relax.jpg',
	'rdastation.it': 'assets/stations/dimensione_relax.jpg',
	'erotica lounge': 'assets/stations/erotica_lounge.png',
	'ambient.fm': 'assets/stations/ambient_fm.jpg',
	'sensual lounge radio': 'assets/stations/sensual_lounge.png',
	'sensual lounge': 'assets/stations/sensual_lounge.png',
	'sensual-lounge': 'assets/stations/sensual_lounge.png',
	'181.fm - chilled out': 'assets/stations/181fm_chilled.png',
	'181.fm chilled out': 'assets/stations/181fm_chilled.png',
	'181-chilled': 'assets/stations/181fm_chilled.png',
	'weihnachtsmusik.fm lounge weihnachten':
		'assets/stations/weihnachtsmusik_lounge.png',
	'weihnachtsmusik.fm': 'assets/stations/weihnachtsmusik_lounge.png',
	'радио кафе - radio cafe': 'assets/stations/radio_cafe_ru.png',
	'радио кафе': 'assets/stations/radio_cafe_ru.png',
	'radiocafe.volna.top': 'assets/stations/radio_cafe_ru.png',
	'costa del mar - smooth sax': 'assets/stations/costa_del_mar_sax.png',
	'costa del mar smooth sax': 'assets/stations/costa_del_mar_sax.png',
	chilltrax: 'assets/stations/chilltrax.png',
	'chilltrax.com': 'assets/stations/chilltrax.png',
	'mixfm cyprus': 'assets/stations/mixfm_cyprus.png',
	'mixfmradio.com': 'assets/stations/mixfm_cyprus.png',
	'disco cafe': 'assets/stations/disco_cafe.png',
	'discocafe.eu': 'assets/stations/disco_cafe.png',
	'absolute chillout - spain': 'assets/stations/absolute_chillout.png',
	'absolute chillout': 'assets/stations/absolute_chillout.png',
	'absolutechillout.com': 'assets/stations/absolute_chillout.png',
	'perfectmoods – 24/7 quality lounge': 'assets/stations/perfectmoods.png',
	'perfectmoods - 24/7 quality lounge': 'assets/stations/perfectmoods.png',
	perfectmoods: 'assets/stations/perfectmoods.png',
	'perfectmoods.nl': 'assets/stations/perfectmoods.png',
	'1.fm - costa del mar': 'assets/stations/1fm_costa_del_mar.png',
	'1.fm costa del mar': 'assets/stations/1fm_costa_del_mar.png',
	'nordic chillout radio': 'assets/stations/nordic_chillout.png',
	'nordichilloutradio.com': 'assets/stations/nordic_chillout.png',
	'chillout piano by epic piano': 'assets/stations/chillout_piano.png',
	'epic piano': 'assets/stations/chillout_piano.png',
	'epic-piano.com': 'assets/stations/chillout_piano.png',
	'1.fm - ibiza chill tropical': 'assets/stations/1fm_ibiza_chill.png',
	'1.fm ibiza chill': 'assets/stations/1fm_ibiza_chill.png',
	'chillwave radio': 'assets/stations/chillwave_radio.png',
	'radio.rklab.co.in': 'assets/stations/chillwave_radio.png',
	'antenne bayern - chillout': 'assets/stations/antenne_bayern_chillout.jpg',
	'antenne bayern chillout': 'assets/stations/antenne_bayern_chillout.jpg',

	// Classical & Jazz
	'classic vinyl': 'https://icecast.walmradio.com:8443/classic.jpg',
	'adroit jazz': 'https://icecast.walmradio.com:8443/jazz.jpg',
	'jazz radio': 'https://www.jazzradio.fr/apple-touch-icon-120x120.png',
	walm: 'https://icecast.walmradio.com:8443/walm.jpg',
	'classic fm':
		'https://www.classicfm.com/assets_v4r/classic/img/favicon-196x196.png',
	'your classical': 'https://www.yourclassical.org/apple-touch-icon.png',
	'rai radio 3':
		'https://www.raicom.rai.it/wp-content/uploads/2021/12/RADIO3-1024x1024.jpg',
	'radio swiss classic': 'assets/stations/radio_swiss_classic.png',
	'radioswissclassic.ch': 'assets/stations/radio_swiss_classic.png',
	'radio suisse classique': 'assets/stations/radio_suisse_classique.png',
	'france musique | classique easy':
		'assets/stations/france_musique_easy.jpg',
	'france musique classique easy': 'assets/stations/france_musique_easy.jpg',
	'france musique': 'assets/stations/france_musique.png',
	'radio classique': 'assets/stations/radio_classique.png',
	'tes3enat fm': 'assets/stations/tes3enat_fm.svg',
	'قديم fm': 'assets/stations/qadeem_fm.svg',
	'50首经典古典音乐': 'assets/stations/classical_50_cn.jpg',
	'109.0 fm christmas kids': 'assets/stations/christmas_kids_109.svg',
	'ambient space': 'assets/stations/ambient_space.jpg',
	'hit radio maroc': 'assets/stations/hit_radio_maroc.png',
	'ma:-hit radio maroc': 'assets/stations/hit_radio_maroc.png',
	'beautiful instrumentals': 'assets/stations/beautiful_instrumentals.jpg',
	'radiosimorgh authentic iranian music': 'assets/stations/radio_simorgh.jpg',
	'radio simorgh': 'assets/stations/radio_simorgh.jpg',
	caltexmusic: 'assets/stations/caltexmusic.svg',
	'klassik radio - pure mozart': 'assets/stations/klassik_pure_mozart.png',
	'erzincan cem radyo': 'assets/stations/erzincan_cem_radyo.jpg',
	'rmf classic': 'assets/stations/rmf_classic.png',
	'rmfclassic.pl': 'assets/stations/rmf_classic.png',
	'klassik radio - klassische weihnachten':
		'assets/stations/klassik_weihnachten.png',
	'radio motel': 'assets/stations/radio_motel.png',
	'上海经典音乐广播 fm94.7': 'assets/stations/shanghai_classic_947.jpg',
	'sdba classics 94.7 shanghai': 'assets/stations/shanghai_classic_947.jpg',
	'shahimsha online radio': 'assets/stations/shahimsha_radio.png',
	'shahimsha.com': 'assets/stations/shahimsha_radio.png',
	'radyo ekin': 'assets/stations/radyo_ekin.png',
	'radyoekin.net': 'assets/stations/radyo_ekin.png',
	'rai radio classica filodiffusione':
		'assets/stations/rai_radio_classica.png',
	'rai radio classica': 'assets/stations/rai_radio_classica.png',
	'bartók rádió': 'assets/stations/bartok_radio.png',
	'bartok radio': 'assets/stations/bartok_radio.png',
	hayatmix: 'assets/stations/hayatmix.png',
	'hayatmix.com': 'assets/stations/hayatmix.png',
	'melody radio telugu': 'assets/stations/melody_radio_telugu.svg',
	'radio cooperativa': 'assets/stations/radio_cooperativa.jpg',
	"1.fm otto's baroque music": 'assets/stations/1fm_baroque.png',
	"otto's baroque music": 'assets/stations/1fm_baroque.png',
	'polskie radio - chopin': 'assets/stations/polskie_radio_chopin.png',
	'polskie radio chopin': 'assets/stations/polskie_radio_chopin.png',
	'avrasya türk radyo': 'assets/stations/avrasya_turk_radyo.jpg',
	'avrasya turk radyo': 'assets/stations/avrasya_turk_radyo.jpg',
	'classicnl opera': 'assets/stations/classicnl_opera.png',
	'čro vltava': 'assets/stations/cro_vltava.png',
	'cro vltava': 'assets/stations/cro_vltava.png',
	'dirtybass.fm': 'assets/stations/dirtybass_fm.jpg',
	'salsa - dominicana': 'assets/stations/salsa_dominicana.svg',
	'salsa dominicana': 'assets/stations/salsa_dominicana.svg',
	'sandesh radio': 'assets/stations/sandesh_radio.jpg',
	'1st greek classical flac radio':
		'assets/stations/1st_greek_classical.png',
	'klassikradio - barock': 'assets/stations/klassik_barock.png',
	'klassik radio - barock': 'assets/stations/klassik_barock.png',
	'classic odyssey': 'assets/stations/classic_odyssey.svg',
	'yle radio 1 hifi': 'assets/stations/yle_radio_1.jpg',
	'yle radio 1': 'assets/stations/yle_radio_1.jpg',
	'classical california kdfc': 'assets/stations/kdfc_classical.png',
	'kdfc.com': 'assets/stations/kdfc_classical.png',
	'radio courtoisie': 'assets/stations/radio_courtoisie.jpg',
	'radiocourtoisie.fr': 'assets/stations/radio_courtoisie.jpg',
	'soundtrack radio station': 'assets/stations/soundtrack_radio_station.png',
	'soundtrackradiostation.com': 'assets/stations/soundtrack_radio_station.png',
	'high fi dream radio': 'assets/stations/high_fi_dream.png',
	'highfidream.com': 'assets/stations/high_fi_dream.png',
	'ambient on party vibe radio': 'assets/stations/ambient_party_vibe.png',
	'brown noise': 'assets/stations/brown_noise.svg',
	'mibl radio — instrumental': 'assets/stations/mibl_radio_instrumental.png',
	'mibl radio - instrumental': 'assets/stations/mibl_radio_instrumental.png',
	'mibl radio': 'assets/stations/mibl_radio_instrumental.png',
	'miblradio.com.au': 'assets/stations/mibl_radio_instrumental.png',
	'delicious.beach - formentera lounge radio':
		'assets/stations/delicious_beach.svg',
	'delicious.beach': 'assets/stations/delicious_beach.svg',
	'chillout tree pines': 'assets/stations/chillout_tree_pines.jpg',
	'chillouttreepines.com': 'assets/stations/chillout_tree_pines.jpg',
	'nostalgie new york': 'assets/stations/nostalgie_new_york.png',
	'yojosuknam radio': 'assets/stations/yojosuknam_radio.png',
	'yojosuknam.com': 'assets/stations/yojosuknam_radio.png',
	'worldwide fm': 'assets/stations/worldwide_fm.jpg',
	'worldwidefm.net': 'assets/stations/worldwide_fm.jpg',
	'salsa latina': 'assets/stations/salsa_latina.jpg',
	'alpha boys school radio': 'assets/stations/alpha_boys_school_radio.png',
	'joy fm istanbul': 'assets/stations/joy_fm_istanbul.jpg',
	'joyfm.com.tr': 'assets/stations/joy_fm_istanbul.jpg',
	'ambiance fm': 'assets/stations/ambiance_fm.png',
	'ambiancefm.net': 'assets/stations/ambiance_fm.png',
	'aural radio kerala': 'assets/stations/aural_radio_kerala.png',
	'auralradiokerala.in': 'assets/stations/aural_radio_kerala.png',
	controradio: 'assets/stations/controradio.png',
	'controradio.it': 'assets/stations/controradio.png',
	all4masti: 'assets/stations/all4masti.png',
	'all4masti.com': 'assets/stations/all4masti.png',
	'asmaaxx/ʙʏ _mx2': 'assets/stations/asmaaxx_mx2.svg',
	asmaaxx: 'assets/stations/asmaaxx_mx2.svg',
	'wwoz 90.7 new orleans': 'assets/stations/wwoz_907.jpg',
	'wwoz 90.7': 'assets/stations/wwoz_907.jpg',
	'wwoz.org': 'assets/stations/wwoz_907.jpg',
	'wdcb 90.9': 'assets/stations/wdcb_909.jpg',
	'wdcb.org': 'assets/stations/wdcb_909.jpg',

	// Rock, Metal, Rap, Country & World
	'rock antenne':
		'https://www.rockantenne.de/logos/station-rock-antenne/apple-touch-icon.png',
	antyradio:
		'https://gfx.antyradio.pl/design/antyradio/src/images/favicon/favicon_180x180.png',
	'1live':
		'https://www1.wdr.de/radio/1live/resources/img/favicon/apple-touch-icon.png',
	skyrock: 'https://api.play.cz/static/radio_logo/t200/skyrock.png',
	'smooth country':
		'https://www.smoothradio.com/assets_v4r/smooth/img/favicon-196x196.png',
	'70s 80s 90s rdmix network': 'assets/stations/rdmix_network.png',
	'rdmix network': 'assets/stations/rdmix_network.png',
	'rdmix classic rock': 'assets/stations/rdmix_classic_rock.jpg',
	'rdmix classic': 'assets/stations/rdmix_classic_rock.jpg',
	'radio nova': 'assets/stations/radio_nova.jpg',
	radionova: 'assets/stations/radio_nova.jpg',
	'rádio nova': 'assets/stations/radio_nova.jpg',
	'nova.fr': 'assets/stations/radio_nova.jpg',
	'amr diab radio': 'assets/stations/amr_diab_radio.jpg',
	'amr diab': 'assets/stations/amr_diab_radio.jpg',
	fm4: 'https://tubestatic.orf.at/mojo/1_3/storyserver//tube/fm4/images/touch-icon-iphone-retina.png',
	'bbc radio 6':
		'https://sounds.files.bbci.co.uk/3.7.0/networks/bbc_6music/colour_default.svg',
	'6 music':
		'https://sounds.files.bbci.co.uk/3.7.0/networks/bbc_6music/colour_default.svg',
	'radio caroline': 'assets/stations/radio_caroline.png',
	radiocaroline: 'assets/stations/radio_caroline.png',
	'radio navahang': 'assets/stations/radio_navahang.png',
	navahang: 'assets/stations/radio_navahang.png',
	'rock en español': 'assets/stations/rock_en_espanol.png',
	'rock en espanol': 'assets/stations/rock_en_espanol.png',

	// R&B, Soul, Funk & Motown
	'181.fm - the beat': 'assets/stations/181fm_the_beat.png',
	'181.fm the beat': 'assets/stations/181fm_the_beat.png',
	'977 jamz': 'assets/stations/977_jamz_cover.jpg',
	'.977 jamz': 'assets/stations/977_jamz_cover.jpg',

	// Blues, Rock, Jazz & New Age (Batch 8)
	'1st greek new age flac radio': 'assets/stations/1st_greek_new_age.png',
	'newageradio.gr': 'assets/stations/1st_greek_new_age.png',
	'smooth 105.5': 'assets/stations/smooth_105_5.png',
	'smoothfm.mcot.net': 'assets/stations/smooth_105_5.png',
	'alternatif radio jakarta': 'assets/stations/alternatif_jakarta.png',
	'70 80 90 vibrazioni rock radio': 'assets/stations/vibrazioni_rock.png',
	'vibrazioni rock radio': 'assets/stations/vibrazioni_rock.png',
	'exclusively led zeppelin': 'assets/stations/exclusively_led_zeppelin.jpg',
	'radyo a (radyo anadolu': 'assets/stations/radyo_a.png',
	'radyo anadolu': 'assets/stations/radyo_a.png',
	'exclusively elvis presley': 'assets/stations/exclusively_elvis_presley.jpg',
	'exclusively fleetwood mac': 'assets/stations/exclusively_fleetwood_mac.jpg',
	'радио эрмитаж': 'assets/stations/radio_ermitazh.png',
	'radio ermitazh': 'assets/stations/radio_ermitazh.png',
	'wxpn 88.5': 'assets/stations/wxpn_885.png',
	'wxpn.org': 'assets/stations/wxpn_885.png',
	'k-sun66 - the bridge': 'assets/stations/ksun66_the_bridge.png',
	'k-sun66 the bridge': 'assets/stations/ksun66_the_bridge.png',
	ksun66: 'assets/stations/ksun66_the_bridge.png',
	'rock radioo': 'assets/stations/rock_radioo.png',
	'laut.fm sound': 'assets/stations/laut_fm_sound.png',
	'laut.fm/sound': 'assets/stations/laut_fm_sound.png',
	'ocean beach radio': 'assets/stations/ocean_beach_radio.png',
	'oceanbeachradio.com': 'assets/stations/ocean_beach_radio.png',
	'radio home of rock': 'assets/stations/radio_home_of_rock.png',
	'virgin radio rockstar: rolling stones':
		'assets/stations/virgin_rolling_stones.png',
	'virgin radio music star rolling stones':
		'assets/stations/virgin_rolling_stones.png',
	'dark hollow radio': 'assets/stations/dark_hollow_radio.png',
	'exclusively gary moore': 'assets/stations/exclusively_gary_moore.jpg',
	'exclusively zz top': 'assets/stations/exclusively_zz_top.jpg',
	'focus fm regional': 'assets/stations/focus_fm_regional.png',
	'focusfm.ro': 'assets/stations/focus_fm_regional.png',
	'radio furgoncino': 'assets/stations/radio_furgoncino.png',
	'texas rebel radio': 'assets/stations/texas_rebel_radio.png',
	'texasrebelradio.com': 'assets/stations/texas_rebel_radio.png',
	'thebigbeat.fm': 'assets/stations/thebigbeat_fm.png',
	thebigbeat: 'assets/stations/thebigbeat_fm.png',

	// 80s, 90s, Retro, Rock, Hip-Hop & Artist Channels (Batch 9)
	'm80 radio - ballads': 'assets/stations/m80_ballads.png',
	'm80 radio ballads': 'assets/stations/m80_ballads.png',
	'm80 rádio – ballads': 'assets/stations/m80_ballads.png',
	'.977 the mix': 'assets/stations/977_the_mix.svg',
	'977 the mix': 'assets/stations/977_the_mix.svg',
	'chili radio thailand': 'assets/stations/chili_radio_thailand.png',
	'100hitz the mix': 'assets/stations/100hitz_the_mix.png',
	'radio 70 80 90 marche': 'assets/stations/radio_70_80_90_marche.png',
	'italia italia 80': 'assets/stations/italia_80.png',
	"virgin radio rock '80": 'assets/stations/virgin_rock_80.png',
	'virgin radio rock 80': 'assets/stations/virgin_rock_80.png',
	'[gta iv] vice city fm': 'assets/stations/vice_city_fm.png',
	'vice city fm': 'assets/stations/vice_city_fm.png',
	'gtaradio.net': 'assets/stations/vice_city_fm.png',
	'radyo 45lik yeni': 'assets/stations/radyo_45lik.jpg',
	'radyo 45lik': 'assets/stations/radyo_45lik.jpg',
	'radyo45lik.com': 'assets/stations/radyo_45lik.jpg',
	'__schlager oldies__ by rautemusik':
		'assets/stations/rautemusik_schlager_oldies.jpg',
	'schlager oldies by rautemusik':
		'assets/stations/rautemusik_schlager_oldies.jpg',
	'sláger fm': 'assets/stations/slager_fm.png',
	'slager fm': 'assets/stations/slager_fm.png',
	'_funky corner radio': 'assets/stations/funky_corner_radio.png',
	'funky corner radio': 'assets/stations/funky_corner_radio.png',
	'rádio disco funk br': 'assets/stations/radio_disco_funk_br.png',
	'radio disco funk br': 'assets/stations/radio_disco_funk_br.png',
	'm80 radio - 60s': 'assets/stations/m80_60s.png',
	'm80 radio 60s': 'assets/stations/m80_60s.png',
	'm80 rádio – 60s': 'assets/stations/m80_60s.png',
	"181.fm - 80's hairband": 'assets/stations/181fm_hairband.png',
	'181.fm - 80s hairband': 'assets/stations/181fm_hairband.png',
	'remember the music fm 96.6': 'assets/stations/remember_the_music_966.png',
	'легенды fm': 'assets/stations/legendy_fm.svg',
	'legendy.by': 'assets/stations/legendy_fm.svg',
	'__goldies__ by rautemusik': 'assets/stations/rautemusik_goldies.jpg',
	'goldies by rautemusik': 'assets/stations/rautemusik_goldies.jpg',
	'supermassive radio': 'assets/stations/supermassive_radio.png',
	'supermassiveverse.com': 'assets/stations/supermassive_radio.png',
	'legendaarne raadio': 'assets/stations/legendaarne_raadio.png',
	'europa 2 - zvuk ulice': 'assets/stations/europa_2_sk.png',
	'юрий шатунов радио': 'assets/stations/yuri_shatunov.jpg',
	'101.ru scorpions': 'assets/stations/101_scorpions.png',
	'101.ru/radio/channel/113': 'assets/stations/101_scorpions.png',
	'101.ru mylene farmer': 'assets/stations/101_mylene_farmer.png',
	'101.ru/radio/channel/166': 'assets/stations/101_mylene_farmer.png',
	'101.ru madonna': 'assets/stations/101_madonna.png',
	'101.ru/radio/channel/128': 'assets/stations/101_madonna.png',
	'105 miami': 'assets/stations/radio_105_miami.png',
	'imsostablee radio': 'assets/stations/imsostablee_radio.png',
	'imsostableeradio.com': 'assets/stations/imsostablee_radio.png',
	'король и шут радио': 'assets/stations/korol_i_shut.jpg',
	'103.7 da beat': 'assets/stations/1037_da_beat.png',
	'101.ru sandra': 'assets/stations/101_sandra.png',
	'101.ru/radio/channel/179': 'assets/stations/101_sandra.png',
	'0nlineradio remix': 'assets/stations/0nlineradio_remix.png',
	'rage music philippines': 'assets/stations/rage_music_ph.png',
	'fréquence 3 urban': 'assets/stations/frequence_3_urban.png',
	'frequence 3 urban': 'assets/stations/frequence_3_urban.png',
	'radio wow': 'assets/stations/radio_wow.png',
	'housetime.fm': 'assets/stations/housetime_fm.png',
	'génération jul': 'assets/stations/generation_jul.png',
	'generation jul': 'assets/stations/generation_jul.png',
	'west coast – g-funk & hip-hop': 'assets/stations/west_coast_gfunk.svg',
	'west coast - g-funk & hip-hop': 'assets/stations/west_coast_gfunk.svg',
	'bgp.rodeo/public/west_coast': 'assets/stations/west_coast_gfunk.svg',

	// R&B, Soul, Urban, Rock, Metal & Indie (Batch 10)
	'ado fm': 'assets/stations/ado_fm.png',
	'rijan archer 365': 'assets/stations/rijan_archer_365.svg',
	'rich nigga radio': 'assets/stations/rich_nigga_radio.jpg',
	'oxygen black music': 'assets/stations/oxygen_black_music.png',
	'cool 980 am': 'assets/stations/cool_980_am.png',
	'charthits.fm': 'assets/stations/charthits_fm.png',
	'104.6 rtl best of black': 'assets/stations/rtl_1046_best_of_black.png',
	'__jam__ by rautemusik': 'assets/stations/rautemusik_jam.jpg',
	'jam by rautemusik': 'assets/stations/rautemusik_jam.jpg',
	'radio 31 2000s': 'assets/stations/radio_31_2000s.svg',
	'1.fm - adult urban hits choice': 'assets/stations/1fm_adult_urban.png',
	'adult urban hits choice radio': 'assets/stations/1fm_adult_urban.png',
	'wrno-hd2 throwback 96.3': 'assets/stations/wrno_throwback_963.png',
	'throwback 96.3 fm': 'assets/stations/wrno_throwback_963.png',
	'rádio charme': 'assets/stations/radio_charme.png',
	'radio charme': 'assets/stations/radio_charme.png',
	'gangstaville radio': 'assets/stations/gangstaville_radio.png',
	'0nlineradio 2000er': 'assets/stations/0nlineradio_2000er.jpg',
	'радио зиг заг - най-яките парчета': 'assets/stations/radio_zig_zag.svg',
	'радио зиг заг': 'assets/stations/radio_zig_zag.svg',
	'luxfunk radio': 'assets/stations/luxfunk_radio.png',
	'uganda djs': 'assets/stations/uganda_djs.svg',
	'szent korona rádió': 'assets/stations/szent_korona_radio.png',
	'szent korona radio': 'assets/stations/szent_korona_radio.png',
	'radio astral 102.9 fm': 'assets/stations/radio_astral_1029.png',
	'pinguin aardschok': 'assets/stations/pinguin_aardschok.jpg',
	'guerrilla radio': 'assets/stations/guerrilla_radio.jpg',
	'core-mix': 'assets/stations/core_mix.png',
	'laut.fm/core-mix': 'assets/stations/core_mix.png',
	'rocker rádió': 'assets/stations/rocker_radio.png',
	'rocker radio': 'assets/stations/rocker_radio.png',
	'pure rock knac.com': 'assets/stations/knac_pure_rock.svg',
	'knac.com': 'assets/stations/knac_pure_rock.svg',
	'espiritu rock': 'assets/stations/espiritu_rock.svg',
	'espíritu rock': 'assets/stations/espiritu_rock.svg',
	'__wackenradio__ by rautemusik': 'assets/stations/rautemusik_wacken.jpg',
	'wackenradio by rautemusik': 'assets/stations/rautemusik_wacken.jpg',
	'ultra dark radio': 'assets/stations/ultra_dark_radio.png',
	'new release underground': 'assets/stations/new_release_underground.png',
	'__rock__ by rautemusik': 'assets/stations/rautemusik_rock.jpg',
	'rock by rautemusik': 'assets/stations/rautemusik_rock.jpg',
	'core radio!': 'assets/stations/core_radio.jpg',
	'1.fm - high voltage radio': 'assets/stations/1fm_high_voltage.png',
	'bdpst rock rádió': 'assets/stations/bdpst_rock.png',
	'bdpst rock radio': 'assets/stations/bdpst_rock.png',
	'radiónica (hjym 99.1': 'assets/stations/radionica.svg',
	'radionica (hjym 99.1': 'assets/stations/radionica.svg',
	'radionica.rocks': 'assets/stations/radionica.svg',
	"purerock.us - america's pure rock": 'assets/stations/purerock_us.jpg',
	'purerock.us': 'assets/stations/purerock_us.jpg',
	'stoneradio.gr': 'assets/stations/stone_radio.png',
	'crucial velocity radio': 'assets/stations/crucial_velocity.jpg',
	'rajshahi fm': 'assets/stations/rajshahi_fm.png',
	'exclusively iron maiden': 'assets/stations/exclusively_iron_maiden.jpg',
	'virgin radio alternative': 'assets/stations/virgin_rock_alternative.png',
	'sound up station nfrs': 'assets/stations/sound_up_nfrs.png',
	'best of rock.fm alternative rock': 'assets/stations/best_of_rock_alt.png',
	fluxfm: 'assets/stations/fluxfm.png',
	couleur3: 'assets/stations/couleur3.png',
	'couleur 3': 'assets/stations/couleur3.png',
	egofm: 'assets/stations/egofm.png',
	'8radio': 'assets/stations/8radio.png',
	'the independent fm': 'assets/stations/the_independent_fm.jpg',
	'oxygen indie': 'assets/stations/oxygen_indie.png',
	'radio student 100.5': 'assets/stations/radio_student_1005.svg',
	'1.fm - gorilla fm radio': 'assets/stations/1fm_gorilla_fm.png',
	'100hitz - indie rock': 'assets/stations/100hitz_indie_rock.png',
	'elixir.fm - the uncompromised signal': 'assets/stations/elixir_fm.png',
	'elixir.fm': 'assets/stations/elixir_fm.png',
	'radyo eksen 96.2': 'assets/stations/radyo_eksen_962.png',
	'm80 rádio – indie': 'assets/stations/m80_indie.png',
	'm80 radio - indie': 'assets/stations/m80_indie.png',
	'm80 radio indie': 'assets/stations/m80_indie.png',
	'pinguin indie': 'assets/stations/pinguin_indie.jpg',

	// Ambient, Meditation, Nature, Spa, Chillout & Blues/Jazz (Batch 11)
	'seven rays - 7rays': 'assets/stations/seven_rays.png',
	'7promeniv.com.ua': 'assets/stations/seven_rays.png',
	'radio relax - nature': 'assets/stations/radio_relax_nature.png',
	'mindful meditation': 'assets/stations/mindful_meditation.png',
	'hodlharmony.com': 'assets/stations/mindful_meditation.png',
	'epic classical - classical piano':
		'assets/stations/epic_classical_piano.jpg',
	'radionature.weebly.com': 'assets/stations/radio_nature.png',
	'progressive rock azusa': 'assets/stations/progressive_rock_azusa.png',
	'progressiverockazusa.com': 'assets/stations/progressive_rock_azusa.png',
	'listen.camp': 'assets/stations/camp_radio.jpg',
	'mdk space radio': 'assets/stations/mdk_space_radio.jpg',
	'#1 splash spa': 'assets/stations/splash_spa.png',
	'slow focus - infinite mixtapes': 'assets/stations/nts_slow_focus.jpg',
	'nts.live/infinite-mixtapes/slow-focus':
		'assets/stations/nts_slow_focus.jpg',
	'nightwave plaza': 'assets/stations/nightwave_plaza.jpg',
	'plaza.one': 'assets/stations/nightwave_plaza.jpg',
	雨声: 'assets/stations/yusheng_rain.jpg',
	'radiovisionair.net': 'assets/stations/visionair_radio.png',
	'costa del mar - chill out': 'assets/stations/costa_del_mar_chillout.png',
	'costa del mar - chillout': 'assets/stations/costa_del_mar_chillout.png',
	'bissakou web radio': 'assets/stations/bissakou_web_radio.jpg',
	'bar legend radio': 'assets/stations/bar_legend_radio.png',
	'cbc music pacific': 'assets/stations/cbc_music_pacific.png',
	// Batch 12 stations
	'radio caprice - russian club dance music': 'assets/stations/radcap_russian_club_dance.png',
	'radio caprice russian club dance': 'assets/stations/radcap_russian_club_dance.png',
	'хайп fm - hype fm': 'assets/stations/hype_fm.png',
	'hypefm.ru': 'assets/stations/hype_fm.png',
	'старое радио музыка': 'assets/stations/staroe_radio.jpg',
	'old radio music 64': 'assets/stations/staroe_radio.jpg',
	'staroeradio.ru': 'assets/stations/staroe_radio.jpg',
	'radio caprice russian folk': 'assets/stations/radcap_russian_folk.png',
	'radio caprice - russian folk': 'assets/stations/radcap_russian_folk.png',
	'радио рбж': 'assets/stations/radio_rbj.png',
	'radio azamat': 'assets/stations/radio_azamat.jpg',
	'uk tuga fm': 'assets/stations/uk_tuga_fm.jpg',
	'uktuga.co.uk': 'assets/stations/uk_tuga_fm.jpg',
	'rtbf classic 21 - route 66': 'assets/stations/rtbf_route66.jpg',
	'classic 21 - route 66': 'assets/stations/rtbf_route66.jpg',
	'rádio samson': 'assets/stations/radio_samson.png',
	'radio samson': 'assets/stations/radio_samson.png',
	'myhitmusic!-nashville 104': 'assets/stations/myhitmusic_nashville104.jpg',
	'nashville 104 country radio': 'assets/stations/myhitmusic_nashville104.jpg',
	dansbandskanalen: 'assets/stations/dansbandskanalen.png',
	'conquista fm 97,7': 'assets/stations/conquista_fm.svg',
	'conquista fm': 'assets/stations/conquista_fm.svg',
	'antena uno 90.5': 'assets/stations/antena_uno.svg',
	'antenauno.com': 'assets/stations/antena_uno.svg',
	'91.7 the mix': 'assets/stations/the_mix_917.png',
	'pollachi fm': 'assets/stations/pollachi_fm.jpg',
	'nashville fm': 'assets/stations/nashville_fm.svg',
	'gta sa: k-rose': 'assets/stations/gta_k_rose.png',
	'gta sa:  k-rose': 'assets/stations/gta_k_rose.png',
	'booty bay pirate radio': 'assets/stations/booty_bay_pirate.png',
	'ktfb 89.3': 'assets/stations/ktfb_893.png',
	'texas farm bureau radio': 'assets/stations/ktfb_893.png',
	'exclusively the eagles': 'assets/stations/exclusively_the_eagles.jpg',
	'hospital radio norwich': 'assets/stations/hospital_radio_norwich.jpg',
	'tori live radio': 'assets/stations/tori_live.png',
	'tori-live-8000': 'assets/stations/tori_live.png',
	'the bluegrass jamboree': 'assets/stations/bluegrass_jamboree.png',
	'bluegrassjamboree.com': 'assets/stations/bluegrass_jamboree.png',
	'mrc:-radio adwaa music 3': 'assets/stations/mrc_adwaa_music3.png',
	'radio adwaa music 3': 'assets/stations/mrc_adwaa_music3.png',
	'mrc:-sawt al amal': 'assets/stations/mrc_sawt_al_amal.png',
	'ma:-radio sawt alamal': 'assets/stations/mrc_sawt_al_amal.png',
	'radio sawt alamal': 'assets/stations/mrc_sawt_al_amal.png',
	'mrc:-radio adwaa atfal 4': 'assets/stations/mrc_adwaa_atfal4.png',
	'radio adwaa atfal 4': 'assets/stations/mrc_adwaa_atfal4.png',
	piratenpower: 'assets/stations/piratenpower.jpg',
	'radio free texas': 'assets/stations/radio_free_texas.png',
	'exclusively johnny cash': 'assets/stations/exclusively_johnny_cash.jpg',
	'mrc:-radio plus': 'assets/stations/mrc_radio_plus.png',
	'mrc:-radio adwaa fm 2': 'assets/stations/mrc_adwaa_fm2.png',
	'radio adwaa fm 2': 'assets/stations/mrc_adwaa_fm2.png',
	'truckers radio usa': 'assets/stations/truckers_radio_usa.png',
	'181.fm - highway 181': 'assets/stations/181fm_highway_181.png',
	// Batch 13 stations
	'радио пассаж': 'assets/stations/radio_passazh.png',
	'radiopassazh.ru': 'assets/stations/radio_passazh.png',
	'радио талап': 'assets/stations/radio_talap.png',
	'дигравиль фм': 'assets/stations/digraville_fm.png',
	digraville: 'assets/stations/digraville_fm.png',
	'jecarchive.ru': 'assets/stations/digraville_fm.png',
	'omsk fm': 'assets/stations/omsk_fm.png',
	'омск фм': 'assets/stations/omsk_fm.png',
	'omskfm.ru': 'assets/stations/omsk_fm.png',
	'нафталин fm': 'assets/stations/naftalin_fm.png',
	'naftalin fm': 'assets/stations/naftalin_fm.png',
	'зимнее любимое': 'assets/stations/zimnee_lyubimoe.png',
	'авторадио 107.7': 'assets/stations/avtoradio_ru.png',
	авторадио: 'assets/stations/avtoradio_ru.png',
	'djfm dance': 'assets/stations/djfm_dance.png',
	'djfm.ua': 'assets/stations/djfm_dance.png',
	'radio studio più': 'assets/stations/radio_studio_piu.png',
	'radio studio piu': 'assets/stations/radio_studio_piu.png',
	'studiopiu.net': 'assets/stations/radio_studio_piu.png',
	"radio roks hard'n'heavy": 'assets/stations/radio_roks_hh.png',
	'radio roks hardnheavy': 'assets/stations/radio_roks_hh.png',
	bytefm: 'assets/stations/bytefm.png',
	'byte.fm': 'assets/stations/bytefm.png',
	'hatay tempo fm': 'assets/stations/hatay_tempo_fm.png',
	'hatayradyosu.com': 'assets/stations/hatay_tempo_fm.png',
	'radio clubbeat': 'assets/stations/radio_clubbeat.png',
	'clubbeat.eu': 'assets/stations/radio_clubbeat.png',
	remember4u: 'assets/stations/remember4u.png',
	'remember4u.es': 'assets/stations/remember4u.png',
	'mabu beatz radio - minimal': 'assets/stations/mabu_beatz_minimal.png',
	'mabu-beatz-radio.com': 'assets/stations/mabu_beatz_minimal.png',
	'radio caprice - minimal tech house': 'assets/stations/radcap_minimal_tech_house.png',
	'radio caprice minimal tech house': 'assets/stations/radcap_minimal_tech_house.png',
	tekno1: 'assets/stations/tekno1.png',
	'tekno1.fr': 'assets/stations/tekno1.png',
	'flaix fm': 'assets/stations/flaix_fm.png',
	'flaixfm.cat': 'assets/stations/flaix_fm.png',
	'mc2 cafè del mar': 'assets/stations/mc2_cafe_del_mar.jpg',
	'mc2 cafe del mar': 'assets/stations/mc2_cafe_del_mar.jpg',
	'tomorrowland - daybreak sessions': 'assets/stations/tomorrowland_daybreak.png',
	'tomorrowland daybreak': 'assets/stations/tomorrowland_daybreak.png',
	'nostalgie dance 90': 'assets/stations/nostalgie_dance_90.jpg',
	'+buena fm': 'assets/stations/mas_buena_fm.png',
	'masbuenafm.com': 'assets/stations/mas_buena_fm.png',
	'538 dance department': 'assets/stations/dance_department_538.png',
	'raxies fm': 'assets/stations/raxies_fm.png',
	'raxiesfm.neocities.org': 'assets/stations/raxies_fm.png',
	'the wave - relaxing radio': 'assets/stations/the_wave_relaxing.png',
	'thewaveradio.de': 'assets/stations/the_wave_relaxing.png',
	'phuket global radio': 'assets/stations/phuket_global_radio.png',
	'phuketglobalradio.online': 'assets/stations/phuket_global_radio.png',
	'hotmix rooftop vibes': 'assets/stations/hotmix_rooftop_vibes.png',
	'traxx fm - house': 'assets/stations/traxx_house.png',
	'traxx fm house': 'assets/stations/traxx_house.png',
	'pop lounge cafe': 'assets/stations/pop_lounge_cafe.png',
	'poploungecafe.com': 'assets/stations/pop_lounge_cafe.png',
	'rise radio 365': 'assets/stations/rise_radio_365.png',
	'riseradio365.com': 'assets/stations/rise_radio_365.png',
	'tiësto in concert': 'assets/stations/tiesto_in_concert.png',
	'tiesto in concert': 'assets/stations/tiesto_in_concert.png',
	'skyline efm hard trance': 'assets/stations/skyline_hard_trance.png',
	'laut.fm/hard-trance': 'assets/stations/skyline_hard_trance.png',
	'etn.fm': 'assets/stations/etn_fm.png',
	'byblos radio': 'assets/stations/byblos_radio.png',
	'byblosradio.com': 'assets/stations/byblos_radio.png',
	'afterhours fm': 'assets/stations/ah_fm.png',
	'ah.fm': 'assets/stations/ah_fm.png',
	'psybrazil - dumangue': 'assets/stations/psybrazil_dumangue.jpg',
	'psybrazil.com.br': 'assets/stations/psybrazil_dumangue.jpg',
	'dance attack fm': 'assets/stations/dance_attack_fm.png',
	'danceattack.fm': 'assets/stations/dance_attack_fm.png',
	'100 % - handsup': 'assets/stations/handsup_100.png',
	'non-stop 140 bpm': 'assets/stations/handsup_100.png',
	'exclusively bee gees': 'assets/stations/exclusively_bee_gees.jpg',
	'[laut.fm] freakquency': 'assets/stations/laut_freakquency.png',
	'laut.fm/freakquency': 'assets/stations/laut_freakquency.png',
	'radio sahar': 'assets/stations/radio_sahar.png',
	'radiosahar.co.il': 'assets/stations/radio_sahar.png',
	'rádió dikh': 'assets/stations/radio_dikh.png',
	'radio dikh': 'assets/stations/radio_dikh.png',
	'radiodikh.hu': 'assets/stations/radio_dikh.png',
	'exclusively prince': 'assets/stations/exclusively_prince.jpg',
	"costa's ambient radio": 'assets/stations/costas_ambient_radio.png',
	'costas ambient radio': 'assets/stations/costas_ambient_radio.png',
	'exclusively the temptations': 'assets/stations/exclusively_the_temptations.jpg',
	'venenos psicodélicos': 'assets/stations/venenos_psicodelicos.png',
	'venenos psicodelicos': 'assets/stations/venenos_psicodelicos.png',
	venenospsicodelicos: 'assets/stations/venenos_psicodelicos.png',
	'hack the planet radio': 'assets/stations/hack_the_planet.png',
	'hacktheplanetradiodnb.com': 'assets/stations/hack_the_planet.png',
	'uturn radio': 'assets/stations/uturn_dnb.png',
	'uturnradio.com': 'assets/stations/uturn_dnb.png',
	// Batch 14 stations
	'digital hits fm': 'assets/stations/digital_hits_fm.png',
	'digitalhits.cat': 'assets/stations/digital_hits_fm.png',
	'amor solo pop': 'assets/stations/amor_solo_pop.jpg',
	'radio bellissima christmas': 'assets/stations/radio_bellissima_christmas.png',
	'downtown tulum radio': 'assets/stations/downtown_tulum.jpg',
	'downtowntulumradio.com': 'assets/stations/downtown_tulum.jpg',
	'0nlineradio house': 'assets/stations/0nlineradio_house.jpg',
	'flash sound radio': 'assets/stations/flash_sound_lv.png',
	'black rhino radio': 'assets/stations/black_rhino_radio.png',
	'blackrhinoradio.com': 'assets/stations/black_rhino_radio.png',
	'laurent dine iglesias': 'assets/stations/millenium_laurent.png',
	'mustbe5 radio': 'assets/stations/mustbe5_radio.jpg',
	'mustbe5radio.com': 'assets/stations/mustbe5_radio.jpg',
	'breakz hiphop & house': 'assets/stations/breakz_fm.png',
	'breakz hiphop': 'assets/stations/breakz_fm.png',
	'__partyhits__ by rautemusik': 'assets/stations/rautemusik_partyhits.jpg',
	'partyhits by rautemusik': 'assets/stations/rautemusik_partyhits.jpg',
	'rm.fm/partyhits': 'assets/stations/rautemusik_partyhits.jpg',
	'dance station radio': 'assets/stations/dance_station_radio.jpg',
	'dsradio.lv': 'assets/stations/dance_station_radio.jpg',
	'__bigcitybeats.fm__ by rautemusik': 'assets/stations/rautemusik_bigcitybeats.jpg',
	'bigcitybeats.fm by rautemusik': 'assets/stations/rautemusik_bigcitybeats.jpg',
	'rm.fm/bigcitybeats': 'assets/stations/rautemusik_bigcitybeats.jpg',
	'side street radio': 'assets/stations/side_street_radio.png',
	'max.dance': 'assets/stations/max_dance.png',
	'maxradio.live': 'assets/stations/max_dance.png',
	'la mix radio': 'assets/stations/la_mix_radio.png',
	'lamixradio.com': 'assets/stations/la_mix_radio.png',
	'beachgrooves radio': 'assets/stations/beachgrooves_radio.png',
	'beachgrooves.com': 'assets/stations/beachgrooves_radio.png',
	'wssr sector seven radio': 'assets/stations/wssr_sector7.png',
	'wssr.stream': 'assets/stations/wssr_sector7.png',
	maxxima: 'assets/stations/maxxima.png',
	'maxxima.org': 'assets/stations/maxxima.png',
	'tune tribe radio': 'assets/stations/tune_tribe_radio.jpg',
	'tunetriberadio.com': 'assets/stations/tune_tribe_radio.jpg',
	'the mood swing station': 'assets/stations/mood_swing_station.jpg',
	'yellow riviera': 'assets/stations/yellow_riviera.png',
	'dosis electrónica radio': 'assets/stations/dosis_electronica.jpg',
	'dosis electronica radio': 'assets/stations/dosis_electronica.jpg',
	'corfu dee jay 97.5': 'assets/stations/corfu_deejay.jpg',
	'radio surprise the live dj radio': 'assets/stations/radio_surprise.png',
	'radio spb1': 'assets/stations/radio_spb1.png',
	'radio-spb1.ru': 'assets/stations/radio_spb1.png',
	nixxfm: 'assets/stations/nixxfm.png',
	'nixxfm.nl': 'assets/stations/nixxfm.png',
	'edm sessions': 'assets/stations/edm_sessions.png',
	'edmsessions.com': 'assets/stations/edm_sessions.png',
	'alex pepper live': 'assets/stations/alex_pepper_live.png',
	'alexpepper.live': 'assets/stations/alex_pepper_live.png',
	'technolovers trance': 'assets/stations/technolovers_trance.jpg',
	'toronto global radio - trance': 'assets/stations/toronto_global_trance.png',
	'hearme - trance': 'assets/stations/hearme_trance.jpg',
	'mixlive.net - psybient sunset': 'assets/stations/psybient_sunset.png',
	'psybient sunset on mixlive.net': 'assets/stations/psybient_sunset.png',
	'psybient sunset': 'assets/stations/psybient_sunset.png',
	'exclusively the byrds': 'assets/stations/exclusively_the_byrds.jpg',
	'sprawl fm - zion': 'assets/stations/sprawl_zion.jpg',
	'sprawl fm - rave': 'assets/stations/sprawl_rave.jpg',
	'radio prutz': 'assets/stations/radio_prutz.jpg',
	'prutz-lan.nl': 'assets/stations/radio_prutz.jpg',
	'osage orange radio': 'assets/stations/osage_orange.jpg',
	'osageorangeradio.org': 'assets/stations/osage_orange.jpg',
	'pueblo vista radio': 'assets/stations/pueblo_vista.png',
	'pueblo-vista.com': 'assets/stations/pueblo_vista.png',
	radiorara: 'assets/stations/radiorara.jpg',
	'radiorara.cl': 'assets/stations/radiorara.jpg',
	'epic classical - classical hotel lounge':
		'assets/stations/epic_classical_hotel_lounge.jpg',
	'ambientradio (mrg.fm)': 'assets/stations/ambientradio_mrg.png',
	'epic lounge - cocktail lounge': 'assets/stations/epic_lounge_cocktail.jpg',
	'radio sunbeat': 'assets/stations/radio_sunbeat.png',
	'radiosunbeat.com': 'assets/stations/radio_sunbeat.png',
	'epic lounge - gaming lounge': 'assets/stations/epic_lounge_gaming.jpg',
	'epic classical - classical romance':
		'assets/stations/epic_classical_romance.jpg',
	'0nlineradio chillout': 'assets/stations/0nlineradio_chillout.jpg',
	'epic classical - classical restaurant music':
		'assets/stations/epic_classical_restaurant.jpg',
	'chill fm romania': 'assets/stations/chill_fm_romania.png',
	'chillfm.ro': 'assets/stations/chill_fm_romania.png',
	pataradio: 'assets/stations/pataradio.jpg',
	'radio campus bordeaux': 'assets/stations/radio_campus_bordeaux.png',
	'radiocampusbordeaux.fr': 'assets/stations/radio_campus_bordeaux.png',
	'dixie rebel': 'assets/stations/dixie_rebel.png',
	'dixierebel.com.br': 'assets/stations/dixie_rebel.png',
	'xrds.fm': 'assets/stations/xrds_fm.png',
	tipfm: 'assets/stations/tip_fm.png',
	'tipfm.nl': 'assets/stations/tip_fm.png',
	'morena fm 98': 'assets/stations/morena_fm_98.png',
	'morenafm.com': 'assets/stations/morena_fm_98.png',
	'hot 102 milwaukee': 'assets/stations/hot_102_milwaukee.jpg',
	'hot102radio.com': 'assets/stations/hot_102_milwaukee.jpg',
	'the bocx': 'assets/stations/the_bocx.png',
	'thebocx.com': 'assets/stations/the_bocx.png',
	'mountain town fm': 'assets/stations/mountain_town_fm.png',
	'mountaintown.fm': 'assets/stations/mountain_town_fm.png',
	'motoradio.online': 'assets/stations/motoradio.png',
	'cbc music atlantic': 'assets/stations/cbc_music.png',
	'cbc music eastern': 'assets/stations/cbc_music.png',
	'ujima radio': 'assets/stations/ujima_radio.png',
	'ujimaradio.com': 'assets/stations/ujima_radio.png',
	'pbs 106.7fm': 'assets/stations/pbs_1067fm.png',
	'pbsfm.org.au': 'assets/stations/pbs_1067fm.png',
	'wsdl 90.7 rhythm & news': 'assets/stations/wsdl_907.jpg',
	'wsdl 90.7': 'assets/stations/wsdl_907.jpg',
	'cantata y puentes': 'assets/stations/cantata_y_puentes.jpg',
	// Batch 15 stations
	'севастополь фм': 'assets/stations/sevastopol_fm.jpg',
	'sevastopolfm.ru': 'assets/stations/sevastopol_fm.jpg',
	'karasevuy radio': 'assets/stations/karasevuy_radio.jpg',
	'karasevuy.ru': 'assets/stations/karasevuy_radio.jpg',
	'cassiopeia station (наука)': 'assets/stations/cassiopeia_nauka.png',
	'cassiopeia station': 'assets/stations/cassiopeia_nauka.png',
	'cassiopeia-station.ru': 'assets/stations/cassiopeia_nauka.png',
	'tarsus fm': 'assets/stations/tarsus_fm.jpg',
	'tarsusfm.com.tr': 'assets/stations/tarsus_fm.jpg',
	'campusradio leipzig': 'assets/stations/campusradio_leipzig.jpg',
	'sounds of the mountains': 'assets/stations/sounds_of_the_mountains.png',
	'thelocalstation.com.au': 'assets/stations/sounds_of_the_mountains.png',
	'rtr 92 — rocktown radio': 'assets/stations/rtr92_rocktown.jpg',
	'rtr 92 - rocktown radio': 'assets/stations/rtr92_rocktown.jpg',
	'riduna-radio.com': 'assets/stations/riduna_radio.png',
	'riduna radio': 'assets/stations/riduna_radio.png',
	'radio recital': 'assets/stations/radio_recital.jpg',
	'radiorecital.net': 'assets/stations/radio_recital.jpg',
	'knixx.fm': 'assets/stations/knixx_fm.jpg',
	'hot tejano': 'assets/stations/hot_tejano.png',
	'hottejano.com': 'assets/stations/hot_tejano.png',
	'102.1 wdrm': 'assets/stations/wdrm_1021.png',
	'wdrm.iheart.com': 'assets/stations/wdrm_1021.png',
	'101.5 wynk': 'assets/stations/wynk_1015.png',
	'wynkcountry.iheart.com': 'assets/stations/wynk_1015.png',
	'101.1 wnoe': 'assets/stations/wnoe_1011.png',
	'wnoe.iheart.com': 'assets/stations/wnoe_1011.png',
	'cfsl 1190': 'assets/stations/cfsl_1190.png',
	'tropical 100 mix': 'assets/stations/tropical_100_mix.png',
	'tropical100.com.do': 'assets/stations/tropical_100_mix.png',
	'radio quito 760 am': 'assets/stations/radio_quito_760.png',
	'la rancherita 99.1 (villahermosa)': 'assets/stations/la_rancherita_vh.jpg',
	'xhvht-fm': 'assets/stations/la_rancherita_vh.jpg',
	'w radio querétaro': 'assets/stations/w_radio_queretaro.jpg',
	'w radio queretaro': 'assets/stations/w_radio_queretaro.jpg',
	wradioqueretaro: 'assets/stations/w_radio_queretaro.jpg',
	'vida (acapulco)': 'assets/stations/vida_acapulco.png',
	'xhkj-fm': 'assets/stations/vida_acapulco.png',
	'1180 radio felicidad': 'assets/stations/radio_felicidad_1180.png',
	'xefr-am': 'assets/stations/radio_felicidad_1180.png',
	'1.fm - cafe radio': 'assets/stations/onefm_cafe_radio.png',
	'1.fm cafe radio': 'assets/stations/onefm_cafe_radio.png',
	'mega 96.3 (los ángeles)': 'assets/stations/mega_963.png',
	'mega 96.3 (los angeles)': 'assets/stations/mega_963.png',
	'kxol-fm': 'assets/stations/mega_963.png',
	'la kalle 96.1': 'assets/stations/la_kalle_961.png',
	'lakalle.com.pe': 'assets/stations/la_kalle_961.png',
	'radar 107.5': 'assets/stations/radar_1075.png',
	'xhqro-fm': 'assets/stations/radar_1075.png',
	'stereo vida (cuernavaca)': 'assets/stations/stereo_vida_cuernavaca.jpg',
	'xhjpa-fm': 'assets/stations/stereo_vida_cuernavaca.jpg',
	'radio planeta cali': 'assets/stations/radio_planeta_cali.png',
	'radioplaneta.com.co': 'assets/stations/radio_planeta_cali.png',
	'pa bailar: banda y grupera': 'assets/stations/pa_bailar.jpg',
	'la bestia grupera (león)': 'assets/stations/la_bestia_grupera_leon.jpg',
	'la bestia grupera (leon)': 'assets/stations/la_bestia_grupera_leon.jpg',
	'xhml-fm': 'assets/stations/la_bestia_grupera_leon.jpg',
	'clásica 102.5 guatemala': 'assets/stations/clasica_1025_gt.png',
	'clasica 102.5 guatemala': 'assets/stations/clasica_1025_gt.png',
	'clasica1025.com': 'assets/stations/clasica_1025_gt.png',
	'la z 107.3': 'assets/stations/la_z_1073.png',
	'xeqr-fm': 'assets/stations/la_z_1073.png',
	'la poderosa (ciudad juárez)': 'assets/stations/la_poderosa_juarez.jpg',
	'la poderosa (ciudad juarez)': 'assets/stations/la_poderosa_juarez.jpg',
	'xhnz-fm': 'assets/stations/la_poderosa_juarez.jpg',
	'ritmo 96.5 fm': 'assets/stations/ritmo_965.png',
	'ritmo96.com': 'assets/stations/ritmo_965.png',
	'cumbias inmortales radio': 'assets/stations/cumbias_inmortales.png',
	'cumbiasinmortales.com': 'assets/stations/cumbias_inmortales.png',
	'las llegadoras de radio felicidad': 'assets/stations/las_llegadoras.png',
	'cumbia total (iheart radio)': 'assets/stations/cumbia_total.png',
	'las imprescindibles de radio felicidad': 'assets/stations/las_imprescindibles.png',
	'xhexa "exa fm" 104.9': 'assets/stations/exa_fm_1049.png',
	xhexa: 'assets/stations/exa_fm_1049.png',
	'1.fm - bossa nova hits': 'assets/stations/onefm_bossanova_hits.png',
	'1.fm bossa nova hits': 'assets/stations/onefm_bossanova_hits.png',
	'la z ciudad juárez': 'assets/stations/la_z_juarez.png',
	'la z ciudad juarez': 'assets/stations/la_z_juarez.png',
	'xhem-fm': 'assets/stations/la_z_juarez.png',
	'la 100 - 99.9 fm': 'assets/stations/la_100_fm.png',
	'la100.cienradios.com': 'assets/stations/la_100_fm.png',
	// Batch 16
	'radio mitology': 'assets/stations/radio_mitology.png',
	'radio moscatel 107.1 fm axarquía - españa': 'assets/stations/radio_moscatel_1071.png',
	'radio moscatel 107.1 fm axarquia - espana': 'assets/stations/radio_moscatel_1071.png',
	'radio moscatel': 'assets/stations/radio_moscatel_1071.png',
	'free fm chill new york': 'assets/stations/free_fm_chill_ny.png',
	'free fm chill': 'assets/stations/free_fm_chill_ny.png',
	'babboleo suono': 'assets/stations/babboleo_suono.png',
	'choice classic rock': 'assets/stations/choice_classic_rock.png',
	'radio seefunk': 'assets/stations/radio_seefunk.png',
	'skate.fm': 'assets/stations/skate_fm.png',
	'0nlineradio latin': 'assets/stations/0nlineradio_latin.png',
	'haze pub radio': 'assets/stations/haze_pub_radio.png',
	'générations 90': 'assets/stations/generations_90.png',
	'generations 90': 'assets/stations/generations_90.png',
	"blazin' 101": 'assets/stations/blazin_101.png',
	'blazin 101': 'assets/stations/blazin_101.png',
	'__top40__ by rautemusik (rm.fm)': 'assets/stations/rm_top40.png',
	'__top40__ by rautemusik': 'assets/stations/rm_top40.png',
	'0nlineradio urban': 'assets/stations/0nlineradio_urban.png',
	'0nlineradio greatest hits': 'assets/stations/0nlineradio_greatest_hits.png',
	'smooth sailing radio': 'assets/stations/smooth_sailing_radio.png',
	'sankofa radio toronto': 'assets/stations/sankofa_radio_toronto.png',
	live504radio: 'assets/stations/live504radio.png',
	'southside stereo': 'assets/stations/southside_stereo.png',
	'powerhitz power1': 'assets/stations/powerhitz_power1.png',
	'micxchange radio': 'assets/stations/micxchange_radio.png',
	'melyh radio': 'assets/stations/melyh_radio.jpg',
	'0nlineradio lovehits': 'assets/stations/0nlineradio_lovehits.png',
	'the implosion fm - the blast': 'assets/stations/the_implosion_fm.png',
	'the implosion fm': 'assets/stations/the_implosion_fm.png',
	'rock angels': 'assets/stations/rock_angels.png',
	'long tracks radio': 'assets/stations/long_tracks_radio.png',
	'hardradio [mp3]': 'assets/stations/hardradio_mp3.png',
	hardradio: 'assets/stations/hardradio_mp3.png',
	'heavy haulage': 'assets/stations/heavy_haulage.png',
	'el fin del silencio': 'assets/stations/el_fin_del_silencio.png',
	'rock space radio': 'assets/stations/rock_space_radio.png',
	'myhits rock': 'assets/stations/myhits_rock.png',
	'radiodellaconcia-rock': 'assets/stations/radiodellaconcia_rock.png',
	'__12punks.fm__ by rautemusik (rm.fm)': 'assets/stations/rm_12punks.png',
	'__12punks.fm__ by rautemusik': 'assets/stations/rm_12punks.png',
	'kwts "the one" 91.1 fm': 'assets/stations/kwts_the_one.png',
	'kwts "the one"': 'assets/stations/kwts_the_one.png',
	'trión ciudad de méxico - 103.3 hd4 - xerfr-fm - grupo fórmula - ciudad de méxico': 'assets/stations/trion_cdmx.png',
	'trion ciudad de mexico': 'assets/stations/trion_cdmx.png',
	spiderwebradio: 'assets/stations/spiderwebradio.png',
	'the point 91 fm': 'assets/stations/the_point_91_fm.png',
	'radio dzwiek': 'assets/stations/radio_dzwiek.png',
	'radio dźwięk': 'assets/stations/radio_dzwiek.png',
	'beveik radijas': 'assets/stations/beveik_radijas.png',
	'radio dreisam': 'assets/stations/radio_dreisam.png',
	'la bestia radio': 'assets/stations/la_bestia_radio.png',
	'indie pop en español': 'assets/stations/indie_pop_en_espanol.png',
	'indie pop en espanol': 'assets/stations/indie_pop_en_espanol.png',
	'european indie music network': 'assets/stations/european_indie_music_network.png',
	"mo's place radio": 'assets/stations/mos_place_radio.png',
	'radio moderna 407': 'assets/stations/radio_moderna_407.png',
	'crv radio vida urbana': 'assets/stations/crv_radio_vida_urbana.png',
	'radio génération': 'assets/stations/radio_generation_ci.png',
	'radio generation': 'assets/stations/radio_generation_ci.png',
	'moagi sharp fm': 'assets/stations/moagi_sharp_fm.png',
	'magia latina radio': 'assets/stations/magia_latina_radio.png',
	'radio urbana (caraz - ancash peru)': 'assets/stations/radio_urbana_caraz.png',
	'radio nahya': 'assets/stations/radio_nahya.png',
	'bmor medellín en vivo 91.9': 'assets/stations/bmor_medellin_919.png',
	'bmor medellin en vivo 91.9': 'assets/stations/bmor_medellin_919.png',
	'alpha blondy fm': 'assets/stations/alpha_blondy_fm.png',
	'colombia crossover': 'assets/stations/colombia_crossover.png',
	'181.fm - reggae roots': 'assets/stations/181fm_reggae_roots.png',
	'181.fm reggae roots': 'assets/stations/181fm_reggae_roots.png',
	'rev-up slu': 'assets/stations/rev_up_slu.png',
	'la z 98.5 ciudad obregón': 'assets/stations/la_z_985_obregon.png',
	'la z 98.5 ciudad obregon': 'assets/stations/la_z_985_obregon.png',
	'la nueva 106.9 fm': 'assets/stations/la_nueva_1069.png',
	'aloha web rádio': 'assets/stations/aloha_web_radio.png',
	'aloha web radio': 'assets/stations/aloha_web_radio.png',
	'la mega (medellín) 92.9 fm': 'assets/stations/la_mega_medellin.png',
	'la mega (medellin) 92.9 fm': 'assets/stations/la_mega_medellin.png',
	"bob's ska radio": 'assets/stations/bobs_ska_radio.png',
	'hott 95.3fm': 'assets/stations/hott_953_fm.png',
	'reggaeton 92.3 fm': 'assets/stations/reggaeton_923_fm.png',
	'fip reggae': 'assets/stations/fip_reggae.png',
	'king dub radio': 'assets/stations/king_dub_radio.png',
	'la grosse radio reggae': 'assets/stations/la_grosse_radio_reggae.png',
	// Batch 17
	'детское радио (детиfm) - detskoye radio': 'assets/stations/detskoye_radio.png',
	'детское радио (детиfm)': 'assets/stations/detskoye_radio.png',
	'detskoye radio': 'assets/stations/detskoye_radio.png',
	'детское радио': 'assets/stations/detskoye_radio.png',
	'виа ссср': 'assets/stations/via_sssr_101.png',
	'sputnik news belarussian': 'assets/stations/sputnik_belarus.png',
	'sputnik.by': 'assets/stations/sputnik_belarus.png',
	'art city radio': 'assets/stations/art_city_radio.png',
	'wgeo 105.7 georgetown, south carolina': 'assets/stations/wgeo_1057_georgetown.png',
	'wgeo 105.7': 'assets/stations/wgeo_1057_georgetown.png',
	'radio unique fm /mobile': 'assets/stations/radio_unique_fm.png',
	'radio unique fm': 'assets/stations/radio_unique_fm.png',
	'radio meano': 'assets/stations/radio_meano.png',
	'nash fm 101.7': 'assets/stations/nash_fm_1017.png',
	'nashfm1017.com': 'assets/stations/nash_fm_1017.png',
	'101.3 wbrb - the bear country (clarksburg / fairmont / buckhannon, wv)': 'assets/stations/wbrb_1013_the_bear.png',
	'101.3 wbrb': 'assets/stations/wbrb_1013_the_bear.png',
	'wcyq 100.3 the wolf': 'assets/stations/wcyq_1003_the_wolf.png',
	'wcyq 100.3': 'assets/stations/wcyq_1003_the_wolf.png',
	'lifestyle radio uk': 'assets/stations/lifestyle_radio_uk.jpg',
	'kncy 1600 am, 105.5 fm': 'assets/stations/kncy_1600_1055.png',
	'kncy 1600 am': 'assets/stations/kncy_1600_1055.png',
	'exclusively willie nelson': 'assets/stations/exclusively_willie_nelson.jpg',
	'exclusively randy travis': 'assets/stations/exclusively_randy_travis.jpg',
	'best oldies radio': 'assets/stations/best_oldies_radio.png',
	'kaps 102.1 fm 660 am': 'assets/stations/kaps_1021_660.png',
	'kaps 102.1 fm': 'assets/stations/kaps_1021_660.png',
	'exclusively shania twain hits': 'assets/stations/exclusively_shania_twain.jpg',
	'exclusively shania twain': 'assets/stations/exclusively_shania_twain.jpg',
	'bob 95 fm - fargo': 'assets/stations/bob_95_fm_fargo.png',
	'bob 95 fm': 'assets/stations/bob_95_fm_fargo.png',
	// Batch 18
	'radio onda éxitos panamá': 'assets/stations/onda_exitos_panama.png',
	'radio onda exitos panama': 'assets/stations/onda_exitos_panama.png',
	'la ke buena 93.9 iguala': 'assets/stations/la_ke_buena_939_iguala.png',
	'ritmos de lujo en radio felicidad: tropical, mambo, sonora y son': 'assets/stations/ritmos_de_lujo.png',
	'ritmos de lujo en radio felicidad': 'assets/stations/ritmos_de_lujo.png',
	'ritmos de lujo': 'assets/stations/ritmos_de_lujo.png',
	'fórmula acústica (ciudad de méxico) - 104.1 hd4 - xedf-fm - grupo fórmula - ciudad de méxico': 'assets/stations/formula_acustica.png',
	'formula acustica (ciudad de mexico) - 104.1 hd4 - xedf-fm - grupo formula - ciudad de mexico': 'assets/stations/formula_acustica.png',
	'fórmula acústica': 'assets/stations/formula_acustica.png',
	'formula acustica': 'assets/stations/formula_acustica.png',
	'fiebre latina radio 96.6 fm': 'assets/stations/fiebre_latina_966.png',
	'alternativa by mix (cdmx) - online - grupo acir / iheart radio méxico - ciudad de méxico': 'assets/stations/alternativa_by_mix.png',
	'alternativa by mix (cdmx) - online - grupo acir / iheart radio mexico - ciudad de mexico': 'assets/stations/alternativa_by_mix.png',
	'alternativa by mix': 'assets/stations/alternativa_by_mix.png',
	'exa fm honduras: tegucigalpa 100.5 fm / san pedro sula 89.3 fm / choluteca 95.9 fm / litoral 93.9 fm': 'assets/stations/exa_fm_honduras.png',
	'exa fm honduras': 'assets/stations/exa_fm_honduras.png',
	'tríos y boleros de radio felicidad: clásicos de los 50s y 60s': 'assets/stations/trios_y_boleros.png',
	'trios y boleros de radio felicidad: clasicos de los 50s y 60s': 'assets/stations/trios_y_boleros.png',
	'trios y boleros de radio felicidad': 'assets/stations/trios_y_boleros.png',
	'universal: la estación de los clásicos': 'assets/stations/universal_881_clasicos.png',
	'universal: la estacion de los clasicos': 'assets/stations/universal_881_clasicos.png',
	'oye 89.7: oye se oye': 'assets/stations/oye_897.png',
	'radio onda positiva 94.1 fm': 'assets/stations/radio_onda_positiva_941.png',
	'amor en concierto: éxitos en vivo en español': 'assets/stations/amor_en_concierto.png',
	'amor en concierto: exitos en vivo en espanol': 'assets/stations/amor_en_concierto.png',
	'amor en concierto': 'assets/stations/amor_en_concierto.png',
	'piano landscapes: música instrumental para relajarte': 'assets/stations/piano_landscapes.png',
	'piano landscapes: musica instrumental para relajarte': 'assets/stations/piano_landscapes.png',
	'piano landscapes': 'assets/stations/piano_landscapes.png',
	'el rockódromo de radio felicidad: rock and roll de los 50s y 60s': 'assets/stations/el_rockodromo.png',
	'el rockodromo de radio felicidad: rock and roll de los 50s y 60s': 'assets/stations/el_rockodromo.png',
	'el rockodromo de radio felicidad': 'assets/stations/el_rockodromo.png',
	'equinoxe, la radio découverte': 'assets/stations/equinoxe_namur.png',
	'equinoxe, la radio decouverte': 'assets/stations/equinoxe_namur.png',
	'95.5 the bull': 'assets/stations/955_the_bull.png',
	'exclusively  shania twain hits': 'assets/stations/exclusively_shania_twain.jpg',
	// Batch 19
	'virgin radio italy': 'assets/stations/virgin_radio_italy.png',
	'indie x fm': 'assets/stations/indie_x_fm.png',
	'radio antalya': 'assets/stations/radio_antalya.png',
	'103.3 kdse-fm': 'assets/stations/kdse_1033_the_north.png',
	'querfunk freies radio karlsruhe': 'assets/stations/querfunk_karlsruhe.png',
	'querfunk': 'assets/stations/querfunk_karlsruhe.png',
	'radio k - real college radio (kuom)': 'assets/stations/radio_k_kuom.png',
	'radio k - real college radio': 'assets/stations/radio_k_kuom.png',
	'estación prodan fm 100.7': 'assets/stations/estacion_prodan_1007.png',
	'estacion prodan fm 100.7': 'assets/stations/estacion_prodan_1007.png',
	"l'eko des garrigues": 'assets/stations/leko_des_garrigues.png',
	'ods radio rock': 'assets/stations/ods_radio_rock.png',
	'paradisehunter hypnotic house & trance': 'assets/stations/paradisehunter_trance.png',
	'super45.fm': 'assets/stations/super45_fm.png',
	'media radio castellana': 'assets/stations/media_radio_castellana.png',
	'wwsp 90fm uw stevens point': 'assets/stations/wwsp_90fm.png',
	'wwsp 90fm': 'assets/stations/wwsp_90fm.png',
	'alternative rock variety megashuffle': 'assets/stations/megashuffle_alt_rock.png',
	'chirp radio (wcxp-lp)': 'assets/stations/chirp_radio_chicago.png',
	'chirp radio': 'assets/stations/chirp_radio_chicago.png',
	coffeelovestea: 'assets/stations/coffeelovestea_radio.png',
	'crowhaus radio': 'assets/stations/crowhaus_radio.png',
	'radio wigwam': 'assets/stations/radio_wigwam.png',
	'steel bridge radio - sturgeon bay, wi': 'assets/stations/steel_bridge_radio.png',
	'steel bridge radio': 'assets/stations/steel_bridge_radio.png',
	'3mdr mountain district radio': 'assets/stations/3mdr_mountain_district.png',
	'mundo livre fm maringá 102.5': 'assets/stations/mundo_livre_maringa.png',
	'mundo livre fm maringa 102.5': 'assets/stations/mundo_livre_maringa.png',
	'popwelle. das musikradio': 'assets/stations/popwelle_musikradio.png',
	'radio zwiebel': 'assets/stations/radio_zwiebel.png',
	'radiocafe 98 zene': 'assets/stations/radiocafe_98.png',
	'tiquicia rock': 'assets/stations/tiquicia_rock.png',
	'whyp-lp "channel 98.9" corry, pennsylvania': 'assets/stations/whyp_channel_989.png',
	'whyp-lp "channel 98.9"': 'assets/stations/whyp_channel_989.png',
	'radio sar - studencka agencja radiowa': 'assets/stations/radio_sar_gdansk.png',
	'burnfm - musik intensiv!': 'assets/stations/burnfm_musik.png',
	'undergrand radio': 'assets/stations/undergrand_radio.png',
	'silens clamor': 'assets/stations/silens_clamor.png',
	'rock & folk (rock n folk)': 'assets/stations/rock_n_folk.png',
	'doom stew radio': 'assets/stations/doom_stew_radio.png',
	'deecibel rock radio': 'assets/stations/deecibel_rock_radio.png',
	'crnet hard rock (128)': 'assets/stations/crnet_hard_rock.png',
	'crnet hard rock (32)': 'assets/stations/crnet_hard_rock.png',
	'crnet hard rock': 'assets/stations/crnet_hard_rock.png',
	'badrock radio': 'assets/stations/badrock_radio.png',
	'ze rock radio': 'assets/stations/ze_rock_radio.png',
	'twitt radio': 'assets/stations/twitt_radio.png',
	'badrock hard & heavy': 'assets/stations/badrock_hard_heavy.png',
	'bandit rock': 'assets/stations/bandit_rock.png',
	'radio rocks kyiv 103.6fm hd': 'assets/stations/radio_roks_kyiv.png',
	'megarock radio 320k': 'assets/stations/megarock_radio.png',
	'megarock radio': 'assets/stations/megarock_radio.png',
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
	const attemptedAttr = img.getAttribute('src')
	const attemptedResolved = img.currentSrc || img.src
	if (attemptedAttr && !attemptedAttr.startsWith('data:')) {
		failedLogoUrls.add(attemptedAttr)
	}
	if (attemptedResolved && !attemptedResolved.startsWith('data:')) {
		failedLogoUrls.add(attemptedResolved)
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
	if (nameLower.trim() === 'heart' && !failedLogoUrls.has('assets/stations/heart_fm.png')) {
		return 'assets/stations/heart_fm.png'
	}
	if (nameLower.trim() === 'radio x' && !failedLogoUrls.has('assets/stations/radio_x.png')) {
		return 'assets/stations/radio_x.png'
	}
	if (nameLower.trim() === 'ara fm' && !failedLogoUrls.has('assets/stations/ara_fm.png')) {
		return 'assets/stations/ara_fm.png'
	}
	}
	if (nameLower.trim() === 'звезда' && !failedLogoUrls.has('assets/stations/radio_zvezda.png')) {
		return 'assets/stations/radio_zvezda.png'
	}
	}
	if (nameLower.trim() === 'future garage' && !failedLogoUrls.has('assets/stations/radcap_future_garage.png')) {
		return 'assets/stations/radcap_future_garage.png'
	}
	if (nameLower.trim() === 'dark dubstep' && !failedLogoUrls.has('assets/stations/radcap_dark_dubstep.png')) {
		return 'assets/stations/radcap_dark_dubstep.png'
	}
	if (nameLower.trim() === 'ravefm' && !failedLogoUrls.has('assets/stations/rave_fm.png')) {
		return 'assets/stations/rave_fm.png'
	}
	if (
		(nameNormalized.trim() === 'sd radio' || homeLower.includes('bsdradio.com.br')) &&
		!failedLogoUrls.has('assets/stations/sd_radio.jpg')
	) {
		return 'assets/stations/sd_radio.jpg'
	}
	if (
		(nameNormalized.trim() === 'sleep radio' || homeLower.includes('sleepradio.co.nz')) &&
		!failedLogoUrls.has('assets/stations/sleep_radio.png')
	) {
		return 'assets/stations/sleep_radio.png'
	}
	if (
		(nameNormalized.trim() === 'lounge fm' || homeLower.includes('loungefm.')) &&
		!failedLogoUrls.has('assets/stations/lounge_fm.png')
	) {
		return 'assets/stations/lounge_fm.png'
	}
	if (
		['orbital', 'radio orbital', 'orbital radio', 'orbital fm', 'orbital radio 101.9'].includes(
			nameNormalized.trim(),
		) &&
		!homeLower.includes('radioorbital.com') &&
		!failedLogoUrls.has('assets/stations/orbital.png')
	) {
		return 'assets/stations/orbital.png'
	}
	if (
		nameNormalized.trim() === 'romantic radio' &&
		!failedLogoUrls.has('assets/stations/romantic_radio.png')
	) {
		return 'assets/stations/romantic_radio.png'
	}
	if (
		['ibiza - deep house', 'ibiza deep house', 'ibiza radios - deep house'].includes(
			nameNormalized.trim(),
		) &&
	) {
	}
	if (
		nameNormalized.trim() === 'rock ballads' &&
		!failedLogoUrls.has('assets/stations/rock_ballads.png')
	) {
		return 'assets/stations/rock_ballads.png'
	}
	if (nameLower.trim() === '94.7' && !failedLogoUrls.has('assets/stations/radio_947.png')) {
		return 'assets/stations/radio_947.png'
	}
	if (
		nameNormalized.trim() === 'best of techno' &&
		!failedLogoUrls.has('assets/stations/best_of_techno.png')
	) {
		return 'assets/stations/best_of_techno.png'
	}
	if (
		nameNormalized.trim() === 'techno classics' &&
		!failedLogoUrls.has('assets/stations/techno_classics.png')
	) {
		return 'assets/stations/techno_classics.png'
	}
	if (
		(nameNormalized.trim() === 'rfm' ||
			homeLower.includes('rfm.fr') ||
			homeLower.includes('rfm.sapo.pt')) &&
		!failedLogoUrls.has('assets/stations/rfm_fr.png')
	) {
		if (
			homeLower.includes('rfm.sapo.pt') &&
			!failedLogoUrls.has('assets/stations/rfm_pt.png')
		) {
			return 'assets/stations/rfm_pt.png'
		}
		return 'assets/stations/rfm_fr.png'
	}
	if (
		(nameNormalized.trim() === 'discoradio' ||
			homeLower.includes('discoradio.it')) &&
		!failedLogoUrls.has('assets/stations/discoradio.png')
	) {
		return 'assets/stations/discoradio.png'
	}
	if (
		nameNormalized.trim() === 'alternative radio' ||
		homeLower.includes('alternativeradio.over-blog.com') ||
		homeLower.includes('laut.fm/alternative-radio')
	) {
		if (
			homeLower.includes('laut.fm/alternative-radio') &&
			!failedLogoUrls.has('assets/stations/alternative_radio_laut.png')
		) {
			return 'assets/stations/alternative_radio_laut.png'
		}
		if (!failedLogoUrls.has('assets/stations/alternative_radio.png')) {
			return 'assets/stations/alternative_radio.png'
		}
	}
	if (
		(nameNormalized.trim() === 'partyfm' ||
			nameNormalized.trim() === 'party fm' ||
			homeLower.includes('partyfm.dk')) &&
		!failedLogoUrls.has('assets/stations/party_fm.png')
	) {
		return 'assets/stations/party_fm.png'
	}
	if (
		(nameNormalized.includes('rdmix network') ||
			(nameNormalized.includes('70s 80s 90s') &&
				nameNormalized.includes('rdmix'))) &&
		!failedLogoUrls.has('assets/stations/rdmix_network.png')
	) {
		return 'assets/stations/rdmix_network.png'
	}
	if (
		(nameNormalized.trim() === 'chill radio' ||
			homeLower.includes('chillradioal')) &&
		!failedLogoUrls.has('assets/stations/chill_radio.png')
	) {
		return 'assets/stations/chill_radio.png'
	}
	if (
		(nameNormalized.trim() === 'radio deep' ||
			homeLower.includes('radiodeep.ro')) &&
	) {
	}
	if (
		(nameNormalized.trim() === 'deep one' || homeLower.includes('deep1.ru')) &&
	) {
	}
	if (
		(['sub fm', 'subfm', 'sub.fm'].includes(nameNormalized.trim()) ||
			homeLower.includes('sub.fm')) &&
		!failedLogoUrls.has('assets/stations/subfm.png')
	) {
		return 'assets/stations/subfm.png'
	}
	if (
		(nameNormalized.trim() === 'best radio' ||
			nameNormalized.trim().startsWith('best radio') ||
			homeLower.includes('radiobest.eu')) &&
		!failedLogoUrls.has('assets/stations/best_radio.png')
	) {
		return 'assets/stations/best_radio.png'
	}
	if (
		(nameNormalized.trim() === 'parsa' || homeLower.includes('sarcheshmeh.us')) &&
		!failedLogoUrls.has('assets/stations/parsa_radio.png')
	) {
		return 'assets/stations/parsa_radio.png'
	}
	if (
		(nameNormalized.trim() === 'bldi' || homeLower.includes('beldifm')) &&
		!failedLogoUrls.has('assets/stations/bldi_fm.svg')
	) {
		return 'assets/stations/bldi_fm.svg'
	}
	if (
		(nameNormalized.trim() === 'klara' ||
			nameNormalized.trim() === 'vrt klara' ||
			homeLower.includes('klara.be')) &&
		!failedLogoUrls.has('assets/stations/klara.png')
	) {
		return 'assets/stations/klara.png'
	}
	if (
		nameNormalized.trim() === 'fayroz' &&
		!failedLogoUrls.has('assets/stations/fayroz.svg')
	) {
		return 'assets/stations/fayroz.svg'
	}
	if (
		(nameNormalized.trim() === 'christmas radio' ||
			homeLower.includes('christmasradio.fm')) &&
		!failedLogoUrls.has('assets/stations/christmas_radio.png')
	) {
		return 'assets/stations/christmas_radio.png'
	}
	if (
		nameNormalized.trim() === 'halk radyo' &&
		!failedLogoUrls.has('assets/stations/halk_radyo.png')
	) {
		return 'assets/stations/halk_radyo.png'
	}
	if (
		(nameNormalized.trim() === 'pir yolu' ||
			homeLower.includes('radyopiryolu')) &&
		!failedLogoUrls.has('assets/stations/pir_yolu.png')
	) {
		return 'assets/stations/pir_yolu.png'
	}
	if (
		nameNormalized.trim() === 'can radyo' &&
		!failedLogoUrls.has('assets/stations/can_radyo.png')
	) {
		return 'assets/stations/can_radyo.png'
	}
	if (
		nameNormalized.trim() === 'jazz lounge' &&
	) {
	}
	if (
		(['majorfm', 'major fm'].includes(nameNormalized.trim()) ||
			homeLower.includes('zeno.fm/radio/major-fm')) &&
		!failedLogoUrls.has('assets/stations/major_fm.png')
	) {
		return 'assets/stations/major_fm.png'
	}
	if (
		(nameNormalized.trim() === 'redflow' ||
			homeLower.includes('radio.fixupcare.com')) &&
		!failedLogoUrls.has('assets/stations/redflow.png')
	) {
		return 'assets/stations/redflow.png'
	}
	if (
		(nameNormalized.trim() === 'radyo a' ||
			nameNormalized.includes('radyo anadolu')) &&
		!failedLogoUrls.has('assets/stations/radyo_a.png')
	) {
		return 'assets/stations/radyo_a.png'
	}
	if (
		(nameNormalized.trim() === 'zion radio' ||
			homeLower.includes('zionradio.ch')) &&
		!failedLogoUrls.has('assets/stations/zion_radio.png')
	) {
		return 'assets/stations/zion_radio.png'
	}
	if (
		['queen', 'queen radio'].includes(nameNormalized.trim()) &&
		!failedLogoUrls.has('assets/stations/queen_radio.jpg')
	) {
		return 'assets/stations/queen_radio.jpg'
	}
	if (
		nameNormalized.trim() === 'enigma' &&
		!failedLogoUrls.has('assets/stations/enigma_radio.jpg')
	) {
		return 'assets/stations/enigma_radio.jpg'
	}
	if (
		nameNormalized.trim() === 'wrep' &&
	) {
	}
	if (
		nameNormalized.trim() === 'dire straits' &&
		!failedLogoUrls.has('assets/stations/dire_straits.jpg')
	) {
		return 'assets/stations/dire_straits.jpg'
	}
	if (
		nameNormalized.trim() === 'the beatles' &&
		!failedLogoUrls.has('assets/stations/exclusively_the_beatles.jpg')
	) {
		return 'assets/stations/exclusively_the_beatles.jpg'
	}
	if (
		nameNormalized.trim() === 'led zeppelin' &&
		!failedLogoUrls.has('assets/stations/exclusively_led_zeppelin.jpg')
	) {
		return 'assets/stations/exclusively_led_zeppelin.jpg'
	}
	if (
		nameNormalized.trim() === 'the prodigy' &&
		!failedLogoUrls.has('assets/stations/the_prodigy.png')
	) {
		return 'assets/stations/the_prodigy.png'
	}
	if (
		nameNormalized.trim() === 'pink floyd' &&
		!failedLogoUrls.has('assets/stations/pink_floyd_hits.png')
	) {
		return 'assets/stations/pink_floyd_hits.png'
	}
	if (
		nameLower.trim() === 'чайф' &&
		!failedLogoUrls.has('assets/stations/101_chaif.png')
	) {
		return 'assets/stations/101_chaif.png'
	}
	if (
		nameLower.trim() === 'ласковый май' &&
		!failedLogoUrls.has('assets/stations/laskoviy_may.jpg')
	) {
		return 'assets/stations/laskoviy_may.jpg'
	}
	if (
		nameLower.trim() === 'сергей трофимов' &&
		!failedLogoUrls.has('assets/stations/sergey_trofimov.jpg')
	) {
		return 'assets/stations/sergey_trofimov.jpg'
	}
	if (
		nameNormalized.trim() === 'deutschrap' &&
	) {
	}
	if (
		(nameNormalized.trim() === 'm80 radio – ballads' ||
			nameNormalized.trim() === 'm80 radio - ballads') &&
		!failedLogoUrls.has('assets/stations/m80_ballads.png')
	) {
		return 'assets/stations/m80_ballads.png'
	}
	if (
		(nameNormalized.trim() === 'm80 radio – 60s' ||
			nameNormalized.trim() === 'm80 radio - 60s') &&
		!failedLogoUrls.has('assets/stations/m80_60s.png')
	) {
		return 'assets/stations/m80_60s.png'
	}
	if (
		(nameNormalized.trim() === 'm80 radio – indie' ||
			nameNormalized.trim() === 'm80 radio - indie') &&
		!failedLogoUrls.has('assets/stations/m80_indie.png')
	) {
		return 'assets/stations/m80_indie.png'
	}
	if (
		nameNormalized.trim() === 'starfm' &&
		!failedLogoUrls.has('assets/stations/star_fm.png')
	) {
		return 'assets/stations/star_fm.png'
	}
	if (
		nameNormalized.trim() === 'break radio' &&
		!failedLogoUrls.has('assets/stations/break_radio.png')
	) {
		return 'assets/stations/break_radio.png'
	}
	if (
		nameNormalized.trim() === 'festival radio' &&
		!failedLogoUrls.has('assets/stations/festival_radio.png')
	) {
		return 'assets/stations/festival_radio.png'
	}
	if (
		nameNormalized.trim() === 'radio underground' &&
		!failedLogoUrls.has('assets/stations/radio_underground.png')
	) {
		return 'assets/stations/radio_underground.png'
	}
	if (
		nameNormalized.trim() === 'radio nature' &&
		!failedLogoUrls.has('assets/stations/radio_nature.png')
	) {
		return 'assets/stations/radio_nature.png'
	}
	if (
		(nameNormalized.trim() === 'camp radio' ||
			homeLower.includes('listen.camp')) &&
		!failedLogoUrls.has('assets/stations/camp_radio.jpg')
	) {
		return 'assets/stations/camp_radio.jpg'
	}
	if (
		(['visionair', 'visionair radio'].includes(nameNormalized.trim()) ||
			homeLower.includes('radiovisionair.net')) &&
		!failedLogoUrls.has('assets/stations/visionair_radio.png')
	) {
		return 'assets/stations/visionair_radio.png'
	}
	if (
		(nameNormalized.trim() === 'metalcore' ||
			homeLower.includes('laut.fm/metalcore')) &&
	) {
	}
	if (
		(nameNormalized.trim() === 'metal heart' ||
			homeLower.includes('metalheartradio.com')) &&
	) {
	}
	if (
		(nameNormalized.trim() === 'metal heads' ||
			homeLower.includes('metalheads.com.br')) &&
	) {
	}
	if (
		(nameNormalized.trim() === 'stone radio' ||
			homeLower.includes('stoneradio.gr')) &&
		!failedLogoUrls.has('assets/stations/stone_radio.png')
	) {
		return 'assets/stations/stone_radio.png'
	}
	if (
		(nameNormalized.trim() === 'kukuruz' ||
			homeLower.includes('kukuruz')) &&
		!failedLogoUrls.has('assets/stations/kukuruz.png')
	) {
		return 'assets/stations/kukuruz.png'
	}
	if (
		(nameNormalized.trim() === 'metaradio' ||
			homeLower.includes('metaradio')) &&
		!failedLogoUrls.has('assets/stations/metaradio.png')
	) {
		return 'assets/stations/metaradio.png'
	}
	if (
		nameNormalized.trim() === 'the outlaw' &&
		!failedLogoUrls.has('assets/stations/the_outlaw.png')
	) {
		return 'assets/stations/the_outlaw.png'
	}
	if (
		nameNormalized.trim() === 'nfrs radio' &&
		!failedLogoUrls.has('assets/stations/nfrs_radio.jpg')
	) {
		return 'assets/stations/nfrs_radio.jpg'
	}
	if (
		nameNormalized.trim() === 'go country' &&
	) {
	}
	if (
		nameNormalized.trim() === 'absolute country' &&
	) {
	}
	if (
		(nameNormalized.trim() === 'lokum fm' ||
			homeLower.includes('lokumfm.com')) &&
		!failedLogoUrls.has('assets/stations/lokum_fm.jpg')
	) {
		return 'assets/stations/lokum_fm.jpg'
	}
	if (
		(nameNormalized.trim() === 'catradio' ||
			homeLower.includes('3cat.cat') ||
			homeLower.includes('ccma.cat/catradio')) &&
		!failedLogoUrls.has('assets/stations/catradio.png')
	) {
		return 'assets/stations/catradio.png'
	}
	if (
		(nameNormalized.trim() === 'country radio' ||
			homeLower.includes('countryradio.cz')) &&
	) {
	}
	if (
		(nameNormalized.trim() === '104 fm' ||
			homeLower.includes('radio104.com.br')) &&
		!failedLogoUrls.has('assets/stations/radio_104_fm.png')
	) {
		return 'assets/stations/radio_104_fm.png'
	}
	if (
		nameNormalized.trim() === 'dj baru' &&
		!failedLogoUrls.has('assets/stations/dj_baru.png')
	) {
		return 'assets/stations/dj_baru.png'
	}
	if (
		(nameNormalized.trim() === 'frisky' ||
			homeLower.includes('friskyradio.com')) &&
		!failedLogoUrls.has('assets/stations/frisky_radio.png')
	) {
		return 'assets/stations/frisky_radio.png'
	}
	if (
		(nameNormalized.trim() === 'heady' ||
			homeLower.includes('heady.fm')) &&
		!failedLogoUrls.has('assets/stations/heady_fm.png')
	) {
		return 'assets/stations/heady_fm.png'
	}
	if (
		(nameNormalized.trim() === 'radiob' ||
			homeLower.includes('radiob.cz')) &&
		!failedLogoUrls.has('assets/stations/radiob_cz.png')
	) {
		return 'assets/stations/radiob_cz.png'
	}
	if (
		(nameNormalized.trim() === 'classic 105' ||
			homeLower.includes('classic105.com')) &&
		!failedLogoUrls.has('assets/stations/classic_105.jpg')
	) {
		return 'assets/stations/classic_105.jpg'
	}
	if (
		(nameNormalized.trim() === 'virginradio' ||
			homeLower.includes('virginradio.ch')) &&
		!failedLogoUrls.has('assets/stations/virgin_radio_ch.jpg')
	) {
		return 'assets/stations/virgin_radio_ch.jpg'
	}
	if (
		(nameNormalized.trim() === 'drakkar' ||
			homeLower.includes('kamchatkalive.ru')) &&
		!failedLogoUrls.has('assets/stations/drakkar_house.png')
	) {
		return 'assets/stations/drakkar_house.png'
	}
	if (
		(nameNormalized.trim() === 'camara' ||
			homeLower.includes('camararadio.com')) &&
		!failedLogoUrls.has('assets/stations/camara_radio.png')
	) {
		return 'assets/stations/camara_radio.png'
	}
	if (
		(nameNormalized.trim() === 'knkx' ||
			homeLower.includes('knkx.org')) &&
		!failedLogoUrls.has('assets/stations/knkx.png')
	) {
		return 'assets/stations/knkx.png'
	}
	if (
		(nameNormalized.trim() === 'low aac 24 kbps' ||
			homeLower.includes('motoradio.online')) &&
		!failedLogoUrls.has('assets/stations/motoradio.png')
	) {
		return 'assets/stations/motoradio.png'
	}
	if (
		(nameNormalized.trim() === 'country station' ||
			homeLower.includes('country-station.com')) &&
	) {
	}
	if (
		(nameNormalized.trim() === 'howdy fm' ||
			homeLower.includes('howdyfm.com')) &&
		!failedLogoUrls.has('assets/stations/howdy_fm.png')
	) {
		return 'assets/stations/howdy_fm.png'
	}
	if (
		(['odtu', 'odtü', 'radyo odtu', 'radyo odtü'].includes(
			nameNormalized.trim(),
		) ||
			homeLower.includes('radyoodtu')) &&
		!failedLogoUrls.has('assets/stations/radyo_odtu.png')
	) {
		return 'assets/stations/radyo_odtu.png'
	}
	if (
		(nameNormalized.trim() === 'top latino' ||
			homeLower.includes('toplatino.net') ||
			homeLower.includes('toplatino.com')) &&
		!failedLogoUrls.has('assets/stations/top_latino.png')
	) {
		return 'assets/stations/top_latino.png'
	}
	if (
		(nameNormalized.trim() === 'top urbano' ||
			homeLower.includes('latina104.net/top-urbano')) &&
		!failedLogoUrls.has('assets/stations/top_urbano.png')
	) {
		return 'assets/stations/top_urbano.png'
	}
	if (
		(nameNormalized.trim() === 'la 100' ||
			homeLower.includes('la100.cienradios.com')) &&
		!failedLogoUrls.has('assets/stations/la_100_fm.png')
	) {
		return 'assets/stations/la_100_fm.png'
	}
	if (
		(nameNormalized.trim() === 'rtr 92' ||
			homeLower.includes('station_918_1795309137')) &&
		!failedLogoUrls.has('assets/stations/rtr92_rocktown.jpg')
	) {
		return 'assets/stations/rtr92_rocktown.jpg'
	}
	if (
		(nameLower.trim() === 'русский хит' ||
			homeLower.includes('fm-24.ru/web/russkij-xit')) &&
		!failedLogoUrls.has('assets/stations/russkiy_hit.png')
	) {
		return 'assets/stations/russkiy_hit.png'
	}
	if (
		(nameNormalized.trim() === 'deep fm' ||
			homeLower.includes('deep-fm.ru')) &&
	) {
	}
	if (
		(nameNormalized.trim() === 'ta radio' ||
			homeLower.includes('taradio.ch')) &&
		!failedLogoUrls.has('assets/stations/ta_radio.png')
	) {
		return 'assets/stations/ta_radio.png'
	}
	if (
		nameNormalized.trim() === 'soundz' &&
		!failedLogoUrls.has('assets/stations/soundz_radio.png')
	) {
		return 'assets/stations/soundz_radio.png'
	}
	if (
		(nameNormalized.trim() === 'mai fm' ||
			homeLower.includes('maifm.co.nz')) &&
		!failedLogoUrls.has('assets/stations/mai_fm.png')
	) {
		return 'assets/stations/mai_fm.png'
	}
	if (
		nameNormalized.trim() === 'sombr' &&
		!failedLogoUrls.has('assets/stations/sombr_radio.png')
	) {
		return 'assets/stations/sombr_radio.png'
	}
	if (
		nameNormalized.trim() === 'saravadio' &&
		!failedLogoUrls.has('assets/stations/saravadio.png')
	) {
		return 'assets/stations/saravadio.png'
	}
	if (
		(nameNormalized.trim() === 'roots radio' ||
			homeLower.includes('rootsradio')) &&
		!failedLogoUrls.has('assets/stations/roots_radio.png')
	) {
		return 'assets/stations/roots_radio.png'
	}
	if (
		(nameNormalized.trim() === 'b104.7' ||
			homeLower.includes('b1047.com')) &&
		!failedLogoUrls.has('assets/stations/b1047_wbbs.png')
	) {
		return 'assets/stations/b1047_wbbs.png'
	}
	if (
		nameNormalized.trim() === '96.9 the kat' &&
		!failedLogoUrls.has('assets/stations/969_the_kat.png')
	) {
		return 'assets/stations/969_the_kat.png'
	}
	if (
		(nameNormalized.trim() === 'stylz fm' ||
			homeLower.includes('stylzfm')) &&
		!failedLogoUrls.has('assets/stations/stylz_fm.png')
	) {
		return 'assets/stations/stylz_fm.png'
	}
	if (
		(nameNormCollapsed === 'alianca fm' ||
			homeLower.includes('aliancaradiofm.com.br')) &&
		!failedLogoUrls.has('assets/stations/alianca_fm.png')
	) {
		return 'assets/stations/alianca_fm.png'
	}
	if (
		(nameNormCollapsed === 'fieramix' ||
			homeLower.includes('fieramix.com')) &&
		!failedLogoUrls.has('assets/stations/fieramix_radio.png')
	) {
		return 'assets/stations/fieramix_radio.png'
	}
	if (
		(nameNormCollapsed === 'yxy 105.7' ||
			homeLower.includes('miradio.com.sv')) &&
		!failedLogoUrls.has('assets/stations/yxy_1057.png')
	) {
		return 'assets/stations/yxy_1057.png'
	}
	if (
		nameNormCollapsed === 'autodj' &&
		!failedLogoUrls.has('assets/stations/autodj_radio.png')
	) {
		return 'assets/stations/autodj_radio.png'
	}
	if (
		(nameNormCollapsed === 'dumdum' ||
			homeLower.includes('dumdumrepublic.com')) &&
		!failedLogoUrls.has('assets/stations/dumdum_radio.png')
	) {
		return 'assets/stations/dumdum_radio.png'
	}
	if (
		(nameNormCollapsed === 'rock 957' ||
			homeLower.includes('rock957.com')) &&
		!failedLogoUrls.has('assets/stations/rock_957.png')
	) {
		return 'assets/stations/rock_957.png'
	}
	if (
		(nameNormCollapsed === 'the pit | nts' ||
			homeLower.includes('nts.live/infinite-mixtapes/the-pit')) &&
		!failedLogoUrls.has('assets/stations/the_pit_nts.png')
	) {
		return 'assets/stations/the_pit_nts.png'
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
				// Direct loading on Android Cordova (cleartext traffic permitted in config.xml)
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
function isTransparentStationLogo(iconUrl, station) {
	if (!iconUrl) return false
	const strUrl = String(iconUrl).toLowerCase()
	const strName = (station?.name || '').toLowerCase()

	// Станции, явно указанные пользователем
	if (strName.includes('dance wave') || strName.includes('fun radio')) return true
	if (strUrl.includes('dancewave') || strUrl.includes('dw_logo') || strUrl.includes('fun_radio')) return true

	// Векторные SVG логотипы с прозрачной канвой
	if (
		strUrl.includes('loca_fm_urban.svg') ||
		strUrl.includes('tes3enat_fm.svg') ||
		strUrl.includes('qadeem_fm.svg') ||
		strUrl.includes('christmas_kids_109.svg') ||
		strUrl.includes('bldi_fm.svg') ||
		strUrl.includes('fayroz.svg') ||
		strUrl.includes('caltexmusic.svg') ||
		strUrl.includes('melody_radio_telugu.svg') ||
		strUrl.includes('salsa_dominicana.svg') ||
		strUrl.includes('classic_odyssey.svg') ||
		strUrl.includes('brown_noise.svg') ||
		strUrl.includes('delicious_beach.svg') ||
		strUrl.includes('asmaaxx_mx2.svg') ||
		strUrl.includes('977_the_mix.svg') ||
		strUrl.includes('legendy_fm.svg') ||
		strUrl.includes('west_coast_gfunk.svg') ||
		strUrl.includes('rijan_archer_365.svg') ||
		strUrl.includes('radio_31_2000s.svg') ||
		strUrl.includes('radio_zig_zag.svg') ||
		strUrl.includes('uganda_djs.svg') ||
		strUrl.includes('knac_pure_rock.svg') ||
		strUrl.includes('espiritu_rock.svg') ||
		strUrl.includes('metal_heads.svg') ||
		strUrl.includes('radionica.svg') ||
		strUrl.includes('radio_student_1005.svg') ||
		strUrl.includes('antena_uno.svg') ||
		strUrl.includes('conquista_fm.svg') ||
		strUrl.includes('nashville_fm.svg') ||
		strUrl.includes('country_977.svg')
	)
		return false
	if (strUrl.endsWith('.svg') || strUrl.includes('.svg?') || strUrl.includes('image/svg+xml')) return true

	// Станции с прозрачными логотипами из локальной библиотеки assets/stations
	const transparentFiles = [
		'dancewave.png',
		'dw_logo.png',
		'fun_radio.svg',
		'bassdrive.png',
		'country_108.png',
		'country_bluegrass.png',
		'country_cat1053.png',
		'country_cz.png',
		'country_hpr.png',
		'country_kiss.png',
		'country_kora.png',
		'country_max1049.png',
		'country_outlaw.png',
		'jungleplanet.png',
		'nr1dnb.png',
		'nujungle.png',
		'flexfm.png',
		'ukbass.png',
		'rec_dnbhits.png',
		'rec_jungle.png',
		'rec_liquidfunk.png',
		'rec_neurofunk.png',
		'rec_piratestation.png',
		'skyplus.png',
		'radio_navahang.png',
	]
	return transparentFiles.some(f => strUrl.includes(f))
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
		POP: ['#f43f5e', '#ec4899', '#fb7185'],
		DANCE: ['#06b6d4', '#3b82f6', '#00f0ff'],
		ROCK: ['#ea580c', '#b91c1c', '#f97316'],
		TECHNO: ['#10b981', '#047857', '#34d399'],
		HOUSE: ['#8b5cf6', '#6d28d9', '#a78bfa'],
		DEEPHOUSE: ['#6366f1', '#4338ca', '#818cf8'],
		TRANCE: ['#3b82f6', '#1d4ed8', '#60a5fa'],
		PSYTRANCE: ['#a855f7', '#7e22ce', '#c084fc'],
		DNB: ['#f59e0b', '#d97706', '#fbbf24'],
		PHONK: ['#e11d48', '#881337', '#fb7185'],
		SYNTHWAVE: ['#ec4899', '#8b5cf6', '#f472b6'],
		LOFI: ['#14b8a6', '#0f766e', '#2dd4bf'],
		AMBIENT: ['#0ea5e9', '#0284c7', '#38bdf8'],
		CHILLOUT: ['#38bdf8', '#0369a1', '#7dd3fc'],
		JAZZ: ['#d97706', '#92400e', '#fcd34d'],
		BLUES: ['#2563eb', '#1e40af', '#60a5fa'],
		CLASSICAL: ['#eab308', '#a16207', '#fef08a'],
		RETRO: ['#f43f5e', '#ea580c', '#fda4af'],
		RAP: ['#ef4444', '#991b1b', '#fca5a5'],
		RNB: ['#d946ef', '#a21caf', '#e879f9'],
		METAL: ['#475569', '#1e293b', '#94a3b8'],
		INDIE: ['#84cc16', '#4d7c0f', '#a3e635'],
		REGGAE: ['#22c55e', '#15803d', '#86efac'],
		LATIN: ['#f97316', '#c2410c', '#fed7aa'],
		COUNTRY: ['#b45309', '#78350f', '#fde68a'],
		RUSSIAN: ['#2563eb', '#dc2626', '#ffffff'],
		DEFAULT: ['#2546e6', '#00f0ff', '#38bdf8'],
	}

	const safeGenre = (genreKey || '').toUpperCase()
	const defaultList = [
		['#2546e6', '#00f0ff', '#38bdf8'],
		['#ff00ff', '#2546e6', '#c084fc'],
		['#f97316', '#ff00ff', '#fb7185'],
		['#22c55e', '#00f0ff', '#4ade80'],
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

	const bgStop1 = isDark ? '#1c1f2e' : '#ffffff'
	const bgStop2 = isDark ? '#0f111a' : '#f1f5f9'
	const bgStop3 = isDark ? '#07090e' : '#e2e8f0'
	const grooveColor1 = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)'
	const grooveColor2 = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.05)'
	const grooveColor3 = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.06)'
	const centerHoleFill = isDark ? '#0b0d14' : '#ffffff'
	const centerHoleStroke = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(15,23,42,0.3)'

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs><radialGradient id="vinylBg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${bgStop1}"/><stop offset="70%" stop-color="${bgStop2}"/><stop offset="100%" stop-color="${bgStop3}"/></radialGradient><linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient><linearGradient id="centerGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.95"/><stop offset="100%" stop-color="${c2}" stop-opacity="0.95"/></linearGradient></defs><rect width="400" height="400" rx="32" fill="url(#vinylBg)"/><circle cx="200" cy="200" r="186" fill="none" stroke="url(#glowGrad)" stroke-width="2" stroke-opacity="0.4"/><circle cx="200" cy="200" r="162" fill="none" stroke="${grooveColor1}" stroke-width="1.5"/><circle cx="200" cy="200" r="140" fill="none" stroke="${grooveColor2}" stroke-width="1.5"/><circle cx="200" cy="200" r="120" fill="none" stroke="${grooveColor3}" stroke-width="1.5"/><circle cx="200" cy="200" r="100" fill="none" stroke="${grooveColor2}" stroke-width="1.5"/><circle cx="200" cy="200" r="76" fill="url(#centerGrad)"/><circle cx="200" cy="200" r="74" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><text x="200" y="210" dominant-baseline="middle" text-anchor="middle" font-family="'Segoe UI', Roboto, Ubuntu, sans-serif" font-size="52" font-weight="800" fill="#ffffff" letter-spacing="1">${initials}</text><circle cx="200" cy="200" r="11" fill="${centerHoleFill}" stroke="${centerHoleStroke}" stroke-width="2"/></svg>`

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

window.addEventListener('resize', resizeCanvas)
if (window.ResizeObserver && moodBanner) {
	try {
		const ro = new ResizeObserver(() => {
			resizeCanvas()
		})
		ro.observe(moodBanner)
	} catch (e) {}
}
resizeCanvas()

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
			filter.Q.value = 1.0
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

function renderAudioFrame(timestamp) {
	if (!isPlaying || !analyser || document.hidden) return
	animationFrameId = requestAnimationFrame(renderAudioFrame)
	const elapsed = timestamp - lastFrameTime
	if (elapsed < fpsInterval) return
	lastFrameTime = timestamp - (elapsed % fpsInterval)
	const w = canvasLogicalWidth
	const h = canvasLogicalHeight
	if (w <= 0 || h <= 0) return

	ctx.clearRect(0, 0, w, h)
	analyser.getByteFrequencyData(dataArray)
	const totalBars = 26
	const gap = 3
	const barWidth = Math.max(1, (w - (totalBars - 1) * gap) / totalBars)
	const usableDataLength = Math.floor(dataArray.length * 0.75)

	ctx.fillStyle = getVisualizerGradient(h)
	ctx.beginPath()
	for (let i = 0; i < totalBars; i++) {
		const index = Math.floor((i / totalBars) * usableDataLength)
		let value = dataArray[index] || 0
		if (i > totalBars * 0.7 && value < 40) {
			value = (dataArray[index - 2] || 0) * 0.5
		}
		const scaleValue = Math.max(0.08, value / 255)
		const barHeight = Math.max(2, h * scaleValue)
		const x = i * (barWidth + gap)
		const y = h - barHeight
		ctx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0])
	}
	ctx.fill()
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

function filterStationsData(data) {
	return data
		.filter(station => {
			const name = station.name?.trim()
			if (!name) return false
			const lowerName = name.toLowerCase()

			// Exclude overly long promotional spam names
			if (
				lowerName.length > 70 &&
				(lowerName.includes('tiktok') ||
					lowerName.includes('top 100') ||
					lowerName.includes('dj mix') ||
					lowerName.includes('party & clubbing') ||
					lowerName.includes('deejay remixe') ||
					lowerName.includes('trending chartmusic'))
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
		currentStationsList = sortStations(genresCache[genre], currentSortMode)
		renderPlaylist(currentStationsList, genre.toUpperCase(), false)
		resetPlaylistScroll()
		syncCurrentStationIndex()
		loader.classList.add('hidden')
		return
	}

	// 2. Быстрый рендер из localStorage (мгновенный запуск без ожидания сети)
	try {
		const localSaved = localStorage.getItem(`vibe_cache_${genre}`)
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
				genresCache[genre] = cleaned
				currentStationsList = sortStations(cleaned, currentSortMode)
				renderPlaylist(currentStationsList, genre.toUpperCase(), false)
				resetPlaylistScroll()
				syncCurrentStationIndex()
				loader.classList.add('hidden')
			}
		}
	} catch (e) {}

	const genreConfigs = {
		pop: { tags: ['pop', 'top40', 'hits'], limit: 120 },
		dance: { tags: ['dance', 'club', 'edm', 'electronic'], limit: 120 },
		rock: { tags: ['rock', 'classic rock', 'hard rock'], limit: 120 },
		techno: { tags: ['techno', 'minimal techno', 'dark techno'], limit: 120 },
		house: { tags: ['house', 'tech house', 'electro house'], limit: 120 },
		trance: {
			tags: [
				'trance',
				'vocal trance',
				'uplifting trance',
				'progressive trance',
			],
			limit: 120,
		},
		dnb: {
			tags: [
				'drum and bass',
				'dnb',
				'jungle',
				'liquid dnb',
				'neurofunk',
				'liquid funk',
			],
			limit: 150,
		},
		lofi: { tags: ['lofi', 'chillhop', 'lo-fi'], limit: 120 },
		ambient: {
			tags: ['ambient', 'drone', 'meditation', 'soundtrack'],
			limit: 120,
		},
		classical: {
			tags: ['classical', 'symphony', 'baroque', 'opera'],
			limit: 120,
		},
		russian: { tags: ['russian'], countryCode: 'RU', limit: 150 },
	}

	try {
		let apiStations = []
		if (genre === 'russian') {
			try {
				const ruGeo = await fetchFromFastestMirror(
					'/json/stations/bycountrycodeexact/RU?limit=120&order=clickcount&reverse=true&https=true&hidebroken=true',
				)
				if (ruGeo) apiStations.push(...ruGeo)
			} catch (e) {
				console.warn(
					'Не удалось загрузить станции по countrycode RU:',
					e.message,
				)
			}
			try {
				const ruTag = await fetchFromFastestMirror(
					'/json/stations/bytag/russian?limit=60&order=clickcount&reverse=true&https=true&hidebroken=true',
				)
				if (ruTag) apiStations.push(...ruTag)
			} catch (e) {
				console.warn('Не удалось загрузить станции по тегу russian:', e.message)
			}
		} else if (genre === 'dnb') {
			const dnbTags = [
				'drum and bass',
				'dnb',
				'jungle',
				'liquid dnb',
				'neurofunk',
				'liquid funk',
			]
			const tagQueries = dnbTags.map(tag =>
				fetchFromFastestMirror(
					`/json/stations/bytag/${encodeURIComponent(tag)}?limit=60&order=clickcount&reverse=true&https=true&hidebroken=true`,
				).catch(() => null),
			)
			const tagResults = await Promise.all(tagQueries)
			for (const sub of tagResults) {
				if (sub && Array.isArray(sub)) apiStations.push(...sub)
			}
		} else {
			const config = genreConfigs[genre] || { tags: [genre], limit: 120 }
			const primaryTag = config.tags[0]
			const endpoint = `/json/stations/bytag/${encodeURIComponent(primaryTag)}?limit=${config.limit}&order=clickcount&reverse=true&https=true&hidebroken=true`
			try {
				const primaryData = await fetchFromFastestMirror(endpoint)
				if (primaryData && Array.isArray(primaryData)) apiStations.push(...primaryData)
			} catch (e) {}

			if (apiStations.length < 80 && config.tags.length > 1) {
				const secondaryQueries = config.tags.slice(1, 3).map(tag =>
					fetchFromFastestMirror(
						`/json/stations/bytag/${encodeURIComponent(tag)}?limit=60&order=clickcount&reverse=true&https=true&hidebroken=true`,
					).catch(() => null),
				)
				const secondaryResults = await Promise.all(secondaryQueries)
				for (const sub of secondaryResults) {
					if (sub && Array.isArray(sub)) apiStations.push(...sub)
				}
			}
		}

		if (currentLoadGenre !== genre) return

		let filtered = filterStationsData(apiStations)

		// Дедупликация станций по stationuuid и url_resolved
		const seenIds = new Set()
		const uniqueStations = []
		for (const st of filtered) {
			const id = st.stationuuid || st.url_resolved
			if (!seenIds.has(id)) {
				seenIds.add(id)
				uniqueStations.push(st)
			}
		}

		if (genre === 'russian') {
			const customNamesLower = customRussianStations.map(c =>
				c.name.toLowerCase(),
			)
			const uniqueApiStations = uniqueStations.filter(
				s =>
					!isExcludedStation(s) &&
					!customNamesLower.some(
						cn =>
							s.name.toLowerCase().includes(cn) ||
							cn.includes(s.name.toLowerCase()),
					),
			)
			currentStationsList = [...customRussianStations, ...uniqueApiStations].filter(
				s => !isExcludedStation(s),
			)
		} else if (genre === 'techno') {
			const customNamesLower = customTechnoStations.map(c =>
				c.name.toLowerCase(),
			)
			const filteredApiStations = uniqueStations.filter(s => {
				const lowerName = (s.name || '').toLowerCase()
				if (
					customNamesLower.some(
						cn => lowerName.includes(cn) || cn.includes(lowerName),
					)
				)
					return false

				// Фильтрация не-техно станций, попадающих по спам-тегам
				if (lowerName.includes('deep house') || lowerName.includes('deephouse'))
					return false
				if (
					lowerName.includes('lounge') ||
					lowerName.includes('beach club') ||
					lowerName.includes('chillout') ||
					lowerName.includes('ambient')
				)
					return false
				if (
					lowerName.includes('handsup') ||
					lowerName.includes('reggaeton') ||
					lowerName.includes('schlager') ||
					lowerName.includes('hiphop') ||
					lowerName.includes('hip hop')
				)
					return false
				return true
			})
			currentStationsList = [...customTechnoStations, ...filteredApiStations]
		} else if (genre === 'dnb') {
			const customNamesLower = customDnbStations.map(c =>
				c.name.toLowerCase(),
			)
			const filteredApiStations = uniqueStations.filter(s => {
				const lowerName = (s.name || '').toLowerCase()
				if (
					customNamesLower.some(
						cn => lowerName.includes(cn) || cn.includes(lowerName),
					)
				)
					return false

				// Фильтрация не-dnb станций, случайно попавших в выдачу по широким тегам
				if (
					lowerName.includes('techno') &&
					!lowerName.includes('dnb') &&
					!lowerName.includes('drum')
				)
					return false
				if (
					lowerName.includes('schlager') ||
					lowerName.includes('reggaeton') ||
					lowerName.includes('bachata') ||
					lowerName.includes('ambient relaxation')
				)
					return false
				return true
			})
			currentStationsList = [...customDnbStations, ...filteredApiStations]
		} else if (genre === 'pop') {
			currentStationsList = uniqueStations.filter(s => {
				if (isExcludedStation(s)) return false
				const lower = (s.name || '').toLowerCase()
				return !(
					lower.includes('ретро fm') ||
					lower.includes('ретро фм') ||
					lower.includes('retro fm') ||
					lower.includes('ваня') ||
					lower.includes('vanya') ||
					lower.includes('free fm bombay') ||
					s.stationuuid === '8712fca3-870c-4dfb-8d5b-c01095aa6e98'
				)
			})
			// Гарантируем присутствие топ поп-станций
			if (fallbackGenreStations.pop) {
				const existingUuids = new Set(
					currentStationsList.map(s => s.stationuuid),
				)
				const missingFallbacks = fallbackGenreStations.pop.filter(
					f => !existingUuids.has(f.stationuuid) && !isExcludedStation(f),
				)
				currentStationsList = [...missingFallbacks, ...currentStationsList]
			}
		} else {
			currentStationsList = uniqueStations.filter(s => !isExcludedStation(s))
			if (fallbackGenreStations[genre]) {
				const existingUuids = new Set(
					currentStationsList.map(s => s.stationuuid),
				)
				const missingFallbacks = fallbackGenreStations[genre].filter(
					f => !existingUuids.has(f.stationuuid) && !isExcludedStation(f),
				)
				currentStationsList = [...missingFallbacks, ...currentStationsList]
			}
		}

		currentStationsList = currentStationsList.filter(s => !isExcludedStation(s))

		// Гарантия непустого списка даже при пустом ответе API
		if (currentStationsList.length === 0) {
			if (genre === 'russian') {
				currentStationsList = [...customRussianStations]
			} else if (genre === 'techno') {
				currentStationsList = [...customTechnoStations]
			} else if (genre === 'dnb') {
				currentStationsList = [...customDnbStations]
			} else if (fallbackGenreStations[genre]) {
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
					`vibe_cache_${genre}`,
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
				const saved = localStorage.getItem(`vibe_cache_${genre}`)
				if (saved) fallbackList = JSON.parse(saved)
			} catch (e) {}
		}
		if (Array.isArray(fallbackList)) {
			fallbackList = fallbackList.filter(s => !isExcludedStation(s))
		}

		// 2. Если кэша нет, берем встроенные проверенные станции
		if (!fallbackList || fallbackList.length === 0) {
			if (genre === 'russian') {
				fallbackList = customRussianStations
			} else if (genre === 'techno') {
				fallbackList = customTechnoStations
			} else if (genre === 'dnb') {
				fallbackList = customDnbStations
			} else if (fallbackGenreStations[genre]) {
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
					: customRussianStations && customRussianStations.length > 0
						? [...customRussianStations]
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
	const items = playlist.querySelectorAll('li')
	items.forEach(li => li.classList.remove('active-station'))
	if (currentActiveStation) {
		const currentLi = playlist.querySelector(
			`li[data-uuid="${currentActiveStation.stationuuid}"]`,
		)
		if (currentLi) currentLi.classList.add('active-station')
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
	clearStallRecoveryTimer()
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
			userPausedManually ||
			!isPlaying
		) {
			return
		}
		if (audio.paused || audio.readyState < 3) {
			if (capturedUrl && !capturedStation._retriedStall) {
				capturedStation._retriedStall = true
				isSwitching = true
				streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-loading'
				bannerStatus.innerText = 'Loading...'
				audio.src = capturedUrl
				scheduleAutoSwitch(
					capturedSelectionId,
					capturedStation._triedProxy ? 14000 : 10000,
				)
				playAudio(capturedSelectionId)
			} else {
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
	bannerStatus.innerText = 'Loading...'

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
		? 'fa-solid fa-star heart-icon liked'
		: 'fa-regular fa-star heart-icon'
}

function shareStream() {
	if (!currentActiveStation) return
	const shareIcon = bannerShareBtn.querySelector('i')
	const activeTab = document.querySelector('.tab-btn.active')
	const currentGenre = activeTab ? activeTab.getAttribute('data-genre') : 'pop'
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
		bannerStatus.innerText = 'Unavailable'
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
			bannerStatus.innerText = 'Loading...'
			scheduleAutoSwitch(selectionId, 14000)
			audio.src = proxyUrl
			playAudio(selectionId)
			return
		}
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
	if (!isPlaying) return
	streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-loading'
	bannerStatus.innerText = 'Buffering...'
	scheduleStallRecovery(9000)
}

function updateUIState(playing) {
	updateFlashingDots(playing)
	if (playing) {
		clearPlaybackTimers()
		streamStatusIcon.style.color = ''
		miniPlayBtn.querySelector('i').className = 'fa-solid fa-pause'
		mainPlayBtn.className = 'fa-solid fa-pause main-play-icon'
		bannerPlayIcon.className = 'fa-solid fa-pause'
		streamStatusIcon.className = 'fa-solid fa-wifi stream-icon-good'

		if (currentActiveStation) {
			moodBanner.classList.add('playing-mode')
			bannerStatus.innerText = 'Now Playing'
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
				bannerStatus.innerText !== 'Unavailable' &&
				bannerStatus.innerText !== 'Loading...' &&
				bannerStatus.innerText !== 'Buffering...'
			) {
				bannerStatus.innerText = 'Paused'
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
		bannerStatus.innerText = 'Loading...'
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
				if (bannerStatus) bannerStatus.innerText = 'Ready'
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
	if (bannerStatus.innerText === 'Loading...') {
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

function setSleepTimer(minutes) {
	if (sleepTimerInterval) clearInterval(sleepTimerInterval)
	if (sleepTimerTimeout) clearTimeout(sleepTimerTimeout)

	if (minutes === 0) {
		sleepTimeRemaining = 0
		timerBadge.classList.add('hidden')
		mainTimerBtn.classList.remove('active-timer')
		timerStatusText.innerText = 'Таймер не активен'
		audio.volume = userTargetVolume
		return
	}

	sleepTimeRemaining = minutes * 60
	timerBadge.classList.remove('hidden')
	timerBadge.innerText = minutes
	mainTimerBtn.classList.add('active-timer')
	updateTimerStatusText()

	sleepTimerInterval = setInterval(() => {
		sleepTimeRemaining--
		if (sleepTimeRemaining <= 0) {
			clearInterval(sleepTimerInterval)
			return
		}
		const minsLeft = Math.ceil(sleepTimeRemaining / 60)
		timerBadge.innerText = minsLeft
		updateTimerStatusText()
		if (sleepTimeRemaining <= 10 && sleepTimeRemaining > 0) {
			const fadeFactor = sleepTimeRemaining / 10
			audio.volume = userTargetVolume * fadeFactor
		}
	}, 1000)

	sleepTimerTimeout = setTimeout(() => {
		stopAudio()
		setSleepTimer(0)
		timerStatusText.innerText = 'Станция выключена таймером'
	}, sleepTimeRemaining * 1000)
}

function updateTimerStatusText() {
	const mins = Math.floor(sleepTimeRemaining / 60)
	const secs = sleepTimeRemaining % 60
	timerStatusText.innerText = `Осталось времени: ${mins}:${secs < 10 ? '0' + secs : secs}`
}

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
		e.target !== mainTimerBtn
	) {
		timerPopup.classList.add('hidden')
	}
	const eqPopup = document.getElementById('eq-popup')
	if (
		eqPopup &&
		!eqPopup.classList.contains('hidden') &&
		!eqPopup.contains(e.target) &&
		e.target !== mainEqBtn
	) {
		eqPopup.classList.add('hidden')
	}
})

timerOptionButtons.forEach(btn => {
	btn.addEventListener('click', e => {
		e.stopPropagation()
		const minutes = parseInt(btn.getAttribute('data-time'), 10)
		setSleepTimer(minutes)
		timerOptionButtons.forEach(b => b.classList.remove('selected'))
		if (minutes > 0) btn.classList.add('selected')
		animatePress(btn)
		setTimeout(() => timerPopup.classList.add('hidden'), 300)
	})
})

function createAndInjectEqPopup() {
	if (document.getElementById('eq-popup')) return
	const eqPopupDiv = document.createElement('div')
	eqPopupDiv.id = 'eq-popup'
	eqPopupDiv.className = 'timer-popup hidden'
	eqPopupDiv.style.bottom = '85px'
	eqPopupDiv.style.left = '20px'
	eqPopupDiv.style.right = '20px'
	eqPopupDiv.style.width = 'calc(100% - 40px)'

	let presetButtonsHtml = ''
	Object.keys(eqPresets).forEach(presetName => {
		presetButtonsHtml += `<button class="timer-opt-btn eq-preset-btn ${presetName === currentEqPreset ? 'selected' : ''}" data-preset="${presetName}">${presetName}</button>`
	})

	let slidersHtml = ''
	eqFrequencies.forEach((freq, idx) => {
		const label = freq >= 1000 ? `${freq / 1000}kHz` : `${freq}Hz`
		slidersHtml += `
      <div class="eq-slider-container" style="display: flex; flex-direction: column; align-items: center; flex: 1; gap: 6px;">
        <span style="font-size: 10px; opacity: 0.6; font-family: monospace;">${label}</span>
        <input type="range" class="eq-band-slider" data-index="${idx}" min="-10" max="10" step="1" value="0" 
          style="writing-mode: vertical-lr; direction: rtl; width: 12px; height: 90px; -webkit-appearance: slider-vertical; background: #cbd5e1; cursor: pointer;">
        <span class="eq-val-label" data-index="${idx}" style="font-size: 10px; color: var(--primary); font-family: monospace;">0dB</span>
      </div>
    `
	})

	eqPopupDiv.innerHTML = `
    <div class="timer-popup-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
      <span id="eq-status-text" style="font-weight: 600; font-size: 14px;">Эквалайзер: ${currentEqPreset}</span>
      <button id="close-eq-popup" style="background: none; border: none; color: inherit; cursor: pointer; padding: 4px; font-size: 14px;"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div class="eq-presets-grid" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-bottom: 16px;">
      ${presetButtonsHtml}
    </div>
    <div class="eq-sliders-wrapper" style="display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.2); padding: 12px 6px; border-radius: 8px; gap: 4px;">
      ${slidersHtml}
    </div>
  `

	timerPopup.parentNode.insertBefore(eqPopupDiv, timerPopup.nextSibling)

	document.getElementById('close-eq-popup').addEventListener('click', e => {
		e.stopPropagation()
		eqPopupDiv.classList.add('hidden')
		animatePress(e.currentTarget)
	})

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
			if (labels[idx]) labels[idx].innerText = `${val > 0 ? '+' : ''}${val}dB`
			currentEqPreset = 'Custom'
			document.getElementById('eq-status-text').innerText = `Эквалайзер: Custom`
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
		popup.querySelectorAll('.eq-preset-btn').forEach(b => {
			b.classList.toggle(
				'selected',
				b.getAttribute('data-preset') === presetName,
			)
		})
	}

	const gains = eqPresets[presetName] || [0, 0, 0, 0, 0]
	gains.forEach((gainVal, idx) => {
		if (eqFilters[idx]) eqFilters[idx].gain.value = gainVal
		if (popup) {
			const slider = popup.querySelector(`.eq-band-slider[data-index="${idx}"]`)
			const label = popup.querySelector(`.eq-val-label[data-index="${idx}"]`)
			if (slider) slider.value = gainVal
			if (label) label.innerText = `${gainVal > 0 ? '+' : ''}${gainVal}dB`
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
			gains.forEach((g, idx) => {
				if (eqFilters[idx]) eqFilters[idx].gain.value = g
			})
		} else if (currentEqPreset !== 'Flat') {
			setEqPreset(currentEqPreset)
		}
		updateEqButtonState()
	} catch (e) {
		console.warn('Ошибка восстановления настроек эквалайзера:', e)
	}
}

function syncEqPopupUIElements() {
	const popup = document.getElementById('eq-popup')
	if (!popup) return
	popup.querySelector('#eq-status-text').innerText =
		`Эквалайзер: ${currentEqPreset}`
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
		if (label) label.innerText = `${gainVal > 0 ? '+' : ''}${gainVal}dB`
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
	toggleLike()
	animatePress(mainHeartBtn)
})

bannerShareBtn.addEventListener('click', e => {
	e.stopPropagation()
	shareStream()
	animatePress(e.currentTarget)
})

mainNextBtn.addEventListener('click', e => {
	playNextStation()
	animatePress(e.currentTarget)
})

mainPrevBtn.addEventListener('click', e => {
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
	volumeLabel.innerText = `Громкость: ${Math.round(val * 100)}%`
	updateSliderBackground(val)
	if (sleepTimeRemaining > 10) audio.volume = userTargetVolume
})

function updateSliderBackground(val) {
	const percentage = val * 100
	const isDark = document.body.classList.contains('dark-mode')
	const activeColor = isDark ? '#00f0ff' : '#2546e6'
	const trackColor = isDark ? '#1e293b' : 'rgba(15, 23, 42, 0.16)'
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
	isSwitching = false
	isPlaying = true
	pausedAtTimestamp = 0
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
const targetGenre = urlParams.get('genre') || 'pop'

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
							? (activeTab.getAttribute('data-genre') || 'pop').toUpperCase()
							: 'POP'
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
	renderTopLiveStations(customRussianStations)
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
const SPLASH_MIN_DURATION_MS = 2400
let splashHideScheduled = false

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
