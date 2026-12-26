import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Coins,
  FileText,
  GraduationCap,
  Grid2X2,
  HandCoins,
  Handshake,
  Home,
  Landmark,
  ListChecks,
  Lock,
  MapPin,
  Megaphone,
  X,
  Mic,
  MoreHorizontal,
  Package,
  Send,
  Square,
  Phone,
  Receipt,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Sprout,
  User,
  UserPlus,
  Users,
  Wallet,
  Warehouse,
  Wheat,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react'
import {
  BrandName,
  Choice,
  Keypad,
  Notice,
  Primary,
  Secondary,
  ThemeToggleContext,
  TopBar,
  formatDate,
  money,
  todayISO,
} from './ui.jsx'
import AdminDashboard from './AdminDashboard.jsx'
import { APP_LANGUAGES, LanguageContext, copy, itemLabel, languageName, useLanguage } from './copy.js'

const STORAGE_KEY = 'captr-ui-prototype-v1'
const DEMO_CODE = '123456'
const DEMO_PHONE = '0240000000'
const DEMO_PIN = '2580'

async function hashPin(pin, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${pin}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function openingScreen(state) {
  if (state.signedIn && state.registered && (state.pinHash || state.pin)) return 'home'
  return 'welcome'
}

function phoneDigits(value) {
  return String(value || '').replace(/\D/g, '')
}

function isFullPhone(value) {
  const digits = phoneDigits(value)
  return digits.length >= 9 && digits.length <= 15
}

const SERVICE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'finance', label: 'Money' },
  { id: 'inputs', label: 'Supplies' },
  { id: 'equipment', label: 'Machines' },
]

const SERVICES = [
  { id: 'loan', filter: 'finance', title: 'Loans', subtitle: 'Ask about money for your farm or business', requestTitle: 'A loan', requestSubtitle: 'Ask about money for your farm or business', icon: HandCoins, detail: 'You can ask a lender about a loan. Asking does not mean the loan is approved. The lender decides.' },
  { id: 'tractor', filter: 'equipment', title: 'Tractor help', subtitle: 'Ploughing and preparing the land', requestTitle: 'Tractor help', requestSubtitle: 'Ask for ploughing or land preparation', icon: Wrench, detail: 'You can ask for tractor help, such as ploughing or preparing the land. A partner says whether the help is available.' },
  { id: 'inputs', filter: 'inputs', title: 'Supplies', subtitle: 'Seeds, fertilizer, feed and other supplies', requestTitle: 'Supplies', requestSubtitle: 'Ask for seeds, fertilizer, feed or supplies', icon: Sprout, detail: 'You can ask for farm or business supplies. A partner says what is available and the price before anything is agreed.' },
  { id: 'insurance', filter: 'finance', title: 'Insurance', subtitle: 'Ask about cover for crops or your business', requestTitle: 'Insurance', requestSubtitle: 'Ask about cover for crops or your business', icon: ShieldCheck, detail: 'You can ask about cover for crops or your business. A partner explains the cover. Asking does not start a policy.' },
]

const REQUEST_TYPES = [
  ...SERVICES.map((item) => ({ id: item.id, title: item.requestTitle, subtitle: item.requestSubtitle, icon: item.icon })),
  { id: 'other', title: 'Something else', subtitle: 'Storage, training, or another kind of help', icon: CircleHelp },
]

const BUSINESS_TYPES = [
  { id: 'farmer', title: 'I am a farmer', subtitle: 'I grow crops or raise animals', icon: Sprout },
  { id: 'trader', title: 'I buy and sell goods', subtitle: 'Trader or shop owner', icon: ShoppingBasket },
  { id: 'service', title: 'I do work for people', subtitle: 'For example, carpentry or repairs', icon: Wrench },
  { id: 'other', title: 'Another kind of business', subtitle: 'I will describe it later', icon: Briefcase },
]

const CROPS = ['Maize', 'Cassava', 'Yam', 'Tomatoes', 'Rice', 'Something else']
const GOODS = ['Food items', 'Clothes', 'Household goods', 'Farm produce', 'Something else']
const SUPPLIES = ['Seeds', 'Fertilizer', 'Feed', 'Tools', 'Stock for sale', 'Transport', 'Something else']
const JOBS = ['Carpentry work', 'Repair work', 'Building work', 'Another job']

function sampleRecords() {
  return [
    {
      id: 'r1',
      type: 'sale',
      title: 'Sold maize',
      item: 'Maize',
      quantity: '3',
      unit: 'bags',
      amount: 900,
      payment: 'paid',
      person: 'Market buyer',
      date: todayISO(-1),
      sharing: 'private',
      source: 'You entered this',
    },
    {
      id: 'r2',
      type: 'purchase',
      title: 'Bought fertilizer',
      item: 'Fertilizer',
      quantity: '2',
      unit: 'bags',
      amount: 350,
      payment: 'paid',
      person: '',
      date: todayISO(-2),
      sharing: 'private',
      source: 'You entered this',
    },
    {
      id: 'r3',
      type: 'sale',
      title: 'Sold tomatoes',
      item: 'Tomatoes',
      quantity: '4',
      unit: 'baskets',
      amount: 200,
      payment: 'owed',
      person: 'Kofi',
      date: todayISO(-3),
      sharing: 'private',
      source: 'You entered this',
    },
    {
      id: 'r4',
      type: 'planted',
      title: 'Planted maize',
      item: 'Maize',
      quantity: '',
      unit: '',
      amount: null,
      payment: '',
      person: '',
      date: todayISO(-6),
      sharing: 'private',
      source: 'You entered this',
    },
  ]
}

const initialState = {
  registered: false,
  signedIn: false,
  phone: '',
  pin: '',
  pinHash: '',
  pinSalt: '',
  name: 'Ama',
  business: 'farmer',
  records: sampleRecords(),
  quietDays: [],
  profile: {
    personal: true,
    business: true,
    location: false,
    identity: false,
    photo: false,
    preferences: false,
  },
  profileDetails: {
    fullName: 'Ama Mensah',
    age: '52',
    town: '',
    years: '18',
    crop: 'Maize',
  },
  membership: 'none',
  leaderStatus: 'none',
  leaderGroup: '',
  sharing: 'private',
  attendance: '',
  invitations: '',
  joinRequests: [
    { id: 'j1', name: 'Yaw Boateng', status: 'waiting' },
    { id: 'j2', name: 'Akosua Frimpong', status: 'waiting' },
  ],
  leaderApplications: [
    { id: 'a1', name: 'Joseph Owusu', group: 'Afram Plains Farmers Group', area: 'Afram Plains', status: 'waiting' },
  ],
  helpRequests: [],
  serviceRequests: [],
  lessonsDone: [],
  surveyDone: false,
  visitDone: false,
  online: true,
  largeText: true,
  lightMode: true,
  language: 'English',
  challengeStart: todayISO(-4),
  wallet: {
    individual: 240,
    group: 80,
    goal: 500,
    checkedAt: '22 Dec 2026, 8:00 in the morning',
    duesStatus: 'due',
    loanStatus: 'repaying',
    loanRemaining: 450,
    loanRequest: '',
    history: [
      { id: 'w1', title: 'Money put in', amount: 100, date: todayISO(-2), status: 'Confirmed', kind: 'individual' },
      { id: 'w2', title: 'Money put in', amount: 140, date: todayISO(-8), status: 'Confirmed', kind: 'individual' },
      { id: 'w3', title: 'Group money put in', amount: 80, date: todayISO(-5), status: 'Confirmed', kind: 'group' },
      { id: 'w4', title: 'Loan repayment', amount: 50, date: todayISO(-4), status: 'Confirmed', kind: 'loan' },
    ],
    receipt: null,
  },
}

function emptyWallet() {
  return {
    individual: 0,
    group: 0,
    goal: 0,
    checkedAt: '',
    duesStatus: 'none',
    loanStatus: 'none',
    loanRemaining: 0,
    loanRequest: '',
    history: [],
    receipt: null,
  }
}

function walletState(data) {
  return data.wallet || initialState.wallet
}

function loanLeft(wallet) {
  if (!wallet || wallet.loanStatus === 'none') return 0
  if (typeof wallet.loanRemaining === 'number') return wallet.loanRemaining
  return 450
}

function freshOwnerState(current, phone, pinHash, pinSalt) {
  return {
    ...initialState,
    lightMode: current.lightMode,
    largeText: current.largeText,
    language: current.language || 'English',
    online: current.online,
    registered: true,
    signedIn: true,
    phone,
    pin: '',
    pinHash,
    pinSalt,
    name: '',
    business: 'farmer',
    records: [],
    quietDays: [],
    profile: {
      personal: false,
      business: false,
      location: false,
      identity: false,
      photo: false,
      preferences: false,
    },
    profileDetails: {
      fullName: '',
      age: '',
      town: '',
      years: '',
      crop: '',
    },
    membership: 'none',
    attendance: '',
    helpRequests: [],
    serviceRequests: [],
    lessonsDone: [],
    surveyDone: false,
    surveyAnswers: [],
    visitDone: false,
    meetings: [],
    sharing: 'private',
    wallet: emptyWallet(),
  }
}

function helloName(data) {
  const name = String(data.profileDetails?.fullName || data.name || '').trim()
  const hello = greeting(data.language)
  return name ? `${hello}, ${name.split(' ')[0]}` : hello
}

function aboutYouParts(data) {
  return [
    Boolean(data.profile?.personal && String(data.profileDetails?.fullName || data.name || '').trim()),
    Boolean(data.profile?.business),
    Boolean(data.profile?.location),
  ]
}

function nextAboutYou(data) {
  if (!aboutYouParts(data)[0]) return { id: 'personal', title: 'Add your name', detail: 'Home can greet you.' }
  if (!aboutYouParts(data)[1]) return { id: 'business', title: 'Add your work', detail: 'CAPTR can show the right choices.' }
  if (!aboutYouParts(data)[2]) return { id: 'location', title: 'Add your town', detail: 'Your records can show where you work.' }
  return null
}

function walletTitle(title) {
  const names = {
    'Added to individual savings': 'Money put in',
    'Added to my savings': 'Money put in',
    'Added to group savings': 'Group money put in',
    'Taken out of my savings': 'Money taken out',
    'Taken out of your savings': 'Money taken out',
    'Your own savings': 'Money I keep',
    'Your group savings': 'Group money',
    Savings: 'Money put in',
    'Loan repayment': 'Loan payment',
  }
  return names[title] || title
}

function walletStatus(status) {
  return status === 'Confirmed' ? 'Done' : status
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw)
    if (parsed.ghanaFarmerUi !== 1) {
      return { ...initialState, ...parsed, largeText: true, lightMode: true, language: parsed.language || 'English', ghanaFarmerUi: 1 }
    }
    return { ...initialState, ...parsed }
  } catch {
    return initialState
  }
}

function activityOptions(business, language = 'English') {
  const t = (key) => copy(language, key)
  const common = [
    { id: 'sale', title: business === 'service' ? 'I finished a job and got paid' : t('iSold'), subtitle: t('moneyCameIn'), icon: ArrowDownLeft },
    { id: 'purchase', title: t('iBought'), subtitle: t('boughtHint'), icon: ArrowUpRight },
  ]
  if (business === 'farmer') {
    common.push(
      { id: 'planted', title: t('iPlanted'), subtitle: t('plantedHint'), icon: Sprout },
      { id: 'harvested', title: t('iHarvested'), subtitle: t('harvestedHint'), icon: Wheat },
      { id: 'visited', title: t('iWorked'), subtitle: t('workedHint'), icon: MapPin },
    )
  }
  if (business === 'service') {
    common[0] = { id: 'sale', title: 'I completed a job', subtitle: 'Work done for a customer', icon: Briefcase }
    common[1] = { id: 'purchase', title: 'I bought materials', subtitle: 'Things used for the work', icon: Package }
  }
  common.push(
    { id: 'other', title: t('somethingElse'), subtitle: t('elseHint'), icon: MoreHorizontal },
    { id: 'none', title: t('nothingToday'), subtitle: t('nothingHint'), icon: CalendarDays },
  )
  return common
}

function typeTitle(type) {
  return {
    sale: 'Sale',
    purchase: 'Purchase or cost',
    planted: 'Planting',
    harvested: 'Harvest',
    visited: 'Farm work',
    other: 'Other activity',
  }[type] || 'Record'
}

function recordIcon(type) {
  return {
    sale: ArrowDownLeft,
    purchase: ArrowUpRight,
    planted: Sprout,
    harvested: Wheat,
    visited: MapPin,
    other: FileText,
  }[type] || FileText
}

function isSpeechHidden(element) {
  if (!(element instanceof Element)) return false
  if (element.closest('.topbar-end, .sr-only, .page-heading-dup')) return true
  const style = window.getComputedStyle(element)
  return style.display === 'none' || style.visibility === 'hidden'
}

function speechBlock(element) {
  return element.closest('button, a, p, h1, h2, h3, h4, li, label, .summary-box, .choice, .notice, .card, .quiet-status, .quiet-progress, .quiet-next, .chat-hello, .hint, .step, .field, .offline-line, .composer-hint, .topbar-heading, .error, .review-list, .record-row') || element
}

function collectPageText(root) {
  if (!root) return ''
  const parts = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement
      if (!parent || isSpeechHidden(parent)) return NodeFilter.FILTER_REJECT
      if (!String(node.textContent || '').trim()) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })
  while (walker.nextNode()) {
    const parent = walker.currentNode.parentElement
    const block = speechBlock(parent)
    const value = String(walker.currentNode.textContent || '').replace(/\s+/g, ' ')
    const last = parts[parts.length - 1]
    if (last && last.block === block) {
      const glue = !/\s$/.test(last.text) && !/^\s/.test(value) && !/^[,.;:!?)]/.test(value.trim()) ? ' ' : ''
      last.text = `${last.text}${glue}${value}`.replace(/\s+/g, ' ')
    } else parts.push({ block, text: value })
  }
  let text = parts.map((part) => part.text.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n')
  const extras = []
  const remember = (value) => {
    const clean = String(value || '').replace(/\s+/g, ' ').trim()
    if (!clean) return
    if (text.toLowerCase().includes(clean.toLowerCase())) return
    if (extras.some((item) => item.toLowerCase() === clean.toLowerCase())) return
    extras.push(clean)
  }
  root.querySelectorAll('button, a, input, textarea, select, [role="button"]').forEach((element) => {
    if (isSpeechHidden(element) || element.closest('.topbar-end')) return
    if (element.getAttribute('aria-hidden') === 'true') return
    const visible = String(element.innerText || '').replace(/\s+/g, ' ').trim()
    const value = element.matches('input[type="password"]') ? '' : ('value' in element ? String(element.value || '').trim() : '')
    const label = String(element.getAttribute('aria-label') || element.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim()
    if (element.matches('input, textarea')) {
      remember(value || label)
      return
    }
    if (!visible) remember(label)
  })
  if (extras.length) text = `${text}\n${extras.join('. ')}`
  return text
}

function spokenPageText(fallback = '', menuOpen = false) {
  const source = menuOpen
    ? document.querySelector('.app-sidebar.open') || document.querySelector('.app-sidebar')
    : document.querySelector('main.app-main')
  const raw = collectPageText(source) || String(fallback || '')
  return raw
    .replace(/GH₵\s*/g, 'Ghana cedis ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\.\s*\./g, '.')
    .replace(/\?\s*\./g, '?')
    .replace(/!\s*\./g, '!')
    .trim()
}

function pickSpeechVoice(language = 'English') {
  const voices = window.speechSynthesis?.getVoices?.() || []
  if (language === 'Twi') {
    const twi = voices.find((voice) => /^(tw|ak)/i.test(voice.lang || ''))
    if (twi) return twi
  }
  return voices.find((voice) => voice.lang === 'en-GH')
    || voices.find((voice) => voice.lang?.toLowerCase().startsWith('en-gb'))
    || voices.find((voice) => voice.lang?.toLowerCase().startsWith('en'))
    || null
}

function speechChunks(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (!clean) return []
  const chunks = []
  let rest = clean
  while (rest.length > 240) {
    let cut = rest.lastIndexOf('. ', 240)
    if (cut < 80) cut = rest.lastIndexOf(' ', 240)
    if (cut < 40) cut = 240
    chunks.push(rest.slice(0, cut + 1).trim())
    rest = rest.slice(cut + 1).trim()
  }
  if (rest) chunks.push(rest)
  return chunks
}

export default function App() {
  const [data, setData] = useState(loadState)
  const [view, setView] = useState('owner')
  const [stack, setStack] = useState(() => [openingScreen(loadState())])
  const [voiceActive, setVoiceActive] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [meetingSeconds, setMeetingSeconds] = useState(0)
  const recognitionRef = useRef(null)
  const meetingTimer = useRef(null)
  const [draft, setDraft] = useState({})
  const [sessionOpen, setSessionOpen] = useState(() => {
    const state = loadState()
    return Boolean(state.signedIn && state.registered && (state.pinHash || state.pin))
  })
  const [pinEntry, setPinEntry] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [listening, setListening] = useState(false)
  const [recordFilter, setRecordFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [ownerThread, setOwnerThread] = useState([])
  const [leaderThread, setLeaderThread] = useState([])
  const [demoOpen, setDemoOpen] = useState(false)
  const screenRef = useRef(null)
  const listenRun = useRef(0)
  const utteranceRef = useRef(null)
  const screen = stack[stack.length - 1]

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  useEffect(() => {
    const light = Boolean(data.lightMode)
    document.documentElement.classList.toggle('theme-light', light)
    document.documentElement.style.colorScheme = light ? 'light' : 'dark'
    const theme = document.querySelector('meta[name="theme-color"]')
    if (theme) theme.setAttribute('content', light ? '#ffffff' : '#0d0d0d')
  }, [data.lightMode])

  useEffect(() => {
    screenRef.current?.scrollTo?.(0, 0)
    setError('')
    listenRun.current += 1
    window.speechSynthesis?.cancel()
    utteranceRef.current = null
    setListening(false)
  }, [screen, view])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (view !== 'owner' || sessionOpen) return
    const lockedScreens = ['welcome', 'phone', 'unlockPhone', 'otp', 'pinCreate', 'pinConfirm', 'unlock', 'forgot', 'replaceAccount']
    if (!data.registered) {
      if (!lockedScreens.includes(screen) && screen !== 'ready') resetTo('welcome')
      return
    }
    if (!lockedScreens.includes(screen)) resetTo(openingScreen(data))
  }, [view, sessionOpen, data.registered, data.pinHash, data.pin, screen])

  const update = (patch) => setData((current) => ({ ...current, ...(typeof patch === 'function' ? patch(current) : patch) }))

  const go = (next, options = {}) => {
    if (options.replace) setStack((current) => [...current.slice(0, -1), next])
    else setStack((current) => [...current, next])
  }

  const back = () => {
    setStack((current) => {
      if (current.length > 1) return current.slice(0, -1)
      if (['welcome', 'phone', 'unlockPhone', 'otp', 'pinCreate', 'pinConfirm', 'unlock', 'forgot', 'ready', 'replaceAccount'].includes(current[0])) return current
      if (view === 'leader') return ['leaderHome']
      if (view === 'officer') return ['officerHome']
      if (view === 'owner') return ['products']
      return ['home']
    })
  }

  const resetTo = (next) => setStack([next])

  const listen = (fallback = '') => {
    if (!('speechSynthesis' in window)) {
      setToast('Reading aloud is not available in this browser.')
      return
    }
    if (listening) {
      listenRun.current += 1
      window.speechSynthesis.cancel()
      utteranceRef.current = null
      setListening(false)
      return
    }
    const text = spokenPageText(fallback, menuOpen)
    if (!text) {
      setToast('There is nothing to read on this page.')
      return
    }
    const chunks = speechChunks(text)
    const run = ++listenRun.current
    setListening(true)
    const speakAt = (index) => {
      if (run !== listenRun.current) return
      if (index >= chunks.length) {
        utteranceRef.current = null
        setListening(false)
        return
      }
      const utterance = new SpeechSynthesisUtterance(chunks[index])
      const voice = pickSpeechVoice(data.language)
      if (voice) utterance.voice = voice
      utterance.lang = voice?.lang || (data.language === 'Twi' ? 'ak-GH' : 'en-US')
      utterance.rate = 0.9
      utterance.onend = () => speakAt(index + 1)
      utterance.onerror = (event) => {
        if (run !== listenRun.current) return
        if (event.error === 'interrupted' || event.error === 'canceled') return
        utteranceRef.current = null
        setListening(false)
        setToast('Reading aloud could not start. Check the phone volume, then tap Listen again.')
      }
      utteranceRef.current = utterance
      window.speechSynthesis.resume()
      window.speechSynthesis.speak(utterance)
    }
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel()
      window.setTimeout(() => {
        if (run === listenRun.current) speakAt(0)
      }, 80)
      return
    }
    speakAt(0)
  }

  const changeView = (next) => {
    setView(next)
    setDraft({})
    setError('')
    if (next === 'owner') {
      setSessionOpen(Boolean(data.signedIn && data.registered && (data.pinHash || data.pin)))
      resetTo(openingScreen(data))
    }
    if (next === 'leader') resetTo('leaderHome')
    if (next === 'officer') resetTo('officerHome')
    if (next === 'admin') resetTo('adminHome')
  }

  const restart = () => {
    localStorage.removeItem(STORAGE_KEY)
    setData({
      ...initialState,
      records: sampleRecords(),
      registered: true,
      signedIn: false,
      phone: DEMO_PHONE,
      pin: DEMO_PIN,
    })
    setView('owner')
    setDraft({})
    setSessionOpen(false)
    setPinEntry('')
    setStack(['welcome'])
    setOwnerThread([])
    setLeaderThread([])
    setToast('Demo restarted.')
  }

  const decideApplication = (id, status) => {
    update((current) => ({
      leaderApplications: current.leaderApplications.map((application) => (application.id === id ? { ...application, status } : application)),
      leaderStatus: id === 'owner-application' ? status : current.leaderStatus,
    }))
  }

  const selectedRecord = data.records.find((record) => record.id === selectedId)

  const totals = useMemo(() => {
    const received = data.records
      .filter((record) => record.type === 'sale' && record.payment !== 'owed')
      .reduce((sum, record) => sum + Number(record.amount || 0), 0)
    const spent = data.records
      .filter((record) => record.type === 'purchase')
      .reduce((sum, record) => sum + Number(record.amount || 0), 0)
    const owed = data.records
      .filter((record) => record.type === 'sale' && record.payment === 'owed')
      .reduce((sum, record) => sum + Number(record.amount || 0), 0)
    return { received, spent, owed }
  }, [data.records])

  const weekStart = todayISO(-6)
  const weekRecords = data.records.filter((record) => record.date >= weekStart)
  const weekReceived = weekRecords
    .filter((record) => record.type === 'sale' && record.payment !== 'owed')
    .reduce((sum, record) => sum + Number(record.amount || 0), 0)
  const weekSpent = weekRecords
    .filter((record) => record.type === 'purchase')
    .reduce((sum, record) => sum + Number(record.amount || 0), 0)
  const owedRecords = data.records.filter((record) => record.type === 'sale' && record.payment === 'owed')
  const stockRows = stockFromRecords(data.records)
  const recordedToday = data.records.some((record) => record.date === todayISO()) || data.quietDays.includes(todayISO())
  const challengeActive = Array.from({ length: 30 }, (_, index) => {
    const date = todayISO(index - 4)
    return data.records.some((record) => record.date === date) || data.quietDays.includes(date)
  }).filter(Boolean).length
  const nextProgressAction = !recordedToday
    ? { label: 'Record today', detail: 'Save what happened, or mark that nothing happened.', go: () => { setDraft({}); go('recordHub') } }
    : challengeActive < 4
      ? { label: 'See your first week', detail: 'Open your 30 day records and see the days you saved.', go: () => go('progress') }
      : challengeActive < 8
        ? { label: 'Check your records', detail: 'Open My records and check what you saved.', go: () => { setRecordFilter('all'); go('records') } }
        : challengeActive < 15
          ? { label: 'See how your business is doing', detail: 'Open My business and check your totals.', go: () => go('summary') }
          : (data.lessonsDone || []).length < 1
            ? { label: 'Finish one short lesson', detail: 'A short lesson helps you use your records.', go: () => go('learning') }
            : { label: 'See things you can ask for', detail: 'When you are ready, you can ask about a loan, supplies, or other help. Asking does not mean it is approved.', go: () => go('services') }
  const pathNext = !recordedToday
    ? nextProgressAction
    : challengeActive < 8
      ? { label: 'Check your records', detail: 'Open My records and check what you saved.', go: () => { setRecordFilter('all'); go('records') } }
      : nextProgressAction
  const homeNext = owedRecords[0]
    ? {
        label: `${owedRecords[0].person || 'A buyer'} still owes you ${money(owedRecords[0].amount)}`,
        go: () => { setSelectedId(owedRecords[0].id); go('recordDetail') },
      }
    : !recordedToday
      ? { label: 'Record what happened in your business today.', go: nextProgressAction.go }
      : { label: nextProgressAction.label, go: nextProgressAction.go }

  const profileDone = Object.values(data.profile).filter(Boolean).length
  const profileTotal = Object.keys(data.profile).length
  const openProfile = () => go('profile')

  const saveRecord = (record, allowDuplicate = false) => {
    const duplicate = data.records.find(
      (item) =>
        item.id !== record.id &&
        item.type === record.type &&
        item.item === record.item &&
        String(item.quantity) === String(record.quantity) &&
        Number(item.amount || 0) === Number(record.amount || 0) &&
        item.date === record.date,
    )
    if (duplicate && !allowDuplicate && !record.editing) {
      setDraft((current) => ({ ...current, pending: record }))
      go('duplicate')
      return
    }
    const saved = {
      ...record,
      id: record.id || `r${Date.now()}`,
      sharing: data.sharing === 'allowed' ? 'shared' : 'private',
      source: record.evidence === 'digital' ? 'Text message or receipt' : 'You entered this',
      changed: record.editing ? todayISO() : record.changed,
      corrections: record.editing
        ? [
            ...(record.corrections || []),
            {
              date: todayISO(),
              before: (() => {
                const previous = data.records.find((item) => item.id === record.id)
                if (!previous) return 'Earlier details'
                return `${previous.item}${previous.quantity ? `, ${previous.quantity} ${previous.unit}` : ''}${previous.amount !== null ? `, ${money(previous.amount)}` : ''}`
              })(),
            },
          ]
        : record.corrections,
    }
    delete saved.editing
    delete saved.pending
    delete saved.quantityTouched
    delete saved.amountTouched
    update((current) => ({
      records: record.editing
        ? current.records.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...current.records],
    }))
    setSelectedId(saved.id)
    setDraft({})
    setOwnerThread([])
    resetTo('home')
    go('saved')
  }

  const startActivity = (type) => {
    if (type === 'none') {
      update((current) => ({
        quietDays: current.quietDays.includes(todayISO()) ? current.quietDays : [...current.quietDays, todayISO()],
      }))
      resetTo('home')
      go('quietSaved')
      return
    }
    setDraft((current) => ({
      type,
      date: current.date || todayISO(),
      quantity: current.quantity || '',
      amount: current.amount || '',
      unit: current.unit || (type === 'sale' || type === 'harvested' ? 'bags' : ''),
      payment: current.payment || 'paid',
      person: current.person || '',
      item: current.item || '',
      note: current.note || current.spokenText || '',
      spokenText: current.spokenText || '',
      fromChat: current.fromChat,
    }))
    go('item')
  }

  const itemChoices = () => {
    if (draft.type === 'purchase') return SUPPLIES
    if (draft.type === 'sale' && data.business === 'trader') return GOODS
    if (draft.type === 'sale' && data.business === 'service') return JOBS
    if (draft.type === 'other') return ['Customer paid me later', 'Paid a worker', 'Another cost', 'Something else']
    return CROPS
  }

  const needsMoney = ['sale', 'purchase', 'other'].includes(draft.type)
  const needsQuantity = ['sale', 'purchase', 'harvested'].includes(draft.type) && data.business !== 'service'

  const buildRecord = () => {
    const item = draft.item || typeTitle(draft.type)
    const verb = {
      sale: data.business === 'service' ? 'Completed' : 'Sold',
      purchase: 'Bought',
      planted: 'Planted',
      harvested: 'Harvested',
      visited: 'Worked on farm',
      other: 'Recorded',
    }[draft.type]
    return {
      ...draft,
      item,
      title: draft.type === 'visited' ? 'Worked on my farm' : `${verb} ${item.toLowerCase()}`,
      amount: needsMoney ? Number(draft.amount || 0) : null,
      unit: draft.unit || (needsQuantity ? 'bags' : ''),
    }
  }

  const continueFromAmount = () => {
    const amount = Number(draft.amount || 0)
    const quantity = Number(draft.quantity || 0)
    if (needsMoney && amount <= 0) {
      setError('Tap the numbers to enter the amount.')
      return
    }
    if ((needsMoney && amount >= 100000) || quantity >= 1000) {
      go('checkNumber')
      return
    }
    if (draft.type === 'sale') go('payment')
    else go('review')
  }

  const plantedDone = data.business !== 'farmer' || data.records.some((record) => record.type === 'planted')
  const activityChecks = [
    recordedToday,
    ...(data.business === 'farmer' ? [plantedDone] : []),
    Boolean(data.visitDone),
    ...(data.membership === 'member' ? [Boolean(data.attendance)] : []),
    (data.lessonsDone || []).length > 0,
    Boolean(data.surveyDone),
  ]
  const activityDone = activityChecks.filter(Boolean).length
  const activityTotal = activityChecks.length
  const farmerScore = Math.round((activityDone / activityTotal) * 100)
  const ownerTabs = ['home', 'activities', 'products']
  const showNav = view === 'owner' && sessionOpen && !['welcome', 'phone', 'unlockPhone', 'otp', 'pinCreate', 'pinConfirm', 'unlock', 'forgot', 'ready', 'replaceAccount'].includes(screen)
  const navTarget = ownerTabs.includes(screen) ? screen : screen === 'activities' ? 'activities' : screen === 'products' ? 'products' : ownerTabs.includes(stack[0]) ? stack[0] : 'home'

  const addThread = (userText, answer, actions = []) => {
    const next = [
      { id: `u${Date.now()}`, role: 'user', text: userText },
      { id: `a${Date.now()}`, role: 'advisor', text: answer, actions },
    ]
    if (view === 'leader') setLeaderThread((current) => [...current, ...next])
    else setOwnerThread((current) => [...current, ...next])
    setDraft((current) => ({ ...current, spokenText: '' }))
    setError('')
  }

  const interpretActivity = (raw) => {
    const text = String(raw || '').trim()
    const lower = text.toLowerCase()
    if (!text) {
      setError(view === 'leader' ? 'Write what the group needs, or choose one of the buttons.' : 'Write or say what happened in your business, or choose one of the buttons.')
      return
    }
    if (view === 'leader') {
      if (/\b(waiting|request|requests|wants to join|want to join)\b/.test(lower)) {
        setDraft((current) => ({ ...current, spokenText: '' }))
        go('leaderRequests')
        return
      }
      if (/\b(invite|add people)\b/.test(lower)) {
        setDraft({})
        go('leaderInvite')
        return
      }
      if (/\b(announce|tell|message)\b/.test(lower)) {
        setDraft({ spokenText: text, announce: text })
        go('leaderAnnounce')
        return
      }
      if (/\b(meeting|gathering|gather)\b/.test(lower)) {
        setDraft((current) => ({ ...current, spokenText: '' }))
        go('leaderMeeting')
        return
      }
      if (/\b(money|dues|saving|savings)\b/.test(lower)) {
        setDraft((current) => ({ ...current, spokenText: '' }))
        go('leaderMoney')
        return
      }
      addThread(text, 'I can help with the group. Try “Invite a member”, “Tell the group”, “Plan a gathering”, or “Show group money”. You will confirm before anything is sent.')
      return
    }
    if (/\b(how (is|did)|this week|overview|summary|business doing)\b/.test(lower)) {
      addThread(
        text,
        `This week you received ${money(weekReceived)} and spent ${money(weekSpent)}. People still owe you ${money(totals.owed)}. These numbers come only from records you saved.`,
        [['See my business', 'summary'], ['Who owes me', 'owed']],
      )
      return
    }
    if (/\b(owe|owes|owed|who owes)\b/.test(lower) && !/\b(sold|bought)\b/.test(lower)) {
      const names = owedRecords.map((record) => `${record.person || 'A buyer'} owes ${money(record.amount)}`).join('. ')
      addThread(text, owedRecords.length ? `${names}.` : 'Nobody is marked as owing you right now.', [['See who owes me', 'owed']])
      return
    }
    if (/\b(stock|inventory|have left|left to sell)\b/.test(lower)) {
      const lines = stockRows.slice(0, 4).map((row) => row.incomplete ? `${row.item}: sales are recorded, but the amount brought in is not complete yet` : `${row.item}: ${row.left} ${row.unit || ''} left`)
      addThread(text, lines.length ? lines.join('. ') + '.' : 'No stock record yet. Record what you bought, harvested, or sold, and CAPTR will start the stock list.', [['See my stock', 'stock']])
      return
    }
    if (/\b(wallet|savings|save money)\b/.test(lower)) {
      const wallet = walletState(data)
      addThread(text, `Your confirmed wallet balance is ${money(wallet.individual + wallet.group)}. Last checked: ${wallet.checkedAt}.`, [['Open my wallet', 'wallet']])
      return
    }
    if (/\b(loan|tractor|insurance|inputs|fertilizer|seeds|request|products|services)\b/.test(lower) && !/\b(sold|bought|buy|purchased)\b/.test(lower)) {
      addThread(text, 'You can see loans, tractor help, supplies, and insurance. Then you can ask for what you need. Asking does not mean it is approved. A partner decides.', [['See what you can ask for', 'services'], ['Ask for help', 'serviceRequest']])
      return
    }
    if (/\b(opportunit|cooperative|group|join)\b/.test(lower)) {
      addThread(text, 'You can look at loans and other help, join a group, or learn. Joining a group is your choice. You confirm before anything is shared.', [['See what you can ask for', 'services'], ['See ways to grow', 'opportunities'], ['My group', 'group']])
      return
    }
    if (/\breceipt\b/.test(lower)) {
      const sale = data.records.find((record) => record.type === 'sale')
      if (sale) setSelectedId(sale.id)
      addThread(text, sale ? `The latest sale is ${sale.title}, ${money(sale.amount)}. You can open the receipt.` : 'There is no sale to make a receipt for yet.', sale ? [['Open receipt', 'receipt']] : [['Record a sale', 'recordHub']])
      return
    }
    if (/\bmeeting\b/.test(lower)) {
      setDraft({ meetingTitle: text, meetingNotes: '' })
      go('meetingRecord')
      return
    }
    let type = ''
    if (/\b(sold|sell|sale)\b/.test(lower)) type = 'sale'
    else if (/\b(bought|buy|purchased|spent)\b/.test(lower)) type = 'purchase'
    else if (/\bplanted\b/.test(lower)) type = 'planted'
    else if (/\bharvested\b/.test(lower)) type = 'harvested'
    if (!type) {
      setDraft({ spokenText: text })
      go('chooseActivity')
      setToast('Choose the activity that matches what you wrote.')
      return
    }

    const known = [...CROPS, ...GOODS, ...SUPPLIES, ...JOBS].filter((item) => item !== 'Something else')
    const item = known.find((name) => lower.includes(name.toLowerCase())) || ''
    const quantityMatch = lower.match(/(\d+(?:\.\d+)?)\s*(bags?|baskets?|sacks?|pieces?|crates?|kg)\b/)
    const amountMatch = lower.match(/(?:for|gh₵|ghc|ghs|cedis?)\s*(\d+(?:,\d{3})*(?:\.\d+)?)/) || lower.match(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:cedis?|ghana cedis)/)
    const quantity = quantityMatch ? quantityMatch[1] : ''
    const unit = quantityMatch ? (quantityMatch[2].endsWith('s') ? quantityMatch[2] : `${quantityMatch[2]}s`) : ''
    const amount = amountMatch ? amountMatch[1].replace(/,/g, '') : ''
    const owed = /\b(owe|owes|owed|pay later|will pay)\b/.test(lower)
    const paid = !owed && /\b(paid|cash|mobile money)\b/.test(lower)
    const personMatch = text.match(/\bto\s+([A-Za-z]+)/)
    const nextDraft = {
      type,
      date: todayISO(),
      quantity,
      amount,
      unit: unit || (type === 'sale' || type === 'harvested' ? 'bags' : ''),
      payment: owed ? 'owed' : paid ? 'paid' : '',
      person: personMatch ? personMatch[1] : '',
      item,
      note: text,
      evidence: 'self',
      fromChat: true,
    }
    setDraft(nextDraft)
    setError('')
    if (!item) {
      go('item')
      return
    }
    const moneyNeeded = ['sale', 'purchase'].includes(type)
    const quantityNeeded = ['sale', 'purchase', 'harvested'].includes(type) && data.business !== 'service'
    if (quantityNeeded && !quantity) {
      go('quantity')
      return
    }
    if (moneyNeeded && !amount) {
      go('amount')
      return
    }
    if (type === 'sale') {
      if (owed) go('customer')
      else if (paid) go('review')
      else go('payment')
      return
    }
    go('review')
  }

  const startVoice = (target = 'spokenText') => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      setToast('Voice input is not available in this browser. You can type instead.')
      return
    }
    if (voiceActive) {
      recognitionRef.current?.stop()
      setVoiceActive(false)
      return
    }
    const recognition = new Recognition()
    recognition.lang = data.language === 'Twi' ? 'ak-GH' : 'en-GB'
    recognition.interimResults = false
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || ''
      setDraft((current) => ({ ...current, [target]: `${current[target] ? `${current[target]} ` : ''}${spoken}`.trim() }))
    }
    recognition.onerror = () => {
      setVoiceActive(false)
      setToast('I could not hear that. You can type instead.')
    }
    recognition.onend = () => setVoiceActive(false)
    recognitionRef.current = recognition
    try {
      recognition.start()
      setVoiceActive(true)
    } catch {
      setToast('Voice input could not start. You can type instead.')
    }
  }

  const stopMeetingTimer = () => {
    if (meetingTimer.current) clearInterval(meetingTimer.current)
    meetingTimer.current = null
  }

  useEffect(() => () => {
    stopMeetingTimer()
    recognitionRef.current?.stop?.()
  }, [])

  const formatClock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

  const composer = (placeholder, { manual = true } = {}) => (
    <div className="composer-wrap">
      <div className="composer">
        {manual && (
          <button type="button" className="composer-icon manual" aria-label="Choose step by step" title="Choose step by step" onClick={() => { setDraft({}); go('recordHub') }}>
            <ListChecks size={22} aria-hidden="true" />
          </button>
        )}
        <label className="sr-only" htmlFor="captr-message">{placeholder}</label>
        <textarea
          id="captr-message"
          className="composer-input"
          rows={1}
          placeholder={placeholder}
          value={draft.spokenText || ''}
          onChange={(event) => { setDraft({ ...draft, spokenText: event.target.value }); setError('') }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              interpretActivity(draft.spokenText)
            }
          }}
        />
        <button type="button" className={`composer-icon${voiceActive ? ' active' : ''}`} onClick={() => startVoice('spokenText')} aria-pressed={voiceActive} aria-label={voiceActive ? copy(data.language, 'stop') : copy(data.language, 'speak')}>
          {voiceActive ? <Square size={18} aria-hidden="true" /> : <Mic size={22} aria-hidden="true" />}
          <span>{voiceActive ? copy(data.language, 'stop') : copy(data.language, 'speak')}</span>
        </button>
        <button type="button" className="composer-icon send" onClick={() => interpretActivity(draft.spokenText)} aria-label={copy(data.language, 'send')}>
          <Send size={18} aria-hidden="true" />
          <span>{copy(data.language, 'send')}</span>
        </button>
      </div>
    </div>
  )

  const openThreadTarget = (target) => {
    if (target === 'owed') {
      setRecordFilter('owed')
      go('records')
      return
    }
    go(target)
  }

  const openFromMenu = (next) => {
    setMenuOpen(false)
    if (next === 'home' || next === 'wallet' || next === 'opportunities' || next === 'services') resetTo(next)
    else go(next)
  }

  const topTitle = {
    home: 'CAPTR',
    records: 'My records',
    more: 'More',
    summary: 'My business summary',
  }[screen]

  function renderScreen() {
    switch (screen) {
      case 'welcome':
        return (
          <div className="brand-hero">
            <h1 className="welcome-logo">
              <img src="/brand/captr-logo.png" alt="CAPTR" />
            </h1>
            <p className="brand-credit">by LbH</p>
            <div className="brand-gold-line" aria-hidden="true" />
            <p className="promise">{copy(data.language, 'welcome')}. {copy(data.language, 'promise')}</p>
            <div className="actions">
              <Primary onClick={() => {
                if (data.registered) go('replaceAccount')
                else {
                  setDraft({ authMode: 'signup' })
                  go('phone')
                }
              }}>{copy(data.language, 'createAccount')}</Primary>
              <Secondary onClick={() => { setDraft({ authMode: 'signin' }); go('unlockPhone') }}>{copy(data.language, 'logIn')}</Secondary>
            </div>
          </div>
        )

      case 'replaceAccount':
        return (
          <Flow title="Create an account" onBack={back} listening={listening} onListen={listen} listenText="This phone already has an account. If you create a new account, the records on this phone will be removed. Log in to keep them.">
            <h1 className="question">This phone already has an account</h1>
            <p className="lead">If you create a new account, the records on this phone will be removed. Log in to keep them.</p>
            <div className="actions">
              <Primary onClick={() => { setDraft({ authMode: 'signin' }); go('unlockPhone') }}>Log in</Primary>
              <Secondary onClick={() => { setDraft({ authMode: 'signup' }); go('phone') }}>Create a new account</Secondary>
            </div>
          </Flow>
        )

      case 'phone':
      case 'unlockPhone':
        return (
          <Flow
            title={screen === 'phone' ? copy(data.language, 'createAccount') : copy(data.language, 'logIn')}
            onBack={back}
            listenText={screen === 'phone' ? 'Create an account. Step 1 of 3. Enter your phone number.' : 'Log in. Step 1 of 3. Enter your phone number.'}
            listening={listening}
            onListen={listen}
          >
            <span className="step">1 of 3</span>
            <h1 className="question">{copy(data.language, 'phoneQuestion')}</h1>
            <p className="lead">{screen === 'phone' ? copy(data.language, 'phoneLeadSignup') : copy(data.language, 'phoneLeadLogin')}</p>
            <div className="field">
              <label htmlFor="phone">{copy(data.language, 'phoneNumber')}</label>
              <input
                id="phone"
                className="input"
                inputMode="tel"
                autoComplete="tel"
                placeholder={copy(data.language, 'phoneExample')}
                value={draft.phone ?? (screen === 'unlockPhone' ? data.phone : '')}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value.replace(/[^\d +]/g, '') })}
              />
            </div>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                onClick={() => {
                  const phone = draft.phone ?? (screen === 'unlockPhone' ? data.phone : '')
                  if (!isFullPhone(phone)) {
                    setError('Please enter your full phone number, including all the digits.')
                    return
                  }
                  setDraft({ ...draft, phone, code: '', otpSentAt: Date.now(), returning: screen === 'unlockPhone', authMode: screen === 'unlockPhone' ? 'signin' : 'signup' })
                  go('otp')
                }}
              >
                {copy(data.language, 'continue')}
              </Primary>
            </div>
          </Flow>
        )

      case 'otp':
        return (
            <Flow title={draft.authMode === 'signin' ? copy(data.language, 'logIn') : draft.pinPurpose === 'reset' ? copy(data.language, 'phoneNumber') : copy(data.language, 'createAccount')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'enterCode')}>
            {draft.pinPurpose !== 'reset' && <span className="step">2 of 3</span>}
            <h1 className="question">{copy(data.language, 'enterCode')}</h1>
            <p className="lead">{copy(data.language, 'codeLead')}</p>
            <div className="code-boxes" aria-label="Code entered">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="code-box" key={index}>{(draft.code || '')[index] || ''}</div>
              ))}
            </div>
            {error && <ErrorBox text={error} />}
            <div style={{ marginTop: 14 }}>
              <Keypad
                onKey={(key) => {
                  const code = `${draft.code || ''}${key}`.slice(0, 6)
                  setDraft({ ...draft, code })
                  if (code.length < 6) {
                    setError('')
                    return
                  }
                  if (code !== DEMO_CODE) {
                    setError('That code is not correct. Enter 123456.')
                    return
                  }
                  setError('')
                  setPinEntry('')
                  if (draft.authMode === 'signin' && draft.pinPurpose !== 'reset' && (data.pinHash || data.pin)) go('unlock')
                  else go('pinCreate')
                }}
                onDelete={() => setDraft({ ...draft, code: (draft.code || '').slice(0, -1) })}
              />
            </div>
            <div className="actions">
              <Primary
                onClick={() => {
                  if (draft.code !== DEMO_CODE) {
                    setError('That code is not correct. Enter 123456.')
                    return
                  }
                  setError('')
                  setPinEntry('')
                  if (draft.authMode === 'signin' && draft.pinPurpose !== 'reset' && (data.pinHash || data.pin)) go('unlock')
                  else go('pinCreate')
                }}
              >
                {copy(data.language, 'continue')}
              </Primary>
            </div>
          </Flow>
        )

      case 'pinCreate':
      case 'pinConfirm':
      case 'unlock':
        return (
          <PinScreen
            screen={screen}
            pinEntry={pinEntry}
            setPinEntry={setPinEntry}
            error={error}
            setError={setError}
            onBack={stack.length > 1 ? back : undefined}
            listening={listening}
            onListen={listen}
            listen={listen}
            data={data}
            pinPurpose={draft.pinPurpose}
            onCreate={() => {
              setDraft((current) => ({ ...current, newPin: pinEntry }))
              setPinEntry('')
              go('pinConfirm')
            }}
            onConfirm={async () => {
              if (pinEntry !== draft.newPin) {
                setError('The two PINs are different. Please enter the same 4 numbers again.')
                setPinEntry('')
                return
              }
              const pinSalt = crypto.randomUUID()
              const pinHash = await hashPin(pinEntry, pinSalt)
              const phone = draft.phone || data.phone
              if (draft.pinPurpose === 'reset' || draft.pinPurpose === 'change' || draft.pinPurpose === 'finish') {
                update({ registered: true, signedIn: true, pin: '', pinHash, pinSalt, phone })
                setPinEntry('')
                setSessionOpen(true)
                setDraft({})
                setToast('Your new PIN is saved.')
                resetTo('home')
              } else {
                setData(freshOwnerState(data, phone, pinHash, pinSalt))
                setPinEntry('')
                setSessionOpen(true)
                setDraft({})
                go('ready')
              }
            }}
            onUnlock={async () => {
              if (!data.registered || (!data.pinHash && !data.pin)) {
                setError('There is no account on this phone yet. Go back and tap Create an account.')
                setPinEntry('')
                return
              }
              const matches = data.pinHash
                ? (await hashPin(pinEntry, data.pinSalt)) === data.pinHash
                : pinEntry === data.pin
              if (!matches) {
                setError(copy(data.language, 'pinWrong'))
                setPinEntry('')
                return
              }
              if (!data.pinHash && data.pin) {
                const pinSalt = crypto.randomUUID()
                const pinHash = await hashPin(pinEntry, pinSalt)
                update({ pin: '', pinHash, pinSalt })
              }
              setPinEntry('')
              setSessionOpen(true)
              update({ signedIn: true })
              if (draft.pinPurpose === 'change') {
                setPinEntry('')
                go('pinCreate')
                return
              }
              resetTo('home')
            }}
            onForgot={() => go('forgot')}
          />
        )

      case 'forgot':
        return (
          <Flow title="Forgot PIN" onBack={back} listening={listening} onListen={listen} listenText="If you forgot your PIN, you can check your phone number again, or ask a field officer for help.">
            <h1 className="question">Forgot your PIN?</h1>
            <p className="lead">You can check your phone number again and choose a new PIN. Your records stay on this phone.</p>
            {error && <ErrorBox text={error} />}
            <div className="stack">
              <Choice icon={Phone} title="Check my phone number again" subtitle="Enter 123456 on the next screen" onClick={() => {
                setError('')
                setDraft({ code: '', phone: data.phone, pinPurpose: 'reset', otpSentAt: Date.now() })
                go('otp')
              }} />
              <Choice icon={CircleHelp} title="Ask for help" subtitle="A field officer can help you check your number" onClick={() => setToast('Ask your field officer to help you check your phone number. They cannot open your records.')} />
            </div>
          </Flow>
        )

      case 'ready':
        return (
          <Flow title="You are ready" listening={listening} onListen={listen} listenText="You are ready. Your account is created. Tap Start to go home.">
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">{copy(data.language, 'ready')}</h1>
              <p className="lead">Your records will stay on this phone.</p>
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('home')}>{copy(data.language, 'start')}</Primary>
            </div>
          </Flow>
        )

      case 'businessType':
        return (
          <Flow title="Your business" onBack={back} listening={listening} onListen={listen} listenText="What kind of business do you do? Choose one. You can change this later.">
            <h1 className="question">What kind of business do you do?</h1>
            <p className="lead">This helps CAPTR show the right choices for your work. You can change it later.</p>
            <div className="stack">
              {BUSINESS_TYPES.map((item) => (
                <Choice
                  key={item.id}
                  icon={item.icon}
                  title={item.title}
                  subtitle={item.subtitle}
                  selected={draft.business === item.id || (!draft.business && data.business === item.id)}
                  onClick={() => {
                    setDraft({ ...draft, business: item.id })
                    update({ business: item.id })
                  }}
                />
              ))}
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('home')}>Go to home</Primary>
              <Secondary onClick={() => resetTo('home')}>Choose later</Secondary>
            </div>
          </Flow>
        )

      case 'home':
        return (
          <div className="chat-layout farmer-home">
            <TopBar title="Home" onProfile={openProfile} listening={listening} onListen={() => listen()} />
            <div className={`screen chat-home${ownerThread.length ? ' chat-thread' : ''}`} ref={screenRef}>
              {ownerThread.length === 0 ? (
                <>
                  <p className="chat-hello">{helloName(data)}</p>
                  <button type="button" className="score-card" onClick={() => resetTo('activities')}>
                    <span className="score-ring" style={{ '--score': `${farmerScore}%` }} aria-hidden="true">
                      <strong>{activityDone === 0 ? copy(data.language, 'start') : `${activityDone} / ${activityTotal}`}</strong>
                    </span>
                    <span className="score-copy">
                      <strong>{copy(data.language, 'todaysWork')}</strong>
                    </span>
                  </button>
                  <p className="home-period">{copy(data.language, 'thisWeek')}</p>
                  <div className="home-figures">
                    <button type="button" onClick={() => go('summary')}>
                      <span>{copy(data.language, 'moneyIn')}</span>
                      <strong>{money(weekReceived)}</strong>
                    </button>
                    <button type="button" onClick={() => go('summary')}>
                      <span>{copy(data.language, 'moneyOut')}</span>
                      <strong>{money(weekSpent)}</strong>
                    </button>
                    <button type="button" onClick={() => { setRecordFilter('owed'); go('records') }}>
                      <span>{copy(data.language, 'stillOwed')}</span>
                      <strong>{money(totals.owed)}</strong>
                    </button>
                  </div>
                  {data.records.length > 0 && nextAboutYou(data)?.id === 'personal' && (
                    <button
                      type="button"
                      className="profile-nudge"
                      onClick={() => {
                        setDraft({ profilePart: 'personal' })
                        go('profilePart')
                      }}
                    >
                      Add your name so Home can greet you
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="chat-continue">
                    <p className="chat-hello">{helloName(data)}</p>
                    <button type="button" className="text-link" onClick={() => setOwnerThread([])}>See my home</button>
                  </div>
                  <div className="thread">
                    {ownerThread.map((message) => (
                      <div key={message.id} className={`bubble ${message.role}`}>
                        <p>{message.text}</p>
                        {message.actions?.length > 0 && (
                          <div className="bubble-actions">
                            {message.actions.map(([label, target]) => (
                              <button key={label} type="button" onClick={() => openThreadTarget(target)}>{label}</button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="composer-dock">
              {error && <ErrorBox text={error} />}
              {composer(copy(data.language, 'sayOrWrite'), { manual: false })}
              <button type="button" className="choose-happened" onClick={() => { setDraft({}); go('recordHub') }}>{copy(data.language, 'chooseWhatHappened')}</button>
              {!data.online && (
                <p className="offline-line">
                  <WifiOff size={16} aria-hidden="true" />
                  No internet. You can still save records on this phone.
                </p>
              )}
            </div>
          </div>
        )

      case 'activities': {
        const tab = draft.activityTab || 'todo'
        const tasks = [
          { id: 'record', title: copy(data.language, 'recordToday'), detail: recordedToday ? copy(data.language, 'doneTab') : copy(data.language, 'notYet'), done: recordedToday, icon: ClipboardList, go: () => go('recordHub') },
          ...(data.business === 'farmer' ? [{ id: 'plant', title: copy(data.language, 'haveYouPlanted'), detail: data.records.some((record) => record.type === 'planted') ? copy(data.language, 'doneTab') : copy(data.language, 'thisSeason'), done: data.records.some((record) => record.type === 'planted'), icon: Sprout, go: () => { setDraft({ type: 'planted', item: '', quantity: '', amount: '', unit: 'bags' }); go('item') } }] : []),
          { id: 'visit', title: copy(data.language, 'meetOfficer'), detail: data.visitDone ? copy(data.language, 'doneTab') : copy(data.language, 'everyTwoWeeks'), done: Boolean(data.visitDone), icon: Users, go: () => go('visitCheck') },
          ...(data.membership === 'member' ? [{ id: 'meeting', title: copy(data.language, 'groupMeeting'), detail: data.attendance ? copy(data.language, 'doneTab') : copy(data.language, 'canYouAttend'), done: Boolean(data.attendance), icon: CalendarDays, go: () => go('group') }] : []),
          { id: 'lesson', title: copy(data.language, 'learnLesson'), detail: (data.lessonsDone || []).length ? copy(data.language, 'doneTab') : copy(data.language, 'listen'), done: (data.lessonsDone || []).length > 0, icon: GraduationCap, go: () => go('learning') },
          { id: 'survey', title: copy(data.language, 'answerSurvey'), detail: data.surveyDone ? copy(data.language, 'doneTab') : copy(data.language, 'tapAnswers'), done: Boolean(data.surveyDone), icon: FileText, go: () => go('surveys') },
        ]
        const shown = tasks.filter((task) => (tab === 'done' ? task.done : !task.done))
        return (
          <div className="farmer-page">
            <TopBar title="Activities" onProfile={openProfile} listening={listening} onListen={() => listen()} />
            <div className="screen" ref={screenRef}>
              <h1 className="question">{copy(data.language, 'activities')}</h1>
              <p className="lead">{tab === 'done' ? copy(data.language, 'doneTab') : `${tasks.filter((task) => !task.done).length} ${copy(data.language, 'leftCount')}`}</p>
              <div className="chips" role="group" aria-label="Activity list">
                <button type="button" className="chip" aria-pressed={tab === 'todo'} onClick={() => setDraft({ ...draft, activityTab: 'todo' })}>{copy(data.language, 'toDo')}</button>
                <button type="button" className="chip" aria-pressed={tab === 'done'} onClick={() => setDraft({ ...draft, activityTab: 'done' })}>{copy(data.language, 'doneTab')}</button>
              </div>
              <div className="stack" style={{ marginTop: 14 }}>
                {shown.length === 0 && <div className="card empty">{tab === 'done' ? copy(data.language, 'noneDone') : copy(data.language, 'noneTodo')}</div>}
                {shown.map((task) => (
                  <button type="button" className="activity-row" key={task.id} onClick={task.go}>
                    <span className="choice-icon"><task.icon size={26} aria-hidden="true" /></span>
                    <span className="record-body">
                      <span className="record-title">{task.title}</span>
                      <span className="record-meta">{task.detail}</span>
                    </span>
                    {task.done ? <Check size={22} aria-label="Done" /> : <ChevronRight size={22} aria-hidden="true" />}
                  </button>
                ))}
              </div>
              <div className="actions">
                <Secondary onClick={() => go('connect')}>{copy(data.language, 'someoneHelp')}</Secondary>
              </div>
            </div>
          </div>
        )
      }

      case 'visitCheck':
        return (
          <Flow title={copy(data.language, 'meetOfficer')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'metOfficer')}>
            <h1 className="question">{copy(data.language, 'metOfficer')}</h1>
            <div className="actions">
              <Primary onClick={() => { update({ visitDone: true }); setToast('Visit marked as done.'); back() }}>{copy(data.language, 'yesWeMet')}</Primary>
              <Secondary onClick={back}>{copy(data.language, 'notYet')}</Secondary>
              <Secondary onClick={() => { setDraft({ helpTopic: 'A call from my field officer' }); go('helpCall') }}>{copy(data.language, 'askCallMe')}</Secondary>
            </div>
          </Flow>
        )

      case 'products': {
        const wallet = walletState(data)
        const requestCount = (data.serviceRequests || []).length
        const meetingCount = (data.meetings || []).length
        const lessonCount = (data.lessonsDone || []).length
        const stockCount = stockRows.filter((row) => !row.incomplete).length
        const glances = {
          requests: requestCount ? `${requestCount}` : copy(data.language, 'askHelp'),
          records: `${data.records.length} ${copy(data.language, 'savedCount')}`,
          wallet: money(wallet.individual + wallet.group),
          credit: loanLeft(wallet) ? `${money(loanLeft(wallet))}` : copy(data.language, 'askIfNeed'),
          meetings: meetingCount ? `${meetingCount}` : copy(data.language, 'recordMeeting'),
          learning: lessonCount ? `${lessonCount}` : copy(data.language, 'shortLessons'),
          group: data.membership === 'member' ? copy(data.language, 'done') : data.membership === 'requested' ? copy(data.language, 'notYet') : copy(data.language, 'joinIfWant'),
          connect: copy(data.language, 'talkSomeone'),
          surveys: data.surveyDone ? copy(data.language, 'done') : copy(data.language, 'tapAnswers'),
          stock: stockRows.some((row) => row.incomplete) ? copy(data.language, 'countWhatYouHave') : stockCount ? `${stockCount}` : copy(data.language, 'whatYouHave'),
        }
        return (
          <div className="farmer-page">
            <TopBar title="Products" onProfile={openProfile} listening={listening} onListen={() => listen()} />
            <div className="screen" ref={screenRef}>
              <h1 className="question">{copy(data.language, 'products')}</h1>
              <div className="product-grid">
                {[
                  ['requests', 'requests', ClipboardList, 'blue'],
                  ['records', 'records', FileText, 'gold'],
                  ['wallet', 'wallet', Wallet, 'green'],
                  ['credit', 'credit', Landmark, 'blue'],
                  ['meetings', 'meetings', Mic, 'purple'],
                  ['learning', 'lessons', GraduationCap, 'blue'],
                  ['group', 'cooperatives', Users, 'green'],
                  ['connect', 'connect', Handshake, 'gold'],
                  ['surveys', 'surveys', FileText, 'purple'],
                  ['stock', 'warehouse', Warehouse, 'blue'],
                ].map(([id, titleKey, Icon, tone]) => (
                  <button type="button" className="product-tile" key={id} onClick={() => { if (id === 'records') setRecordFilter('all'); go(id) }}>
                    <span>
                      <span className="product-name">{copy(data.language, titleKey)}</span>
                      <span className="product-glance">{glances[id]}</span>
                    </span>
                    <Icon className={`product-icon ${tone}`} size={28} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )
      }

      case 'recordHub':
        return (
          <Flow
            title={copy(data.language, 'whatHappened')}
            onBack={back}
            listening={listening}
            onListen={listen}
            listenText="What happened? Choose one, or write it."
            footer={(
              <div className="composer-dock">
                {error && <ErrorBox text={error} />}
                {composer(copy(data.language, 'orWrite'), { manual: false })}
              </div>
            )}
          >
            <h1 className="question">{copy(data.language, 'whatHappened')}</h1>
            <div className="stack">
              {activityOptions(data.business, data.language).filter((item) => item.id !== 'none').map((item) => (
                <Choice key={item.id} icon={item.icon} title={item.title} onClick={() => startActivity(item.id)} />
              ))}
              <Choice icon={CalendarDays} title={copy(data.language, 'nothingToday')} onClick={() => startActivity('none')} />
            </div>
          </Flow>
        )

      case 'meetings':
        return (
          <Flow title={copy(data.language, 'meetings')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'recordMeeting')}>
            <h1 className="question">{copy(data.language, 'meetings')}</h1>
            <div className="actions" style={{ marginTop: 0 }}>
              <Primary onClick={() => { setDraft({ meetingTitle: 'Meeting', meetingNotes: '' }); go('meetingRecord') }}><Mic size={22} aria-hidden="true" /> {copy(data.language, 'recordMeeting')}</Primary>
            </div>
            <h2 className="section-title">{copy(data.language, 'savedMeetings')}</h2>
            {(data.meetings || []).length === 0 ? (
              <div className="card empty">{copy(data.language, 'noMeetings')}</div>
            ) : (
              <div className="stack">
                {(data.meetings || []).map((meeting) => (
                  <button type="button" className="record" key={meeting.id} onClick={() => { setDraft({ savedMeetingId: meeting.id }); go('meetingDetail') }}>
                    <span className="choice-icon"><Mic size={24} aria-hidden="true" /></span>
                    <span className="record-body">
                      <span className="record-title">{meeting.title}</span>
                      <span className="record-meta">{formatDate(meeting.date)} · {meeting.duration}</span>
                      <span className={`tag ${meeting.synced ? 'saved' : 'wait'}`}>{meeting.synced ? 'Saved' : 'Saved on this phone'}</span>
                    </span>
                    <ChevronRight size={22} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </Flow>
        )

      case 'meetingRecord': {
        const recording = Boolean(draft.meetingRecording)
        const finished = Boolean(draft.meetingFinished)
        return (
          <Flow title="Record a meeting" onBack={() => { stopMeetingTimer(); setDraft({ ...draft, meetingRecording: false }); back() }} listening={listening} onListen={listen} listenText="Record a meeting. Tap Start recording. Tap Stop recording when the meeting ends. Then check the notes and save.">
            <h1 className="question">{finished ? 'Check the meeting notes' : recording ? 'Recording' : 'Record a meeting'}</h1>
            {finished && (
              <div className="field">
                <label htmlFor="meeting-title">Meeting name</label>
                <input id="meeting-title" className="input" value={draft.meetingTitle || ''} onChange={(event) => setDraft({ ...draft, meetingTitle: event.target.value })} />
              </div>
            )}

            {!finished && (
              <div className="meeting-recorder">
                <div className={`meeting-mic${recording ? ' live' : ''}`} aria-hidden="true">
                  {recording ? <Square size={34} /> : <Mic size={38} />}
                </div>
                <p className="meeting-time" aria-live="polite">{formatClock(meetingSeconds)}</p>
                <p className="hint">{recording ? 'Recording now. Tap Stop recording when you finish.' : 'Tap Start recording when the meeting begins.'}</p>
                {!recording ? (
                  <Primary onClick={() => {
                    setMeetingSeconds(0)
                    setDraft({ ...draft, meetingRecording: true, meetingFinished: false })
                    stopMeetingTimer()
                    meetingTimer.current = setInterval(() => setMeetingSeconds((value) => value + 1), 1000)
                  }}><Mic size={22} aria-hidden="true" /> Start recording</Primary>
                ) : (
                  <Primary onClick={() => {
                    stopMeetingTimer()
                    setDraft({
                      ...draft,
                      meetingRecording: false,
                      meetingFinished: true,
                      meetingNotes: draft.meetingNotes || 'The group discussed buying fertilizer together before the next season. Members agreed to ask the supplier for a group price. The next meeting is on Saturday.',
                    })
                  }}><Square size={20} aria-hidden="true" /> Stop recording</Primary>
                )}
              </div>
            )}

            {finished && (
              <>
                <p className="hint">Recording length: {formatClock(meetingSeconds)}</p>
                <div className="field" style={{ marginTop: 12 }}>
                  <label htmlFor="meeting-notes">Words from the meeting</label>
                  <textarea id="meeting-notes" className="input meeting-notes" value={draft.meetingNotes || ''} onChange={(event) => setDraft({ ...draft, meetingNotes: event.target.value })} />
                </div>
                <p className="hint">You can change the words before saving.</p>
                <div className="card" style={{ marginTop: 14 }}>
                  <strong>Main points</strong>
                  <ul className="meeting-points">
                    <li>The group discussed buying fertilizer together.</li>
                    <li>Members want to ask the supplier for a group price.</li>
                    <li>The next meeting is on Saturday.</li>
                  </ul>
                </div>
                <div className="actions">
                  <Primary onClick={() => {
                    const meeting = {
                      id: `m${Date.now()}`,
                      title: (draft.meetingTitle || '').trim() || 'Meeting',
                      notes: draft.meetingNotes || '',
                      date: todayISO(),
                      duration: formatClock(meetingSeconds),
                      synced: data.online,
                    }
                    update((current) => ({ meetings: [meeting, ...(current.meetings || [])] }))
                    setDraft({ savedMeetingId: meeting.id })
                    go('meetingDetail', { replace: true })
                    setToast(data.online ? 'Meeting saved.' : 'Meeting saved on this phone. It will be sent when internet is available.')
                  }}>Save meeting</Primary>
                  <Secondary onClick={() => setDraft({ ...draft, meetingFinished: false, meetingNotes: '' })}>Record again</Secondary>
                </div>
              </>
            )}
          </Flow>
        )
      }

      case 'meetingDetail': {
        const meeting = (data.meetings || []).find((item) => item.id === draft.savedMeetingId)
        return (
          <Flow title="Meeting notes" onBack={back} listening={listening} onListen={listen} listenText={meeting ? `${meeting.title}. ${meeting.notes}` : 'Meeting notes.'}>
            {!meeting ? (
              <>
                <p className="lead">This meeting could not be found.</p>
                <Primary onClick={() => go('meetings')}>See meetings</Primary>
              </>
            ) : (
              <>
                <h1 className="question">{meeting.title}</h1>
                <p className="lead">{formatDate(meeting.date)} · {meeting.duration}</p>
                <div className="card">
                  <strong>Words from the meeting</strong>
                  <p>{meeting.notes}</p>
                </div>
                <div className="card" style={{ marginTop: 12 }}>
                  <strong>Main points</strong>
                  <ul className="meeting-points">
                    <li>The group discussed buying fertilizer together.</li>
                    <li>Members want to ask the supplier for a group price.</li>
                    <li>The next meeting is on Saturday.</li>
                  </ul>
                </div>
                <div style={{ marginTop: 14 }}>
                  <Notice icon={meeting.synced ? CheckCircle2 : WifiOff} title={meeting.synced ? 'Meeting saved' : 'Saved on this phone'}>
                    {meeting.synced ? 'The meeting notes are saved.' : 'There is no internet. The notes stay on this phone and can be sent later.'}
                  </Notice>
                </div>
                <div className="actions">
                  <Primary onClick={() => resetTo('home')}>Done</Primary>
                  <Secondary onClick={() => go('meetings')}>See all meetings</Secondary>
                </div>
              </>
            )}
          </Flow>
        )
      }

      case 'chooseActivity':
        return (
          <Flow title={copy(data.language, 'whatHappened')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'whatHappened')}>
            <h1 className="question">{copy(data.language, 'whatHappened')}</h1>
            {draft.spokenText && <p className="lead">You wrote: “{draft.spokenText}”</p>}
            <p className="lead">Choose one.</p>
            <div className="stack">
              {activityOptions(data.business, data.language).map((item) => (
                <Choice key={item.id} icon={item.icon} title={item.title} onClick={() => startActivity(item.id)} />
              ))}
            </div>
          </Flow>
        )

      case 'item': {
        const itemOptions = draft.type === 'visited' ? ['Weeding', 'Watering', 'Spraying', 'Other farm work'] : itemChoices()
        const customLabels = ['Something else', 'Other farm work', 'Another job']
        const choosingCustom = customLabels.includes(draft.item) || Boolean(draft.customItem && !itemOptions.includes(draft.item))
        const goAfterItem = () => {
          if (draft.type === 'planted' || draft.type === 'visited' || draft.type === 'other') {
            if (draft.type === 'other') go('amount')
            else go('review')
          } else if (needsQuantity) go('quantity')
          else go('amount')
        }
        return (
          <Flow title={copy(data.language, 'whatHappened')} onBack={back} listening={listening} onListen={listen} listenText={choosingCustom ? 'Type what it was, then continue.' : copy(data.language, 'whatSold')}>
            <h1 className="question">
              {draft.type === 'sale' && data.business === 'service' ? 'What job did you complete?' : draft.type === 'sale' ? copy(data.language, 'whatSold') : draft.type === 'purchase' ? copy(data.language, 'whatBought') : draft.type === 'planted' ? copy(data.language, 'whatPlanted') : draft.type === 'harvested' ? copy(data.language, 'whatHarvested') : draft.type === 'visited' ? copy(data.language, 'whatWork') : copy(data.language, 'whatHappened')}
            </h1>
            <div className="stack">
              {itemOptions.map((item) => (
                <Choice
                  key={item}
                  title={itemLabel(data.language, item)}
                  selected={draft.item === item || (customLabels.includes(item) && choosingCustom)}
                  onClick={() => {
                    if (customLabels.includes(item)) {
                      setDraft({
                        ...draft,
                        item,
                        customItem: draft.customItem || (itemOptions.includes(draft.item) ? '' : draft.item) || '',
                      })
                      return
                    }
                    setDraft({ ...draft, item, customItem: '' })
                    if (draft.type === 'planted' || draft.type === 'visited' || draft.type === 'other') {
                      if (draft.type === 'other') go('amount')
                      else go('review')
                    } else if (needsQuantity) go('quantity')
                    else go('amount')
                  }}
                />
              ))}
            </div>
            {choosingCustom && (
              <div className="field" style={{ marginTop: 16 }}>
                <label htmlFor="custom-item">Type what it was</label>
                <input
                  id="custom-item"
                  className="input"
                  value={draft.customItem || ''}
                  onChange={(event) => setDraft({ ...draft, customItem: event.target.value })}
                  placeholder="For example, pepper"
                />
              </div>
            )}
            {choosingCustom && (
              <div className="actions">
                <Primary
                  disabled={!String(draft.customItem || '').trim()}
                  onClick={() => {
                    const name = String(draft.customItem || '').trim()
                    if (!name) return
                    setDraft({ ...draft, item: name, customItem: name })
                    goAfterItem()
                  }}
                >
                  Continue
                </Primary>
              </div>
            )}
          </Flow>
        )
      }

      case 'quantity':
        return (
          <Flow title={copy(data.language, 'howMany')} onBack={back} listening={listening} onListen={listen} listenText={`${copy(data.language, 'howMany')} ${itemLabel(data.language, draft.item)}`}>
            <h1 className="question">{copy(data.language, 'howMany')}</h1>
            <p className="lead">{draft.item ? `${itemLabel(data.language, draft.item)}. ${copy(data.language, 'tapNumbers')}` : copy(data.language, 'tapNumbers')}</p>
            <div className="amount-display" aria-live="polite">{draft.quantity || '0'} <span style={{ marginLeft: 8 }}>{copy(data.language, draft.unit || 'bags')}</span></div>
            <div className="chips" style={{ marginBottom: 14 }}>
              {['bags', 'baskets', 'bowls', 'pieces'].map((unit) => (
                <button key={unit} type="button" className="chip" aria-pressed={(draft.unit || 'bags') === unit} onClick={() => setDraft({ ...draft, unit })}>
                  {copy(data.language, unit)}
                </button>
              ))}
            </div>
            <Keypad
              onKey={(key) => setDraft({
                ...draft,
                quantityTouched: true,
                quantity: `${draft.editing && !draft.quantityTouched ? '' : draft.quantity || ''}${key}`.replace(/^0+(?=\d)/, '').slice(0, 6),
              })}
              onDelete={() => setDraft({ ...draft, quantityTouched: true, quantity: (draft.quantity || '').slice(0, -1) })}
            />
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                onClick={() => {
                  if (!draft.quantity || Number(draft.quantity) <= 0) {
                    setError('Enter how many. If you do not know, you can continue without the number.')
                    return
                  }
                  if (Number(draft.quantity) >= 1000 && needsMoney) {
                    go('amount')
                    return
                  }
                  if (needsMoney) go('amount')
                  else go('review')
                }}
              >
                {copy(data.language, 'next')}
              </Primary>
              <Secondary onClick={() => (needsMoney ? go('amount') : go('review'))}>{copy(data.language, 'dontKnowNumber')}</Secondary>
            </div>
          </Flow>
        )

      case 'amount':
        return (
          <Flow title={copy(data.language, 'amountLabel')} onBack={back} listening={listening} onListen={listen} listenText={draft.type === 'purchase' ? copy(data.language, 'howMuchSpent') : copy(data.language, 'howMuchSale')}>
            <h1 className="question">{draft.type === 'purchase' || (draft.type === 'other' && /cost|worker/i.test(draft.item || '')) ? copy(data.language, 'howMuchSpent') : draft.type === 'other' ? copy(data.language, 'howMuchWasIt') : copy(data.language, 'howMuchSale')}</h1>
            <p className="lead">{copy(data.language, 'tapNumbers')}</p>
            <div className="amount-display" aria-live="polite">{money(draft.amount || 0)}</div>
            <Keypad
              decimal
              onKey={(key) => {
                const current = draft.editing && !draft.amountTouched ? '' : draft.amount || ''
                if (key === '.' && current.includes('.')) return
                const next = `${current}${key}`
                if (next.includes('.') && next.split('.')[1].length > 2) return
                setDraft({ ...draft, amountTouched: true, amount: next.replace(/^0+(?=\d)/, '').slice(0, 10) })
              }}
              onDelete={() => setDraft({ ...draft, amountTouched: true, amount: (draft.amount || '').slice(0, -1) })}
            />
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary onClick={continueFromAmount}>{copy(data.language, 'next')}</Primary>
            </div>
          </Flow>
        )

      case 'checkNumber':
        return (
          <Flow title="Check the number" onBack={back} listening={listening} onListen={listen} listenText="Please check this number. Is it correct?">
            <Notice tone="warning" icon={AlertTriangle} title="Please check this number">
              You entered {needsMoney ? <strong>{money(draft.amount)}</strong> : null}
              {draft.quantity ? <> and <strong>{draft.quantity} {draft.unit}</strong></> : null}. This is larger than usual. Is it correct?
            </Notice>
            <div className="actions">
              <Primary onClick={() => (draft.type === 'sale' ? go('payment') : go('review'))}>Yes, the number is correct</Primary>
              <Secondary onClick={back}>Change the number</Secondary>
            </div>
          </Flow>
        )

      case 'payment':
        return (
          <Flow title={copy(data.language, 'paymentLabel')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'paidQuestion')}>
            <h1 className="question">{copy(data.language, 'paidQuestion')}</h1>
            <div className="stack">
              <Choice icon={CheckCircle2} title={copy(data.language, 'paidYes')} subtitle={copy(data.language, 'cashOrMomo')} selected={draft.payment === 'paid'} onClick={() => { setDraft({ ...draft, payment: 'paid', date: draft.date || todayISO() }); go(draft.fromChat ? 'review' : 'customer') }} />
              <Choice icon={HandCoins} title={copy(data.language, 'paidNo')} subtitle={copy(data.language, 'payLater')} selected={draft.payment === 'owed'} onClick={() => { setDraft({ ...draft, payment: 'owed' }); go('customer') }} />
            </div>
          </Flow>
        )

      case 'customer':
        return (
          <Flow title={copy(data.language, 'whoBought')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'whoBought')}>
            <h1 className="question">{draft.payment === 'owed' ? copy(data.language, 'whoOwes') : copy(data.language, 'whoBought')}</h1>
            <p className="lead">{draft.payment === 'owed' ? copy(data.language, 'writeNameOwe') : copy(data.language, 'skipOptional')}</p>
            <div className="field">
              <label htmlFor="person">Name</label>
              <input id="person" className="input" placeholder="For example, Kofi" value={draft.person || ''} onChange={(event) => setDraft({ ...draft, person: event.target.value })} />
            </div>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                onClick={() => {
                  if (draft.payment === 'owed' && !(draft.person || '').trim()) {
                    setError('Please write the name of the person who owes you, so you can remember.')
                    return
                  }
                  if (draft.fromChat) {
                    setDraft({ ...draft, date: draft.date || todayISO() })
                    go('review')
                    return
                  }
                  setDraft({ ...draft, date: draft.date || todayISO() })
                  go('review')
                }}
              >
                {copy(data.language, 'next')}
              </Primary>
              {draft.payment !== 'owed' && <Secondary onClick={() => { setDraft({ ...draft, person: '', date: draft.date || todayISO() }); go('review') }}>{copy(data.language, 'skip')}</Secondary>}
            </div>
          </Flow>
        )

      case 'date':
        return (
          <Flow title={copy(data.language, 'dayLabel')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'whenHappened')}>
            <h1 className="question">{copy(data.language, 'whenHappened')}</h1>
            <div className="stack">
              <Choice icon={CalendarDays} title={copy(data.language, 'today')} subtitle={formatDate(todayISO())} selected={draft.date === todayISO()} onClick={() => { setDraft({ ...draft, date: todayISO() }); go('review') }} />
              <Choice icon={CalendarDays} title={copy(data.language, 'yesterday')} subtitle={formatDate(todayISO(-1))} selected={draft.date === todayISO(-1)} onClick={() => { setDraft({ ...draft, date: todayISO(-1) }); go('review') }} />
            </div>
            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="date">Or choose another day</label>
              <input id="date" className="input" type="date" max={todayISO()} value={draft.date || todayISO()} onChange={(event) => setDraft({ ...draft, date: event.target.value })} />
            </div>
            <div className="actions">
              <Primary
                onClick={() => {
                  if (draft.date > todayISO()) {
                    setError('Please choose today or a day that has already passed.')
                    return
                  }
                  go('review')
                }}
              >
                Next
              </Primary>
            </div>
          </Flow>
        )

      case 'note':
        return (
          <Flow title="Extra details" onBack={back} listening={listening} onListen={listen} listenText="You can add a note, or say if you have a text message or receipt for this record. You can skip this.">
            <h1 className="question">Do you want to add anything else?</h1>
            <p className="lead">This is optional. You can skip it.</p>
            <div className="field">
              <label htmlFor="note">Note</label>
              <input id="note" className="input" value={draft.note || ''} placeholder="For example, sold at the market" onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
            </div>
            <h2 className="section-title">Do you have a text message or receipt for this?</h2>
            <div className="stack">
              <Choice title="No, I typed this myself" subtitle="I do not have a paper or text message" selected={!draft.evidence || draft.evidence === 'self'} onClick={() => setDraft({ ...draft, evidence: 'self' })} />
              <Choice title="Yes, I have a text message or receipt" subtitle="I can show it later" selected={draft.evidence === 'digital'} onClick={() => setDraft({ ...draft, evidence: 'digital' })} />
            </div>
            <div className="actions">
              <Primary onClick={() => go('review')}>Next</Primary>
              <Secondary onClick={() => { setDraft({ ...draft, note: '', evidence: 'self' }); go('review') }}>Skip</Secondary>
            </div>
          </Flow>
        )

      case 'review': {
        const record = buildRecord()
        return (
          <Flow title={copy(data.language, 'isCorrect')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'checkBeforeSave')}>
            <h1 className="question">{copy(data.language, 'isCorrect')}</h1>
            <p className="lead">{copy(data.language, 'checkBeforeSave')}</p>
            <ul className="review-list">
              <li><span>{copy(data.language, 'activity')}</span><strong>{typeTitle(record.type)}</strong></li>
              <li><span>{copy(data.language, 'details')}</span><strong>{itemLabel(data.language, record.item) || record.item}</strong></li>
              {record.quantity && <li><span>{copy(data.language, 'howManyLabel')}</span><strong>{record.quantity} {copy(data.language, record.unit || 'bags')}</strong></li>}
              {record.amount !== null && <li><span>{copy(data.language, 'amountLabel')}</span><strong>{money(record.amount)}</strong></li>}
              {record.type === 'sale' && <li><span>{copy(data.language, 'paymentLabel')}</span><strong>{record.payment === 'owed' ? copy(data.language, 'paidNo') : record.payment === 'paid' ? copy(data.language, 'paidYes') : 'Not said yet'}</strong></li>}
              {record.person && <li><span>{record.payment === 'owed' ? copy(data.language, 'whoOwes') : copy(data.language, 'whoBought')}</span><strong>{record.person}</strong></li>}
              <li><span>{copy(data.language, 'dayLabel')}</span><strong>{formatDate(record.date)}</strong></li>
              {record.note && <li><span>Note</span><strong>{record.note}</strong></li>}
            </ul>
            <div style={{ marginTop: 14 }}>
              <Notice icon={Lock} title={copy(data.language, 'privatePhone')}>
                {data.sharing === 'allowed' ? 'You allowed sharing. This record can be sent when internet is available.' : copy(data.language, 'staysPrivateUnless')}
              </Notice>
            </div>
            <div className="actions">
              <Primary
                onClick={() => {
                  if (record.type === 'sale' && record.payment !== 'paid' && record.payment !== 'owed') {
                    setError('Please say if the buyer has paid you.')
                    go('payment')
                    return
                  }
                  saveRecord(record)
                }}
              >
                {record.editing ? 'Save changes' : copy(data.language, 'saveRecord')}
              </Primary>
              <Secondary onClick={() => go('date')}>{copy(data.language, 'changeDay')}</Secondary>
              <Secondary onClick={() => go('note')}>{copy(data.language, 'addNote')}</Secondary>
            </div>
          </Flow>
        )
      }

      case 'duplicate':
        return (
          <Flow title="Check this record" onBack={back} listening={listening} onListen={listen} listenText="You already saved a record like this on the same day. Is this a new one?">
            <Notice tone="warning" icon={AlertTriangle} title="You already have a record like this">
              A record with the same details and the same day is already saved. Is this a different activity?
            </Notice>
            <div className="actions">
              <Primary onClick={() => saveRecord(draft.pending, true)}>Yes, save it as a new record</Primary>
              <Secondary onClick={() => { setDraft({}); resetTo('records') }}>No, show my saved records</Secondary>
            </div>
          </Flow>
        )

      case 'saved':
        return (
          <Flow title={copy(data.language, 'done')} listening={listening} onListen={listen} listenText={copy(data.language, 'recordSaved')}>
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">{selectedRecord?.changed ? 'Your changes are saved' : copy(data.language, 'recordSaved')}</h1>
              {selectedRecord && <p className="lead">{selectedRecord.title}{selectedRecord.amount !== null ? ` · ${money(selectedRecord.amount)}` : ''}</p>}
              <p className="lead">This is saved on this phone. Today’s record is done.</p>
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('home')}>{copy(data.language, 'done')}</Primary>
              {selectedRecord?.type === 'sale' && <Secondary onClick={() => go('receipt')}><Receipt size={22} aria-hidden="true" /> {copy(data.language, 'makeReceipt')}</Secondary>}
            </div>
          </Flow>
        )

      case 'quietSaved':
        return (
          <Flow title={copy(data.language, 'done')} listening={listening} onListen={listen} listenText={copy(data.language, 'nothingFine')}>
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">{copy(data.language, 'savedToday')}</h1>
              <p className="lead">{copy(data.language, 'nothingFine')}</p>
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('activities')}>{copy(data.language, 'seeActivities')}</Primary>
              <Secondary onClick={() => resetTo('home')}>{copy(data.language, 'done')}</Secondary>
            </div>
          </Flow>
        )

      case 'receipt':
        return (
          <Flow title="Receipt" onBack={back} listening={listening} onListen={listen} listenText="This is a receipt for your sale. The sale is already saved, even if the buyer does not reply.">
            <h1 className="question">Receipt</h1>
            <div className="receipt">
              <h2>CAPTR receipt</h2>
              <p className="receipt-credit">CAPTR by LbH</p>
              <p className="hint" style={{ textAlign: 'center' }}>Receipt number {selectedRecord ? selectedRecord.id.toUpperCase() : ''}</p>
              <ul className="review-list" style={{ marginTop: 14, border: 0 }}>
                <li><span>Sold by</span><strong>{data.profileDetails.fullName || data.name}</strong></li>
                <li><span>Item</span><strong>{selectedRecord?.item}</strong></li>
                {selectedRecord?.quantity && <li><span>How many</span><strong>{selectedRecord.quantity} {selectedRecord.unit}</strong></li>}
                <li><span>Amount</span><strong>{money(selectedRecord?.amount)}</strong></li>
                <li><span>Payment</span><strong>{selectedRecord?.payment === 'owed' ? 'Still to be paid' : 'Paid'}</strong></li>
                {selectedRecord?.person && <li><span>Buyer</span><strong>{selectedRecord.person}</strong></li>}
                <li><span>Day</span><strong>{formatDate(selectedRecord?.date)}</strong></li>
              </ul>
            </div>
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="Your sale is already saved">
                The buyer does not need to confirm this receipt. You can show it or send it if you want.
              </Notice>
            </div>
            <div className="actions">
              <Primary
                onClick={() => {
                  if (!data.online) {
                    setToast('No internet now. The receipt is saved, and you can send it later.')
                    return
                  }
                  setDraft({ ...draft, sentKind: 'receipt' })
                  go('sentConfirmation')
                }}
              >
                Send receipt by text message
              </Primary>
              <Secondary onClick={() => window.print()}>Print receipt</Secondary>
              <Secondary onClick={() => resetTo('home')}>Done</Secondary>
            </div>
          </Flow>
        )

      case 'records': {
        const filters = [
          ['all', copy(data.language, 'allFilter')],
          ['sale', copy(data.language, 'sales')],
          ['purchase', copy(data.language, 'purchases')],
          ['farm', copy(data.language, 'farmWork')],
          ['owed', copy(data.language, 'owedToMe')],
        ]
        const visible = data.records.filter((record) => {
          if (recordFilter === 'all') return true
          if (recordFilter === 'farm') return ['planted', 'harvested', 'visited'].includes(record.type)
          if (recordFilter === 'owed') return record.payment === 'owed'
          return record.type === recordFilter
        })
        return (
          <Flow title={copy(data.language, 'records')} onBack={back} listening={listening} onListen={listen} listenText={`${copy(data.language, 'records')}. ${copy(data.language, 'moneyIn')} ${money(totals.received)}. ${copy(data.language, 'moneyOut')} ${money(totals.spent)}. ${copy(data.language, 'stillOwed')} ${money(totals.owed)}.`}>
            <h1 className="question">{copy(data.language, 'records')}</h1>
            <div className="product-pots" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <button type="button" className="product-pot" onClick={() => go('summary')}>
                <span>{copy(data.language, 'moneyIn')}</span>
                <strong>{money(totals.received)}</strong>
              </button>
              <button type="button" className="product-pot" onClick={() => go('summary')}>
                <span>{copy(data.language, 'moneyOut')}</span>
                <strong>{money(totals.spent)}</strong>
              </button>
              <button type="button" className="product-pot" onClick={() => setRecordFilter('owed')}>
                <span>{copy(data.language, 'stillOwed')}</span>
                <strong>{money(totals.owed)}</strong>
              </button>
            </div>
            <p className="product-note">{copy(data.language, 'onlyThisPhone')}</p>
            <div className="actions" style={{ marginTop: 0 }}>
              <Primary onClick={() => go('recordHub')}>{copy(data.language, 'recordSomething')}</Primary>
            </div>
            <div className="chips" style={{ margin: '0 0 16px' }} aria-label="Show records">
              {filters.map(([id, label]) => (
                <button key={id} type="button" className="chip" aria-pressed={recordFilter === id} onClick={() => setRecordFilter(id)}>{label}</button>
              ))}
            </div>
            {visible.length === 0 ? (
              <div className="card empty">{copy(data.language, 'noRecords')}</div>
            ) : (
              <div className="stack">
                {visible.map((record) => (
                  <RecordRow key={record.id} record={record} onClick={() => { setSelectedId(record.id); go('recordDetail') }} />
                ))}
              </div>
            )}
          </Flow>
        )
      }

      case 'summary':
        return (
          <Flow title="My business" onBack={back} listening={listening} onListen={listen} listenText={`Money received ${money(totals.received)}. Money spent ${money(totals.spent)}. Money people still owe you ${money(totals.owed)}.`}>
            <h1 className="question">My business</h1>
            <p className="lead">From what you saved.</p>
            <div className="stack">
              <div className="summary-box figure"><span>Money in</span><strong>{money(totals.received)}</strong></div>
              <div className="summary-box figure"><span>Money out</span><strong>{money(totals.spent)}</strong></div>
              <div className="summary-box figure"><span>Still owed</span><strong>{money(totals.owed)}</strong></div>
              <div className="summary-box figure"><span>Money left</span><strong>{money(totals.received - totals.spent)}</strong></div>
            </div>
            {totals.owed > 0 && (
              <>
                <h2 className="section-title">Who still owes me?</h2>
                <div className="stack">
                  {data.records.filter((record) => record.payment === 'owed').map((record) => (
                    <RecordRow key={record.id} record={record} onClick={() => { setSelectedId(record.id); go('recordDetail') }} />
                  ))}
                </div>
              </>
            )}
          </Flow>
        )

      case 'recordDetail':
        if (!selectedRecord) {
          return (
            <Flow title="Record" onBack={back} listening={listening} onListen={listen}>
              <p className="lead">This record could not be found.</p>
              <Primary onClick={() => resetTo('records')}>See my records</Primary>
            </Flow>
          )
        }
        return (
          <Flow title="Record details" onBack={back} listening={listening} onListen={listen} listenText={`${selectedRecord.title}. ${formatDate(selectedRecord.date)}.`}>
            <h1 className="question">{selectedRecord.title}</h1>
            <ul className="review-list">
              <li><span>What happened</span><strong>{typeTitle(selectedRecord.type)}</strong></li>
              <li><span>Details</span><strong>{selectedRecord.item}</strong></li>
              {selectedRecord.quantity && <li><span>How many</span><strong>{selectedRecord.quantity} {Number(selectedRecord.quantity) === 1 && selectedRecord.unit?.endsWith('s') ? selectedRecord.unit.slice(0, -1) : selectedRecord.unit}</strong></li>}
              {selectedRecord.amount !== null && <li><span>Amount</span><strong>{money(selectedRecord.amount)}</strong></li>}
              {selectedRecord.type === 'sale' && <li><span>Payment</span><strong>{selectedRecord.payment === 'owed' ? 'Still owes me' : 'Paid'}</strong></li>}
              {selectedRecord.person && <li><span>Person</span><strong>{selectedRecord.person}</strong></li>}
              <li><span>Day</span><strong>{formatDate(selectedRecord.date)}</strong></li>
              {selectedRecord.note && <li><span>Note</span><strong>{selectedRecord.note}</strong></li>}
              <li><span>How it was saved</span><strong>{selectedRecord.evidence === 'digital' ? 'Text message or receipt' : selectedRecord.evidence === 'confirmed' ? 'Someone else confirmed this' : 'You wrote it'}{selectedRecord.enteredBy ? ` · ${selectedRecord.enteredBy}` : ''}</strong></li>
              <li><span>Who can see it</span><strong>{selectedRecord.sharing === 'shared' ? 'You allowed sharing' : 'Only this phone'}</strong></li>
              {selectedRecord.enteredBy && <li><span>Entered by</span><strong>{selectedRecord.enteredBy}</strong></li>}
              {selectedRecord.changed && <li><span>Corrected</span><strong>{formatDate(selectedRecord.changed)}</strong></li>}
            </ul>
            {selectedRecord.corrections?.length > 0 && (
              <>
                <h2 className="section-title">Correction history</h2>
                <ul className="review-list">
                  {selectedRecord.corrections.map((item, index) => (
                    <li key={`${item.date}-${index}`}><span>{formatDate(item.date)}</span><strong>Before correction: {item.before}</strong></li>
                  ))}
                </ul>
              </>
            )}
            <div className="actions">
              {selectedRecord.payment === 'owed' && (
                <Primary
                  onClick={() => {
                    update((current) => ({ records: current.records.map((item) => (item.id === selectedRecord.id ? { ...item, payment: 'paid' } : item)) }))
                    setToast(`${selectedRecord.person || 'The buyer'} is marked as paid.`)
                  }}
                >
                  Mark as paid
                </Primary>
              )}
              {selectedRecord.type === 'sale' && <Secondary onClick={() => go('receipt')}><Receipt size={22} aria-hidden="true" /> Make a receipt</Secondary>}
              <Secondary onClick={() => { setDraft({ ...selectedRecord, editing: true, quantityTouched: false, amountTouched: false, amount: selectedRecord.amount === null ? '' : String(selectedRecord.amount), quantity: selectedRecord.quantity || '' }); go('item') }}>Correct this record</Secondary>
            </div>
          </Flow>
        )

      case 'more':
        return (
          <Flow title="More" onBack={back} listening={listening} onListen={listen} listenText="More. Open only what you need.">
            <h1 className="question">More</h1>
            <div className="stack">
              <Choice icon={BookOpen} title="My business" onClick={() => go('summary')} />
              <Choice icon={Package} title="What I have left" onClick={() => go('stock')} />
              <Choice icon={Receipt} title="Receipts" onClick={() => go('receipts')} />
              <Choice icon={ClipboardList} title="My records" onClick={() => { setRecordFilter('all'); go('records') }} />
              <Choice icon={CalendarDays} title="My 30 day records" subtitle={`${challengeActive} of 30 days recorded`} onClick={() => go('progress')} />
              <Choice icon={Mic} title="Meetings" onClick={() => go('meetings')} />
              <Choice icon={Users} title="My group" onClick={() => go('group')} />
              <Choice icon={Package} title="Loans and other help" onClick={() => go('services')} />
              <Choice icon={HandCoins} title="Ask for help" onClick={() => { setDraft({ requestType: '' }); go('serviceRequest') }} />
              <Choice icon={GraduationCap} title="Learning" onClick={() => go('learning')} />
              <Choice icon={CircleHelp} title="I need help" onClick={() => go('help')} />
              <Choice icon={Smartphone} title="Settings" onClick={() => go('settings')} />
            </div>
          </Flow>
        )

      case 'profile': {
        const about = [
          ['personal', copy(data.language, 'yourName'), data.profileDetails.fullName || data.name || copy(data.language, 'addWhenWant'), User],
          ['business', copy(data.language, 'yourWork'), data.profile.business ? copy(data.language, data.business === 'trader' ? 'traderType' : data.business === 'service' ? 'serviceType' : data.business === 'other' ? 'otherBiz' : 'farmerType') : copy(data.language, 'businessHint'), Briefcase],
          ['location', copy(data.language, 'yourTown'), data.profileDetails.town || copy(data.language, 'addWhenWant'), MapPin],
        ]
        const later = [
          ['identity', copy(data.language, 'ghanaCard'), copy(data.language, 'onlyIfService'), FileText],
          ['photo', copy(data.language, 'yourPhoto'), copy(data.language, 'onlyIfPartner'), Camera],
          ['preferences', copy(data.language, 'sharing'), data.sharing === 'allowed' ? 'You allowed sharing' : copy(data.language, 'stayPrivate'), ShieldCheck],
        ]
        const aboutDone = aboutYouParts(data).filter(Boolean).length
        const next = nextAboutYou(data)
        const openPart = (id) => {
          if (id === 'preferences') go('sharing')
          else if (id === 'photo') go('photo')
          else {
            setDraft({ ...draft, profilePart: id })
            go('profilePart')
          }
        }
        return (
          <Flow title={copy(data.language, 'myProfile')} onBack={back} listening={listening} onListen={listen} listenText={next ? `${copy(data.language, 'myProfile')}. ${aboutDone} ${copy(data.language, 'ofWord')} 3.` : copy(data.language, 'aboutSaved')}>
            <h1 className="question">{copy(data.language, 'myProfile')}</h1>
            <div className="profile-progress">
              <strong>{aboutDone} {copy(data.language, 'ofWord')} 3</strong>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${(aboutDone / 3) * 100}%` }} /></div>
              <p>{next ? next.detail : copy(data.language, 'aboutSaved')}</p>
            </div>
            {next && (
              <div className="actions" style={{ marginTop: 0 }}>
                <Primary onClick={() => openPart(next.id)}>{next.title}</Primary>
              </div>
            )}
            <h2 className="section-title">{copy(data.language, 'aboutYou')}</h2>
            <div className="stack">
              {about.map(([id, title, subtitle, Icon]) => (
                <Choice
                  key={id}
                  icon={aboutYouParts(data)[about.findIndex((item) => item[0] === id)] ? CheckCircle2 : Icon}
                  title={title}
                  subtitle={subtitle}
                  onClick={() => openPart(id)}
                />
              ))}
            </div>
            <h2 className="section-title">{copy(data.language, 'onlyIfPartner')}</h2>
            <div className="stack">
              {later.map(([id, title, subtitle, Icon]) => (
                <Choice
                  key={id}
                  icon={data.profile[id] ? CheckCircle2 : Icon}
                  title={title}
                  subtitle={data.profile[id] ? `Added. ${subtitle}` : subtitle}
                  onClick={() => openPart(id)}
                />
              ))}
              <Choice icon={Smartphone} title={copy(data.language, 'settings')} subtitle={copy(data.language, 'settingsHint')} onClick={() => go('settings')} />
            </div>
          </Flow>
        )
      }

      case 'profilePart': {
        const part = draft.profilePart
        const details = data.profileDetails
        return (
          <Flow title="My profile" onBack={back} listening={listening} onListen={listen} listenText="Add your details. You can skip this and come back later.">
            <h1 className="question">
              {part === 'personal' ? 'Your name' : part === 'business' ? 'Your work' : part === 'location' ? 'Where do you work?' : 'Ghana Card'}
            </h1>
            {part === 'personal' && <p className="lead">Write the name you want Home to use. Age can wait.</p>}
            {part === 'business' && <p className="lead">Choose your work. You can change it later.</p>}
            {part === 'location' && <p className="lead">Write your town or community. You can skip this.</p>}
            {part === 'personal' && (
              <div className="stack">
                <div className="field">
                  <label htmlFor="fullName">Your full name</label>
                  <input id="fullName" className="input" value={details.fullName} onChange={(e) => update({ profileDetails: { ...details, fullName: e.target.value } })} />
                </div>
                <div className="field">
                  <label htmlFor="age">Your age, if you want</label>
                  <input id="age" className="input" inputMode="numeric" value={details.age} onChange={(e) => update({ profileDetails: { ...details, age: e.target.value.replace(/\D/g, '').slice(0, 3) } })} />
                </div>
              </div>
            )}
            {part === 'business' && (
              <div className="stack">
                {BUSINESS_TYPES.map((item) => (
                  <Choice key={item.id} icon={item.icon} title={item.title} selected={data.business === item.id} onClick={() => update({ business: item.id })} />
                ))}
                <div className="field">
                  <label htmlFor="years">How many years have you been doing this work?</label>
                  <input id="years" className="input" inputMode="numeric" value={details.years} onChange={(e) => update({ profileDetails: { ...details, years: e.target.value.replace(/\D/g, '').slice(0, 2) } })} />
                </div>
              </div>
            )}
            {part === 'location' && (
              <div className="stack">
                <div className="field">
                  <label htmlFor="town">Town or community</label>
                  <input id="town" className="input" placeholder="For example, Techiman" value={details.town} onChange={(e) => update({ profileDetails: { ...details, town: e.target.value } })} />
                </div>
                {data.business === 'farmer' && (
                  <div className="field">
                    <label htmlFor="crop">Main crop</label>
                    <input id="crop" className="input" value={details.crop} onChange={(e) => update({ profileDetails: { ...details, crop: e.target.value } })} />
                  </div>
                )}
              </div>
            )}
            {part === 'identity' && (
              <div className="stack">
                <Notice icon={ShieldCheck} title="Only when a service needs it">
                  You do not need a Ghana Card to use CAPTR. Add it only if you choose to, for a service that asks for it.
                </Notice>
                <div className="photo-guide">
                  <Camera size={48} aria-hidden="true" />
                  <strong>{draft.cardTaken || data.profile.identity ? 'Check the photo of your Ghana Card' : 'Photo of your Ghana Card'}</strong>
                  <span>{draft.cardTaken ? 'Are all four corners visible and is the text clear?' : 'Place the card flat, in good light, with all four corners visible.'}</span>
                </div>
              </div>
            )}
            <div className="actions">
              {part === 'identity' && !draft.cardTaken ? (
                <Primary onClick={() => setDraft({ ...draft, cardTaken: true })}>Take photo of Ghana Card</Primary>
              ) : (
                <Primary
                  onClick={() => {
                    if (part === 'personal' && !details.fullName.trim()) {
                      setError('Write your name, or tap Skip for now.')
                      return
                    }
                    if (part === 'location' && !details.town.trim()) {
                      setError('Write the name of your town or community, or tap Skip for now.')
                      return
                    }
                    update({
                      name: part === 'personal' ? details.fullName.trim() : data.name,
                      profile: { ...data.profile, [part]: true },
                    })
                    setDraft({ ...draft, cardTaken: false })
                    setToast(part === 'identity' ? 'Ghana Card photo saved.' : part === 'personal' ? 'Saved. Home can greet you now.' : 'Saved.')
                    back()
                  }}
                >
                  {part === 'identity' ? 'Save this photo' : 'Save'}
                </Primary>
              )}
              {part === 'identity' && draft.cardTaken && (
                <Secondary onClick={() => setDraft({ ...draft, cardTaken: false })}>Take the photo again</Secondary>
              )}
              <Secondary onClick={back}>Skip for now</Secondary>
            </div>
            {error && <ErrorBox text={error} />}
          </Flow>
        )
      }

      case 'photo':
        return (
          <Flow title="Your photo" onBack={back} listening={listening} onListen={listen} listenText="Take a clear photo of your face. Face the light. Keep your face inside the oval.">
            <h1 className="question">Your photo</h1>
            <p className="lead">Some partners ask for a photo. You can add it later.</p>
            <div className="photo-guide">
              <div className="face-oval" aria-hidden="true" />
              <strong>{data.profile.photo ? 'Photo added' : 'Keep your face inside the oval'}</strong>
            </div>
            <div className="stack" style={{ marginTop: 14 }}>
              <Notice icon={Camera} title="For a clear photo">Face the light. Look at the camera. Remove anything that covers your face. Check the photo before you save it.</Notice>
            </div>
            <div className="actions">
              {!draft.photoTaken ? (
                <Primary onClick={() => setDraft({ ...draft, photoTaken: true })}>
                  {data.profile.photo ? 'Take the photo again' : 'Take photo'}
                </Primary>
              ) : (
                <>
                  <Notice icon={CheckCircle2} title="Check your photo">
                    Is your face clear and inside the oval? You can save it or take it again.
                  </Notice>
                  <Primary onClick={() => { update({ profile: { ...data.profile, photo: true } }); setDraft({ ...draft, photoTaken: false }); setToast('Photo saved.'); back() }}>
                    Save this photo
                  </Primary>
                  <Secondary onClick={() => setDraft({ ...draft, photoTaken: false })}>Take the photo again</Secondary>
                </>
              )}
              <Secondary onClick={back}>Skip for now</Secondary>
            </div>
          </Flow>
        )

      case 'group':
        return (
          <Flow title={copy(data.language, 'cooperatives')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'joiningChoice')}>
            <h1 className="question">{copy(data.language, 'cooperatives')}</h1>
            {data.membership === 'member' ? (
              <MemberGroup data={data} update={update} go={go} />
            ) : (
              <>
                <p className="lead">{data.membership === 'requested' ? copy(data.language, 'notYet') : copy(data.language, 'joiningChoice')}</p>
                {data.membership === 'requested' && (
                  <div style={{ marginBottom: 14 }}>
                    <Notice tone="warning" icon={CalendarDays} title="Waiting for the group leader">
                      You asked to join Afram Plains Farmers Group. You become a member only after the leader accepts.
                    </Notice>
                  </div>
                )}
                <div className="stack">
                  <Choice icon={Users} title={copy(data.language, 'groupNear')} subtitle="Afram Plains Farmers Group" onClick={() => go('groupDetails')} />
                  <Choice icon={UserPlus} title={copy(data.language, 'iHaveCode')} subtitle={copy(data.language, 'codeFromLeader')} onClick={() => go('inviteCode')} />
                  <Choice
                    icon={ClipboardList}
                    title={copy(data.language, 'wantLead')}
                    subtitle={data.leaderStatus === 'waiting' ? 'LbH is checking your request' : copy(data.language, 'askIfLead')}
                    onClick={() => go(data.leaderStatus === 'none' ? 'leaderApply' : 'leaderStatus')}
                  />
                </div>
              </>
            )}
          </Flow>
        )

      case 'groupDetails':
        return (
          <Flow title="Group details" onBack={back} listening={listening} onListen={listen} listenText="Afram Plains Farmers Group. Joining is your choice.">
            <h1 className="question">Afram Plains Farmers Group</h1>
            <ul className="review-list">
              <li><span>Area</span><strong>Afram Plains</strong></li>
              <li><span>Leader</span><strong>Joseph Owusu</strong></li>
              <li><span>Members</span><strong>120</strong></li>
              <li><span>What members get</span><strong>Training, group buying and group planning</strong></li>
              <li><span>Group payment</span><strong>Ask the leader about any money to pay before joining</strong></li>
              <li><span>Your records</span><strong>The leader cannot see your private sales</strong></li>
            </ul>
            <div className="actions">
              {data.membership === 'requested' ? (
                <Notice tone="warning" icon={CalendarDays} title="Request sent">Waiting for the group leader to accept.</Notice>
              ) : (
                <Primary
                  onClick={() => {
                    update((current) => ({
                      membership: 'requested',
                      joinRequests: current.joinRequests.some((item) => item.id === 'owner-request')
                        ? current.joinRequests.map((item) => (item.id === 'owner-request' ? { ...item, status: 'waiting' } : item))
                        : [{ id: 'owner-request', name: current.profileDetails.fullName, status: 'waiting' }, ...current.joinRequests],
                    }))
                    go('joinSent')
                  }}
                >
                  Ask to join this group
                </Primary>
              )}
              <Secondary onClick={back}>Not now</Secondary>
            </div>
          </Flow>
        )

      case 'joinSent':
        return (
          <Flow title="Request sent" listening={listening} onListen={listen} listenText="Your request was sent. You are not a member until the leader accepts.">
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">Your request was sent</h1>
              <p className="lead">The leader of Afram Plains Farmers Group will look at it. You are not a member until the leader accepts.</p>
            </div>
            <div className="actions">
              <Primary onClick={() => { resetTo('home'); go('group') }}>Done</Primary>
            </div>
          </Flow>
        )

      case 'inviteCode':
        return (
          <Flow title="Invitation code" onBack={back} listening={listening} onListen={listen} listenText="Enter the invitation code from your group leader.">
            <h1 className="question">Enter your invitation code</h1>
            <p className="lead">Your group leader can give you this code.</p>
            <div className="field">
              <label htmlFor="invite">Invitation code</label>
              <input id="invite" className="input" value={draft.invite || ''} onChange={(e) => setDraft({ ...draft, invite: e.target.value.toUpperCase() })} placeholder="For example, APF120" />
            </div>
            <p className="hint" style={{ marginTop: 8 }}>Demo code: APF120</p>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                onClick={() => {
                  if ((draft.invite || '').trim() !== 'APF120') {
                    setError('That code was not found. Check the code with your group leader. The demo code is APF120.')
                    return
                  }
                  go('groupDetails')
                }}
              >
                Check code
              </Primary>
            </div>
          </Flow>
        )

      case 'leaderApply':
        return (
          <Flow title="Ask to lead a group" onBack={back} listening={listening} onListen={listen} listenText="Ask to lead a group. Enter the group name and area. LbH will check your request.">
            <h1 className="question">Ask to lead a group</h1>
            <p className="lead">LbH will check your request. You can lead the group only after LbH says yes.</p>
            <div className="stack">
              <div className="field">
                <label htmlFor="groupName">Name of the group</label>
                <input id="groupName" className="input" value={draft.groupName || ''} onChange={(e) => setDraft({ ...draft, groupName: e.target.value })} placeholder="For example, Nkoranza Maize Growers" />
              </div>
              <div className="field">
                <label htmlFor="groupArea">Area or community</label>
                <input id="groupArea" className="input" value={draft.groupArea || ''} onChange={(e) => setDraft({ ...draft, groupArea: e.target.value })} placeholder="For example, Nkoranza" />
              </div>
              <div className="field">
                <label htmlFor="groupContact">Contact phone number</label>
                <input id="groupContact" className="input" inputMode="tel" value={draft.groupContact ?? data.phone ?? ''} onChange={(e) => setDraft({ ...draft, groupContact: e.target.value.replace(/[^\d +]/g, '') })} placeholder="For example, 024 000 0000" />
              </div>
            </div>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                onClick={() => {
                  if (!(draft.groupName || '').trim() || !(draft.groupArea || '').trim()) {
                    setError('Please enter the group name and the area.')
                    return
                  }
                  if (String(draft.groupContact ?? data.phone ?? '').replace(/\D/g, '').length < 9) {
                    setError('Please enter a contact phone number.')
                    return
                  }
                  update((current) => ({
                    leaderStatus: 'waiting',
                    leaderGroup: draft.groupName.trim(),
                    leaderApplications: [
                      ...current.leaderApplications.filter((item) => item.id !== 'owner-application'),
                      { id: 'owner-application', name: current.profileDetails.fullName, group: draft.groupName.trim(), area: draft.groupArea.trim(), contact: String(draft.groupContact ?? current.phone ?? ''), status: 'waiting' },
                    ],
                  }))
                  go('leaderStatus')
                }}
              >
                Send my request
              </Primary>
            </div>
          </Flow>
        )

      case 'leaderStatus':
        return (
          <Flow title="Your request" onBack={back} listening={listening} onListen={listen} listenText={`Your request to lead ${data.leaderGroup || 'a group'} is waiting for LbH to check it.`}>
            <h1 className="question">
              {data.leaderStatus === 'approved' ? 'LbH said yes' : data.leaderStatus === 'more' ? 'LbH needs more information' : data.leaderStatus === 'rejected' ? 'LbH did not say yes' : 'Waiting for LbH to check'}
            </h1>
            <ul className="review-list">
              <li><span>Group</span><strong>{data.leaderGroup || 'Your group'}</strong></li>
              <li><span>Status</span><strong>{data.leaderStatus === 'approved' ? 'Yes' : data.leaderStatus === 'more' ? 'More information needed' : data.leaderStatus === 'rejected' ? 'No' : 'Waiting'}</strong></li>
              <li><span>Leader tools</span><strong>{data.leaderStatus === 'approved' ? 'You can use them' : 'You can use them after LbH says yes'}</strong></li>
            </ul>
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="Your own records stay yours">
                You can keep using CAPTR for your business while you wait.
              </Notice>
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('home')}>Go to home</Primary>
            </div>
          </Flow>
        )

      case 'wallet': {
        const wallet = walletState(data)
        return (
          <Flow title={copy(data.language, 'wallet')} onBack={back} listening={listening} onListen={listen} listenText={`${copy(data.language, 'wallet')}. ${copy(data.language, 'moneyYouHave')} ${money(wallet.individual + wallet.group)}.`}>
            <h1 className="question">{copy(data.language, 'wallet')}</h1>
            <div className="product-hero">
              <span>{data.online ? copy(data.language, 'moneyYouHave') : 'Last money counted'}</span>
              <strong>{money(wallet.individual + wallet.group)}</strong>
            </div>
            {!data.online && (
              <div style={{ marginBottom: 14 }}>
                <Notice tone="warning" icon={WifiOff} title="No internet">
                  This is the last confirmed amount. A payment waits until there is internet.
                </Notice>
              </div>
            )}
            <div className="product-pots">
              <button type="button" className="product-pot" onClick={() => go('walletIndividual')}>
                <span>{copy(data.language, 'moneyIKeep')}</span>
                <strong>{money(wallet.individual)}</strong>
              </button>
              {(data.membership === 'member' || wallet.group > 0) && (
                <button type="button" className="product-pot" onClick={() => go('walletGroup')}>
                  <span>Group money</span>
                  <strong>{money(wallet.group)}</strong>
                </button>
              )}
            </div>
            <div className="product-actions-row">
              <Primary onClick={() => { setDraft({ ...draft, walletAmount: '', walletTarget: 'individual', walletAction: 'save' }); go('walletAmount') }}>{copy(data.language, 'putMoneyIn')}</Primary>
              <Secondary onClick={() => { setDraft({ ...draft, walletAmount: '', walletTarget: 'individual', walletAction: 'withdraw' }); go('walletAmount') }}>{copy(data.language, 'takeMoneyOut')}</Secondary>
            </div>
            <h2 className="section-title">{copy(data.language, 'latest')}</h2>
            <div className="stack">
              {wallet.history.length === 0 && <div className="card empty">{copy(data.language, 'nothingYet')}</div>}
              {wallet.history.slice(0, 3).map((item) => (
                <div className="record" key={item.id}>
                  <span className="choice-icon"><Coins size={26} aria-hidden="true" /></span>
                  <span className="record-body">
                    <span className="record-title">{walletTitle(item.title)}</span>
                    <span className="record-meta">{formatDate(item.date)}</span>
                  </span>
                  <span className="record-amount">{money(item.amount)}</span>
                </div>
              ))}
            </div>
            <div className="stack" style={{ marginTop: 14 }}>
              {data.membership === 'member' && (
                <Choice icon={HandCoins} title="Group dues" subtitle={wallet.duesStatus === 'paid' ? 'Paid' : wallet.duesStatus === 'waiting' ? 'Waiting for internet' : 'GH₵20 due on 31 Dec'} onClick={() => go('walletDues')} />
              )}
              <Choice icon={Receipt} title={copy(data.language, 'seeWhatHappened')} onClick={() => go('walletHistory')} />
              <Choice icon={Coins} title={copy(data.language, 'moneyIWantToKeep')} subtitle={wallet.goal ? money(wallet.goal) : copy(data.language, 'setIfWant')} onClick={() => { setDraft({ ...draft, walletAmount: String(wallet.goal || ''), walletAction: 'goal' }); go('walletGoal') }} />
            </div>
          </Flow>
        )
      }

      case 'walletIndividual':
      case 'walletGroup': {
        const wallet = walletState(data)
        const group = screen === 'walletGroup'
        const balance = group ? wallet.group : wallet.individual
        const history = wallet.history.filter((item) => item.kind === (group ? 'group' : 'individual'))
        const goalPart = Math.min(100, (wallet.individual / wallet.goal) * 100)
        return (
          <Flow title={group ? 'Group money' : 'Money I keep'} onBack={back} listening={listening} onListen={listen} listenText={`${group ? 'Group money. Your share is' : 'Money I keep. You have'} ${money(balance)}.`}>
            <h1 className="question">{group ? 'Group money' : 'Money I keep'}</h1>
            <div className="summary-box figure">
              <span>{group ? 'Your share of group money' : 'Money you keep'}</span>
              <strong className="wallet-amount">{money(balance)}</strong>
              {group && <span>{data.membership === 'member' ? 'Afram Plains Farmers Group.' : 'Group money stays private.'}</span>}
            </div>
            {!group && (
              <div className="card" style={{ marginTop: 14 }}>
                <strong>Money I want to keep: {money(wallet.goal)}</strong>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${goalPart}%` }} /></div>
                <p className="hint">{money(wallet.individual)} of {money(wallet.goal)} kept.</p>
                <Secondary onClick={() => { setDraft({ ...draft, walletAmount: String(wallet.goal), walletAction: 'goal' }); go('walletGoal') }}>Change this amount</Secondary>
              </div>
            )}
            <h2 className="section-title">What happened</h2>
            <div className="stack">
              {history.map((item) => (
                <div className="record" key={item.id}>
                  <span className="choice-icon"><Coins size={26} aria-hidden="true" /></span>
                  <span className="record-body">
                    <span className="record-title">{walletTitle(item.title)}</span>
                    <span className="record-meta">{formatDate(item.date)}</span>
                    <span className={`tag ${item.status === 'Confirmed' ? 'saved' : 'wait'}`} style={{ marginTop: 6 }}>{walletStatus(item.status)}</span>
                  </span>
                  <span className="record-amount">{money(item.amount)}</span>
                </div>
              ))}
            </div>
            <div className="actions">
              <Primary onClick={() => { setDraft({ ...draft, walletAmount: '', walletTarget: group ? 'group' : 'individual', walletAction: 'save' }); go('walletAmount') }}>
                {group ? 'Add to group money' : 'Put money in'}
              </Primary>
            </div>
          </Flow>
        )
      }

      case 'walletGoal':
        return (
          <Flow title="Money I want to keep" onBack={back} listening={listening} onListen={listen} listenText="Choose the amount of money you want to keep. You can change it later.">
            <h1 className="question">How much money do you want to keep?</h1>
            <p className="lead">You can change this later.</p>
            <div className="amount-display">{money(draft.walletAmount || 0)}</div>
            <Keypad
              onKey={(key) => setDraft({ ...draft, walletAmount: `${draft.walletAmount || ''}${key}`.replace(/^0+(?=\d)/, '').slice(0, 8) })}
              onDelete={() => setDraft({ ...draft, walletAmount: (draft.walletAmount || '').slice(0, -1) })}
            />
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary onClick={() => {
                if (Number(draft.walletAmount || 0) <= 0) {
                  setError('Enter the amount you want to keep.')
                  return
                }
                update({ wallet: { ...walletState(data), goal: Number(draft.walletAmount) } })
                setToast('The amount you want to keep is saved.')
                back()
              }}>Save my goal</Primary>
            </div>
          </Flow>
        )

      case 'walletDues': {
        const wallet = walletState(data)
        return (
          <Flow title="Group dues" onBack={back} listening={listening} onListen={listen} listenText={`Group dues. The amount is 20 Ghana cedis, due on 31 December 2026. Status: ${wallet.duesStatus === 'paid' ? 'paid' : 'not paid yet'}.`}>
            <h1 className="question">Group dues</h1>
            <ul className="review-list">
              <li><span>Payment</span><strong>Group dues</strong></li>
              <li><span>Group</span><strong>Afram Plains Farmers Group</strong></li>
              <li><span>Amount</span><strong>{money(20)}</strong></li>
              <li><span>Due date</span><strong>31 Dec 2026</strong></li>
              <li><span>Status</span><strong>{wallet.duesStatus === 'paid' ? 'Paid' : wallet.duesStatus === 'waiting' ? 'Waiting for internet' : 'Not paid yet'}</strong></li>
            </ul>
            <p className="product-note">You choose whether to pay.</p>
            <div className="actions">
              {wallet.duesStatus === 'paid' ? (
                <Primary onClick={() => { update({ wallet: { ...wallet, receipt: { title: 'Group dues', amount: 20, recipient: 'Afram Plains Farmers Group', fee: 0, status: 'Confirmed', reference: 'DUE-1024' } } }); go('walletReceipt') }}>See receipt</Primary>
              ) : wallet.duesStatus === 'waiting' ? (
                <Notice tone="warning" icon={WifiOff} title="Waiting for internet">This payment has not been confirmed.</Notice>
              ) : (
                <Primary onClick={() => { setDraft({ ...draft, walletAmount: '20', walletTarget: 'dues', walletAction: 'dues' }); go('walletReview') }}>Pay GH₵20</Primary>
              )}
            </div>
          </Flow>
        )
      }

      case 'walletLoans': {
        const wallet = walletState(data)
        const left = loanLeft(wallet)
        if (wallet.loanStatus === 'none' && left === 0) {
          return (
            <Flow title="Loans" onBack={back} listening={listening} onListen={listen} listenText="You have no loan to pay. Asking is not approval. The lender decides.">
              <h1 className="question">Loans</h1>
              <p className="lead">You have nothing to pay.</p>
              <p className="product-note">The lender decides. Asking is not approval.</p>
              <div className="actions">
                <Primary onClick={() => go('walletLoanRequest')}>{wallet.loanRequest ? 'See my loan request' : 'Ask about a loan'}</Primary>
                <Secondary onClick={back}>Go back</Secondary>
              </div>
            </Flow>
          )
        }
        return (
          <Flow title="Loans" onBack={back} listening={listening} onListen={listen} listenText="Loans. See the amount, the days to pay, and the payments already made. The lender decides on a loan request.">
            <h1 className="question">Loans</h1>
            <ul className="review-list">
              <li><span>Loan</span><strong>Sample loan</strong></li>
              <li><span>Amount borrowed</span><strong>{money(600)}</strong></li>
              <li><span>Still to pay</span><strong>{money(left)}</strong></li>
              <li><span>Next payment</span><strong>{left === 0 ? 'None' : `${money(50)} on 5 Jan 2027`}</strong></li>
              <li><span>Lender</span><strong>The lender</strong></li>
              <li><span>How you pay</span><strong>Sample: {money(50)} on each payment day</strong></li>
              <li><span>Status</span><strong>{left === 0 ? 'Fully paid' : 'Paying back'}</strong></li>
            </ul>
            <h2 className="section-title">Payment days</h2>
            <ul className="review-list">
              <li><span>5 Dec 2026 · {money(50)}</span><strong>Paid</strong></li>
              <li><span>20 Dec 2026 · {money(50)}</span><strong>Paid</strong></li>
              <li><span>27 Dec 2026 · {money(50)}</span><strong>Paid</strong></li>
              <li><span>5 Jan 2027 · {money(50)}</span><strong>{wallet.repaidNext ? 'Paid' : 'Coming up'}</strong></li>
            </ul>
            <p className="hint" style={{ marginTop: 10 }}>Sample loan details for this demo.</p>
            <div className="actions">
              {left > 0 && !wallet.repaidNext && (
                <Primary onClick={() => { setDraft({ ...draft, walletAmount: '50', walletTarget: 'loan', walletAction: 'repay' }); go('walletReview') }}>Pay GH₵50 back</Primary>
              )}
              <Secondary onClick={() => go('walletLoanRequest')}>{wallet.loanRequest ? 'See my loan request' : 'Ask about a loan'}</Secondary>
            </div>
          </Flow>
        )
      }

      case 'walletLoanRequest': {
        const wallet = walletState(data)
        return (
          <Flow title="Loan request" onBack={back} listening={listening} onListen={listen} listenText="You can ask about a loan. The lender decides whether to approve it.">
            <h1 className="question">{wallet.loanRequest ? 'Your loan request' : 'Ask about a loan'}</h1>
            {wallet.loanRequest ? (
              <Notice tone="warning" icon={CalendarDays} title="Waiting for the lender to decide">
                You asked about a loan of {money(wallet.loanRequest)}. Asking does not mean the loan is approved.
              </Notice>
            ) : (
              <>
                <p className="lead">Choose the amount you want to ask about. The lender decides.</p>
                <div className="stack">
                  {[200, 500, 1000].map((amount) => (
                    <Choice key={amount} title={money(amount)} selected={Number(draft.walletAmount) === amount} onClick={() => setDraft({ ...draft, walletAmount: String(amount) })} />
                  ))}
                </div>
              </>
            )}
            <div className="actions">
              {!wallet.loanRequest && (
                <Primary onClick={() => {
                  if (!draft.walletAmount) {
                    setError('Choose an amount first.')
                    return
                  }
                  if (!data.online) {
                    setError('Sending a loan request needs internet. Please try again when you have internet.')
                    return
                  }
                  update({ wallet: { ...wallet, loanRequest: draft.walletAmount } })
                }}>Send my loan request</Primary>
              )}
              <Secondary onClick={back}>Go back</Secondary>
            </div>
            {error && <ErrorBox text={error} />}
          </Flow>
        )
      }

      case 'walletAmount':
        return (
          <Flow title={draft.walletAction === 'withdraw' ? 'Take money out' : 'Put money in'} onBack={back} listening={listening} onListen={listen} listenText={draft.walletAction === 'withdraw' ? 'How much do you want to take out?' : `How much do you want to put in ${draft.walletTarget === 'group' ? 'group money' : 'the money you keep'}?`}>
            <h1 className="question">{draft.walletAction === 'withdraw' ? 'How much do you want to take out?' : 'How much do you want to put in?'}</h1>
            <p className="lead">{draft.walletAction === 'withdraw' ? 'This comes from the money you keep.' : `This will go to ${draft.walletTarget === 'group' ? 'group money' : 'the money you keep'}.`}</p>
            <div className="amount-display">{money(draft.walletAmount || 0)}</div>
            <Keypad
              decimal
              onKey={(key) => {
                const current = draft.walletAmount || ''
                if (key === '.' && current.includes('.')) return
                const next = `${current}${key}`
                if (next.includes('.') && next.split('.')[1].length > 2) return
                setDraft({ ...draft, walletAmount: next.replace(/^0+(?=\d)/, '').slice(0, 8) })
              }}
              onDelete={() => setDraft({ ...draft, walletAmount: (draft.walletAmount || '').slice(0, -1) })}
            />
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary onClick={() => {
                const amount = Number(draft.walletAmount || 0)
                if (amount <= 0) {
                  setError(draft.walletAction === 'withdraw' ? 'Enter the amount you want to take out.' : 'Enter the amount you want to put in.')
                  return
                }
                if (draft.walletAction === 'withdraw' && amount > walletState(data).individual) {
                  setError('That is more than the money you keep. Enter a smaller amount.')
                  return
                }
                go('walletReview')
              }}>Next</Primary>
            </div>
          </Flow>
        )

      case 'walletReview': {
        const action = draft.walletAction
        const recipient = action === 'dues' ? 'Afram Plains Farmers Group, dues' : action === 'repay' ? 'The lender, loan payment' : action === 'withdraw' ? 'Money taken out' : draft.walletTarget === 'group' ? 'Group money' : 'Money I keep'
        return (
          <Flow title="Check payment" onBack={back} listening={listening} onListen={listen} listenText={`Please check this payment. Amount ${money(draft.walletAmount)}. Recipient ${recipient}. Fee zero.`}>
            <h1 className="question">Is this payment correct?</h1>
            <ul className="review-list">
              <li><span>Amount</span><strong>{money(draft.walletAmount)}</strong></li>
              <li><span>Fee</span><strong>{money(0)}</strong></li>
              <li><span>Total</span><strong>{money(draft.walletAmount)}</strong></li>
              <li><span>Goes to</span><strong>{recipient}</strong></li>
            </ul>
            <p className="hint" style={{ marginTop: 10 }}>Sample payment for this demo. No real money moves.</p>
            {!data.online && (
              <div style={{ marginTop: 12 }}>
                <Notice tone="warning" icon={WifiOff} title="No internet">
                  You can save this payment to send later. It will not be marked as paid until it is confirmed.
                </Notice>
              </div>
            )}
            <div className="actions">
              <Primary onClick={() => {
                const wallet = walletState(data)
                const amount = Number(draft.walletAmount || 0)
                const reference = `W-${Date.now().toString().slice(-6)}`
                if (!data.online) {
                  update({
                    wallet: {
                      ...wallet,
                      duesStatus: action === 'dues' ? 'waiting' : wallet.duesStatus,
                      history: [{ id: reference, title: recipient, amount, date: todayISO(), status: 'Waiting for internet', kind: action === 'repay' ? 'loan' : action === 'dues' ? 'dues' : action === 'withdraw' ? 'individual' : draft.walletTarget }, ...wallet.history],
                      receipt: { title: action === 'dues' ? 'Group dues' : action === 'repay' ? 'Loan payment' : action === 'withdraw' ? 'Money taken out' : 'Money put in', amount, recipient, fee: 0, status: 'Waiting for internet', reference },
                    },
                  })
                  go('walletReceipt')
                  return
                }
                update({
                  wallet: {
                    ...wallet,
                    individual: action === 'save' && draft.walletTarget !== 'group' ? wallet.individual + amount : action === 'withdraw' ? Math.max(0, wallet.individual - amount) : wallet.individual,
                    group: action === 'save' && draft.walletTarget === 'group' ? wallet.group + amount : wallet.group,
                    duesStatus: action === 'dues' ? 'paid' : wallet.duesStatus,
                    loanRemaining: action === 'repay' ? Math.max(0, loanLeft(wallet) - amount) : loanLeft(wallet),
                    repaidNext: action === 'repay' ? true : wallet.repaidNext,
                    checkedAt: 'Just now',
                    history: [{ id: reference, title: action === 'dues' ? 'Group dues paid' : action === 'repay' ? 'Loan payment' : action === 'withdraw' ? 'Money taken out' : draft.walletTarget === 'group' ? 'Group money put in' : 'Money put in', amount, date: todayISO(), status: 'Confirmed', kind: action === 'repay' ? 'loan' : action === 'dues' ? 'dues' : action === 'withdraw' ? 'individual' : draft.walletTarget }, ...wallet.history],
                    receipt: { title: action === 'dues' ? 'Group dues' : action === 'repay' ? 'Loan payment' : action === 'withdraw' ? 'Money taken out' : 'Money put in', amount, recipient, fee: 0, status: 'Confirmed', reference },
                  },
                })
                go('walletReceipt')
              }}>{data.online ? 'Confirm payment' : 'Save to send later'}</Primary>
              <Secondary onClick={back}>Go back and change</Secondary>
            </div>
          </Flow>
        )
      }

      case 'walletReceipt': {
        const receipt = walletState(data).receipt
        const confirmed = receipt?.status === 'Confirmed'
        return (
          <Flow title="Payment receipt" listening={listening} onListen={listen} listenText={confirmed ? 'Payment confirmed. This is your receipt.' : 'Payment saved to send later. It is not confirmed yet.'}>
            <div className="center-result">
              <div className="big-check">{confirmed ? <Check size={52} aria-hidden="true" /> : <WifiOff size={52} aria-hidden="true" />}</div>
              <h1 className="question">{confirmed ? 'Payment confirmed' : 'Saved to send later'}</h1>
              <p className="lead">{confirmed ? 'This payment is confirmed.' : 'This payment is not confirmed yet. It will be sent when internet is available.'}</p>
            </div>
            {receipt && (
              <div className="receipt">
                <h2>CAPTR wallet receipt</h2>
                <p className="receipt-credit">CAPTR by LbH</p>
                <ul className="review-list" style={{ marginTop: 14, border: 0 }}>
                  <li><span>Payment</span><strong>{receipt.title}</strong></li>
                  <li><span>Amount</span><strong>{money(receipt.amount)}</strong></li>
                  <li><span>Fee</span><strong>{money(receipt.fee)}</strong></li>
                  <li><span>Goes to</span><strong>{receipt.recipient}</strong></li>
                  <li><span>Status</span><strong>{receipt.status}</strong></li>
                  <li><span>Receipt number</span><strong>{receipt.reference}</strong></li>
                </ul>
              </div>
            )}
            <p className="hint" style={{ marginTop: 10 }}>Sample receipt for this demo.</p>
            <div className="actions">
              <Primary onClick={() => { resetTo('home'); go('wallet') }}>Back to my wallet</Primary>
            </div>
          </Flow>
        )
      }

      case 'walletHistory': {
        const wallet = walletState(data)
        return (
          <Flow title="What happened" onBack={back} listening={listening} onListen={listen} listenText="What happened with your money. Each line shows whether it is done or waiting.">
            <h1 className="question">What happened</h1>
            <div className="stack">
              {wallet.history.map((item) => (
                <div className="record" key={item.id}>
                  <span className="choice-icon"><Receipt size={26} aria-hidden="true" /></span>
                  <span className="record-body">
                    <span className="record-title">{walletTitle(item.title)}</span>
                    <span className="record-meta">{formatDate(item.date)}</span>
                    <span className={`tag ${item.status === 'Confirmed' ? 'saved' : 'wait'}`} style={{ marginTop: 6 }}>{walletStatus(item.status)}</span>
                  </span>
                  <span className="record-amount">{money(item.amount)}</span>
                </div>
              ))}
            </div>
          </Flow>
        )
      }

      case 'services': {
        const filter = draft.serviceFilter || 'all'
        const rows = SERVICES.filter((item) => filter === 'all' || item.filter === filter)
        const requests = data.serviceRequests || []
        return (
          <Flow title="Loans and other help" onBack={back} listening={listening} onListen={listen} listenText="Loans and other help. See loans, tractor help, supplies and insurance. Then ask if you want one.">
            <h1 className="question">Loans and other help</h1>
            <p className="lead">See what you can ask for. Asking does not mean it is approved.</p>
            <div className="actions" style={{ marginTop: 0, marginBottom: 14 }}>
              <Primary onClick={() => { setDraft({ ...draft, requestType: '' }); go('serviceRequest') }}>Ask for help</Primary>
            </div>
            <div className="chips" role="group" aria-label="Service type">
              {SERVICE_FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  aria-pressed={filter === item.id}
                  onClick={() => setDraft({ ...draft, serviceFilter: item.id })}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="stack" style={{ marginTop: 14 }}>
              {rows.map((item) => (
                <Choice
                  key={item.id}
                  icon={item.icon}
                  title={item.title}
                  subtitle={item.subtitle}
                  onClick={() => { setDraft({ ...draft, serviceId: item.id, requestType: item.id }); go('serviceDetail') }}
                />
              ))}
            </div>
            {requests.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <h2 className="section-title">My requests</h2>
                <div className="stack">
                  {requests.map((item) => (
                    <div className="summary-box" key={item.id}>
                      <span>{item.title}</span>
                      <strong>{item.status}</strong>
                      <span>{formatDate(item.date)}{item.amount ? ` · ${money(item.amount)}` : ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="You stay in control">
                Nothing is shared unless you allow it. Keeping records does not mean you will get a loan or any other help.
              </Notice>
            </div>
          </Flow>
        )
      }

      case 'serviceDetail': {
        const service = SERVICES.find((item) => item.id === draft.serviceId) || SERVICES[0]
        const existing = (data.serviceRequests || []).find((item) => item.type === service.id)
        return (
          <Flow title={service.title} onBack={back} listening={listening} onListen={listen} listenText={`${service.title}. ${service.detail}`}>
            <h1 className="question">{service.title}</h1>
            <p className="lead">{service.detail}</p>
            {existing && (
              <Notice tone="warning" icon={CalendarDays} title="Request already sent">
                You asked for {service.title.toLowerCase()} on {formatDate(existing.date)}. {existing.status}.
              </Notice>
            )}
            <div className="actions">
              <Primary onClick={() => { setDraft({ ...draft, requestType: service.id, serviceId: service.id }); go(service.id === 'loan' ? 'serviceLoanAmount' : 'serviceRequestConfirm') }}>Ask for this</Primary>
              {service.id === 'loan' && <Secondary onClick={() => go('walletLoans')}>See my loan</Secondary>}
              <Secondary onClick={back}>Go back</Secondary>
            </div>
          </Flow>
        )
      }

      case 'serviceRequest':
        return (
          <Flow title="Ask for help" onBack={back} listening={listening} onListen={listen} listenText="Ask for help. Choose a loan, tractor help, supplies, insurance, or something else. Then tap Continue.">
            <h1 className="question">Ask for help</h1>
            <p className="lead">Choose what you need. We will show you the next step.</p>
            <div className="stack">
              {REQUEST_TYPES.map((item) => (
                <Choice
                  key={item.id}
                  icon={item.icon}
                  title={item.title}
                  subtitle={item.subtitle}
                  selected={draft.requestType === item.id}
                  onClick={() => setDraft({ ...draft, requestType: item.id, serviceId: item.id })}
                />
              ))}
            </div>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                disabled={!draft.requestType}
                onClick={() => {
                  if (!draft.requestType) {
                    setError('Choose what you need first.')
                    return
                  }
                  go(draft.requestType === 'loan' ? 'serviceLoanAmount' : 'serviceRequestConfirm')
                }}
              >
                Continue
              </Primary>
            </div>
          </Flow>
        )

      case 'serviceLoanAmount': {
        const wallet = walletState(data)
        return (
          <Flow title="Loan request" onBack={back} listening={listening} onListen={listen} listenText="Choose the amount you want to ask about. The lender decides whether to approve it.">
            <h1 className="question">How much do you want to ask about?</h1>
            <p className="lead">The lender decides. Asking does not mean the loan is approved.</p>
            {wallet.loanRequest ? (
              <Notice tone="warning" icon={CalendarDays} title="Waiting for the lender to decide">
                You already asked about a loan of {money(wallet.loanRequest)}.
              </Notice>
            ) : (
              <div className="stack">
                {[200, 500, 1000].map((amount) => (
                  <Choice key={amount} title={money(amount)} selected={Number(draft.walletAmount) === amount} onClick={() => setDraft({ ...draft, walletAmount: String(amount), requestType: 'loan' })} />
                ))}
              </div>
            )}
            {error && <ErrorBox text={error} />}
            <div className="actions">
              {!wallet.loanRequest && (
                <Primary
                  onClick={() => {
                    if (!draft.walletAmount) {
                      setError('Choose an amount first.')
                      return
                    }
                    go('serviceRequestConfirm')
                  }}
                >
                  Continue
                </Primary>
              )}
              <Secondary onClick={back}>Go back</Secondary>
            </div>
          </Flow>
        )
      }

      case 'serviceRequestConfirm': {
        const chosen = REQUEST_TYPES.find((item) => item.id === draft.requestType) || REQUEST_TYPES[REQUEST_TYPES.length - 1]
        return (
          <Flow title="Check your request" onBack={back} listening={listening} onListen={listen} listenText={`Check your request for ${chosen.title}. You can send it, or go back and change it.`}>
            <h1 className="question">Check your request</h1>
            <ul className="review-list">
              <li><span>You are asking for</span><strong>{chosen.title}</strong></li>
              {draft.requestType === 'loan' && <li><span>Amount</span><strong>{money(draft.walletAmount)}</strong></li>}
              <li><span>What happens next</span><strong>A partner checks the request</strong></li>
              <li><span>Your records</span><strong>They stay private unless you allow sharing</strong></li>
            </ul>
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="This is only a request">
                Sending it does not approve a loan, insurance, or any other help.
              </Notice>
            </div>
            <div className="actions">
              <Primary
                onClick={() => {
                  if ((data.serviceRequests || []).some((item) => item.type === draft.requestType)) {
                    setToast('You already sent this request.')
                    resetTo('requests')
                    return
                  }
                  const wallet = walletState(data)
                  const request = {
                    id: `s${Date.now()}`,
                    type: draft.requestType,
                    title: chosen.title,
                    amount: draft.requestType === 'loan' ? draft.walletAmount : '',
                    date: todayISO(),
                    status: data.online ? 'Waiting for a partner' : 'Saved on this phone',
                    synced: data.online,
                  }
                  update({
                    serviceRequests: [request, ...(data.serviceRequests || [])],
                    wallet: draft.requestType === 'loan' ? { ...wallet, loanRequest: draft.walletAmount } : wallet,
                  })
                  go('serviceRequestSent')
                }}
              >
                Send my request
              </Primary>
              <Secondary onClick={back}>Change it</Secondary>
            </div>
          </Flow>
        )
      }

      case 'serviceRequestSent':
        return (
          <Flow title="Request saved" listening={listening} onListen={listen} listenText="Your request is saved. A partner will check it. This does not mean it is approved.">
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">Your request is saved</h1>
              <p className="lead">{data.online ? 'A partner can check it. Asking does not mean it is approved.' : 'There is no internet now. Your request stays on this phone and can be sent when internet is available.'}</p>
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('requests')}>See my requests</Primary>
              <Secondary onClick={() => resetTo('home')}>Go to home</Secondary>
            </div>
          </Flow>
        )

      case 'opportunities':
        return (
          <Flow title="Ways to grow" onBack={back} listening={listening} onListen={listen} listenText="Ways to grow. See loans and other help, ask for help, join a group, or learn. You choose.">
            <h1 className="question">Ways to grow</h1>
            <p className="lead">Help you can look at. You choose what to open.</p>
            <div className="stack">
              <Choice icon={Package} title="Loans and other help" subtitle="Loans, tractor help, supplies and insurance" onClick={() => go('services')} />
              <Choice icon={HandCoins} title="Ask for help" subtitle="Ask for a loan, tractor help, supplies, insurance or something else" onClick={() => { setDraft({ requestType: '' }); go('serviceRequest') }} />
              <Choice icon={Users} title="Join a group" subtitle="Learn, save and work with other people" onClick={() => go('group')} />
              <Choice icon={GraduationCap} title="Learn a skill" subtitle="Short lessons for your business" onClick={() => go('learning')} />
              <Choice icon={Receipt} title="My loan" subtitle="See the sample loan and payments" onClick={() => go('walletLoans')} />
            </div>
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="No promise of a loan">
                Keeping records does not mean you will get a loan. A partner decides. Nothing is shared unless you allow it.
              </Notice>
            </div>
          </Flow>
        )

      case 'stock':
        return (
          <Flow title={copy(data.language, 'warehouse')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'stillHave')}>
            <h1 className="question">{copy(data.language, 'warehouse')}</h1>
            <div className="product-hero">
              <span>{copy(data.language, 'stillHave')}</span>
              <strong>{stockRows.filter((row) => !row.incomplete).length}</strong>
              <span>{stockRows.some((row) => row.incomplete) ? copy(data.language, 'needsCount') : copy(data.language, 'whatYouHave')}</span>
            </div>
            <div className="actions" style={{ marginTop: 0 }}>
              <Primary onClick={() => startActivity('purchase')}>{copy(data.language, 'boughtStock')}</Primary>
              <Secondary onClick={() => startActivity('sale')}>{copy(data.language, 'soldStock')}</Secondary>
              {data.business === 'farmer' && <Secondary onClick={() => startActivity('harvested')}>{copy(data.language, 'iHarvestedStock')}</Secondary>}
            </div>
            {stockRows.length === 0 ? (
              <div className="card empty">{copy(data.language, 'nothingHere')}</div>
            ) : (
              <div className="stack">
                {stockRows.map((row) => (
                  row.incomplete ? (
                    <button
                      type="button"
                      className="summary-box stock-choice"
                      key={row.item}
                      onClick={() => {
                        setDraft({ type: 'purchase', item: row.item, quantity: '', amount: '', unit: row.unit || 'bags', date: todayISO(), payment: 'paid', person: '', note: '' })
                        go('quantity')
                      }}
                    >
                      <div className="stock-left">
                        <span>{itemLabel(data.language, row.item)}</span>
                        <strong>{copy(data.language, 'addWhatCameIn')}</strong>
                      </div>
                      <span>{copy(data.language, 'notCounted')}</span>
                    </button>
                  ) : (
                    <div className="summary-box" key={row.item}>
                      <div className="stock-left">
                        <span>{itemLabel(data.language, row.item)}</span>
                        <strong>{`${row.left} ${copy(data.language, row.unit || 'bags')}`.trim()}</strong>
                      </div>
                      <span>Came in {row.inQty} · Sold {row.outQty}</span>
                    </div>
                  )
                ))}
              </div>
            )}
          </Flow>
        )

      case 'receipts':
        return (
          <Flow title="Receipts" onBack={back} listening={listening} onListen={listen} listenText="Receipts. Open a sale to see, send, or print its receipt.">
            <h1 className="question">Receipts</h1>
            <p className="lead">Tap a sale to see, send, or print the receipt.</p>
            {data.records.filter((record) => record.type === 'sale').length === 0 ? (
              <div className="card empty">No sales yet. Record a sale, then you can make a receipt.</div>
            ) : (
              <div className="stack">
                {data.records.filter((record) => record.type === 'sale').map((record) => (
                  <RecordRow key={record.id} record={record} onClick={() => { setSelectedId(record.id); go('receipt') }} />
                ))}
              </div>
            )}
          </Flow>
        )

      case 'progress': {
        const days = Array.from({ length: 30 }, (_, index) => {
          const date = todayISO(index - 4)
          const hasRecord = data.records.some((record) => record.date === date)
          const quiet = data.quietDays.includes(date)
          const future = date > todayISO()
          return { index: index + 1, date, hasRecord, quiet, future }
        })
        const active = days.filter((day) => day.hasRecord || day.quiet).length
        return (
          <Flow title="30 day records" onBack={back} listening={listening} onListen={listen} listenText={`30 day records. You saved work or a quiet day on ${active} days.`}>
            <h1 className="question">30 day records</h1>
            <p className="lead">Save real work when it happens. If nothing happened, choose “Nothing to record today”.</p>
            <div className="card">
              <strong>{active} of 30 days have a record</strong>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${(active / 30) * 100}%` }} /></div>
              <p className="hint">A day with nothing to record still counts. You are not rewarded for bigger sales.</p>
            </div>
            <div className="days" style={{ marginTop: 16 }} aria-label="30 day calendar">
              {days.map((day) => (
                <div key={day.index} className={`day${day.hasRecord ? ' done' : ''}${day.quiet && !day.hasRecord ? ' quiet' : ''}`} title={formatDate(day.date)}>
                  <span>{day.index}</span>
                  {day.hasRecord ? <Check size={16} aria-label="Recorded" /> : day.quiet ? <span aria-label="Nothing to record">–</span> : <span aria-hidden="true">{day.future ? '' : '·'}</span>}
                </div>
              ))}
            </div>
            <h2 className="section-title">Progress along the way</h2>
            <ul className="review-list">
              <li><span>Days 1 to 3 · First record</span><strong>{data.records.length > 0 ? 'Done' : 'Next step'}</strong></li>
              <li><span>Days 4 to 7 · First week</span><strong>{active >= 4 ? 'Reached' : 'In progress'}</strong></li>
              <li><span>Days 8 to 14 · Look at what you saved</span><strong>{active >= 8 ? 'Reached' : 'Coming up'}</strong></li>
              <li><span>Days 15 to 21 · Use your records</span><strong>{active >= 15 ? 'Reached' : 'Coming up'}</strong></li>
              <li><span>Days 22 to 30 · Look at the month</span><strong>{active >= 30 ? 'Reached' : 'Coming up'}</strong></li>
            </ul>
            <div className="day-legend">
              <span><Check size={16} aria-hidden="true" /> Activity recorded</span>
              <span>– Nothing to record</span>
              <span>· No record yet</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <Notice icon={CheckCircle2} title="What finishing means">
                Finishing 30 days helps you build a record of your business. It can help you see help when it is available. It does not mean you will get a loan.
              </Notice>
            </div>
            <div className="card" style={{ marginTop: 16 }}>
              <strong>Next useful step</strong>
              <p className="hint">{pathNext.detail}</p>
            </div>
            <div className="actions">
              <Primary onClick={pathNext.go}>{pathNext.label}</Primary>
              {pathNext.label !== 'Record today' && <Secondary onClick={() => go('chooseActivity')}>Save a record</Secondary>}
            </div>
          </Flow>
        )
      }

      case 'learning':
        return (
          <Flow title={copy(data.language, 'lessons')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'shortLessons')}>
            <h1 className="question">{copy(data.language, 'lessons')}</h1>
            <p className="lead">{(data.lessonsDone || []).length} / 3</p>
            <div className="stack">
              {[
                ['l1', copy(data.language, 'lessonSale'), copy(data.language, 'lessonSaleHint')],
                ['l2', copy(data.language, 'lessonOwe'), copy(data.language, 'lessonOweHint')],
                ['l3', copy(data.language, 'lessonGroup'), copy(data.language, 'lessonGroupHint')],
              ].map(([id, title, subtitle]) => (
                <Choice
                  key={id}
                  icon={data.lessonsDone.includes(id) ? CheckCircle2 : BookOpen}
                  title={title}
                  subtitle={data.lessonsDone.includes(id) ? `${copy(data.language, 'done')} · ${subtitle}` : `${copy(data.language, 'listen')} · ${subtitle}`}
                  onClick={() => { setDraft({ ...draft, lesson: id, lessonTitle: title }); go('lesson') }}
                />
              ))}
            </div>
          </Flow>
        )

      case 'lesson':
        return (
          <Flow title="Lesson" onBack={back} listening={listening} onListen={listen} listenText={lessonText(draft.lesson)}>
            <h1 className="question">{draft.lessonTitle}</h1>
            <div className="card">{lessonText(draft.lesson)}</div>
            <h2 className="section-title">Check what you learned</h2>
            <p className="lead">{draft.lesson === 'l2' ? 'Can you mark a sale as paid later?' : draft.lesson === 'l3' ? 'Is joining a group your choice?' : 'Where do you start to record a sale?'}</p>
            <div className="stack">
              {(draft.lesson === 'l2' ? ['Yes, open the record and tap Mark as paid', 'No, it cannot be changed'] : draft.lesson === 'l3' ? ['Yes, joining is my choice', 'No, everyone must join'] : ['Tap Choose what happened, then I sold something', 'I must send a message first']).map((answer, index) => (
                <Choice
                  key={answer}
                  title={answer}
                  selected={draft.lessonAnswer === answer}
                  onClick={() => {
                    setDraft({ ...draft, lessonAnswer: answer })
                    setToast(index === 0 ? 'That is correct.' : 'You can try again. Choose the other answer.')
                  }}
                />
              ))}
            </div>
            <div className="actions">
              <Secondary onClick={() => listen(lessonText(draft.lesson))}>Listen to this lesson</Secondary>
              <Primary onClick={() => { update({ lessonsDone: data.lessonsDone.includes(draft.lesson) ? data.lessonsDone : [...data.lessonsDone, draft.lesson] }); back() }}>I have finished this lesson</Primary>
            </div>
          </Flow>
        )

      case 'sharing':
        return (
          <Flow title="Sharing my information" onBack={back} listening={listening} onListen={listen} listenText="Your business records are private on this phone. You choose whether to share them.">
            <h1 className="question">Sharing my information</h1>
            <Notice icon={Lock} title={data.sharing === 'allowed' ? 'You allowed sharing with LbH' : 'Your records are private'}>
              {data.sharing === 'allowed'
                ? 'LbH can receive your business records to help with what you ask for. You can stop this at any time.'
                : 'Your business records stay on this phone. They are not sent to LbH unless you allow it.'}
            </Notice>
            <h2 className="section-title">A request to share</h2>
            <ul className="review-list">
              <li><span>Who receives it</span><strong>LbH</strong></li>
              <li><span>What is asked for</span><strong>Your business records</strong></li>
              <li><span>Why</span><strong>To understand your business if you ask for help</strong></li>
              <li><span>How long</span><strong>Until you stop sharing</strong></li>
              <li><span>Your choice</span><strong>You can say yes or no</strong></li>
            </ul>
            <div className="actions">
              {data.sharing === 'allowed' ? (
                <Secondary
                  onClick={() => {
                    update((current) => ({
                      sharing: 'private',
                      profile: { ...current.profile, preferences: true },
                      records: current.records.map((record) => ({ ...record, sharing: 'private' })),
                      sharingHistory: [{ date: todayISO(), choice: 'Stopped sharing with LbH' }, ...(current.sharingHistory || [])],
                    }))
                    setToast('Sharing stopped. New records stay private. What was already shared stays with LbH.')
                  }}
                >
                  Stop sharing
                </Secondary>
              ) : (
                <>
                  <Primary
                    onClick={() => {
                      update({ sharing: 'allowed', profile: { ...data.profile, preferences: true }, sharingHistory: [{ date: todayISO(), choice: 'Allowed sharing with LbH' }, ...(data.sharingHistory || [])] })
                      setToast('You allowed sharing with LbH.')
                    }}
                  >
                    Allow sharing with LbH
                  </Primary>
                  <Secondary onClick={() => { update({ profile: { ...data.profile, preferences: true }, sharingHistory: [{ date: todayISO(), choice: 'Kept records private' }, ...(data.sharingHistory || [])] }); setToast('Your records stay private.'); back() }}>
                    No, keep my records private
                  </Secondary>
                </>
              )}
            </div>
            <p className="hint" style={{ marginTop: 14 }}>Saying no is as easy as saying yes. You can still use every record-keeping feature.</p>
            <h2 className="section-title">Sharing history</h2>
            <ul className="review-list">
              {(data.sharingHistory || []).length === 0 ? (
                <li><span>Sharing choices</span><strong>No changes yet</strong></li>
              ) : data.sharingHistory.map((item, index) => (
                <li key={`${item.date}-${index}`}><span>{formatDate(item.date)}</span><strong>{item.choice}</strong></li>
              ))}
            </ul>
          </Flow>
        )

      case 'help':
        return (
          <Flow title="I need help" onBack={back} listening={listening} onListen={listen} listenText="I need help. Choose what you need help with.">
            <h1 className="question">What do you need help with?</h1>
            <p className="lead">Choose one. You do not need to type a long message.</p>
            <div className="stack">
              {[
                ['How to record an activity', BookOpen],
                ['Correct a mistake in a record', FileText],
                ['A problem with my group', Users],
                ['I forgot my PIN or lost my phone', Lock],
                ['Something else', CircleHelp],
              ].map(([title, Icon]) => (
                <Choice key={title} icon={Icon} title={title} onClick={() => { setDraft({ ...draft, helpTopic: title }); go('helpCall') }} />
              ))}
            </div>
          </Flow>
        )

      case 'helpCall':
        return (
          <Flow title="I need help" onBack={back} listening={listening} onListen={listen} listenText={`You chose ${draft.helpTopic}. Would you like someone to call you?`}>
            <h1 className="question">{draft.helpTopic}</h1>
            <p className="lead">Would you like someone from LbH to call you?</p>
            <div className="actions" style={{ marginTop: 0 }}>
              <Primary
                onClick={() => {
                  update({ helpRequests: [{ id: `h${Date.now()}`, topic: draft.helpTopic, date: todayISO() }, ...data.helpRequests] })
                  go('helpSent')
                }}
              >
                <Phone size={22} aria-hidden="true" /> Yes, ask someone to call me
              </Primary>
              <Secondary onClick={() => go('learning')}>Show me a short lesson</Secondary>
              <Secondary onClick={back}>Go back</Secondary>
            </div>
          </Flow>
        )

      case 'helpSent':
        return (
          <Flow title="Help requested" listening={listening} onListen={listen} listenText="Your request for help is saved. Someone can call you when a connection is available.">
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">Your request is saved</h1>
              <p className="lead">{data.online ? 'Someone from LbH can call you about this.' : 'There is no internet now. Your request stays on this phone and can be sent when internet is available.'}</p>
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('home')}>Done</Primary>
            </div>
          </Flow>
        )

      case 'settings':
        return (
            <Flow title={copy(data.language, 'settings')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'settingsHint')}>
            <h1 className="question">{copy(data.language, 'settings')}</h1>
            <div className="stack">
              <Choice icon={BookOpen} title={copy(data.language, 'language')} subtitle={languageName(data.language)} onClick={() => go('language')} />
              <Choice icon={FileText} title={data.largeText ? copy(data.language, 'normalText') : copy(data.language, 'makeTextBigger')} subtitle={data.largeText ? copy(data.language, 'biggerOn') : copy(data.language, 'easierToRead')} onClick={() => update({ largeText: !data.largeText })} />
              <Choice icon={Briefcase} title={copy(data.language, 'myBusinessType')} subtitle={copy(data.language, 'businessHint')} onClick={() => go('businessType')} />
              <Choice icon={ShieldCheck} title={copy(data.language, 'shareInfo')} onClick={() => go('sharing')} />
              <Choice icon={Lock} title={copy(data.language, 'changePin')} subtitle={copy(data.language, 'newPinHint')} onClick={() => { setDraft({ pinPurpose: 'change' }); setPinEntry(''); go('unlock') }} />
              <Choice icon={Smartphone} title={copy(data.language, 'logOut')} subtitle={copy(data.language, 'recordsStay')} onClick={() => { update({ signedIn: false }); setDraft({}); setSessionOpen(false); setPinEntry(''); resetTo('welcome') }} />
            </div>
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="If this phone is lost">
                Records kept only on this phone may be lost if the phone is lost. Ask LbH for help if you lose your phone.
              </Notice>
            </div>
          </Flow>
        )

      case 'leaderHome':
        return (
          <div className="chat-layout">
            <div className={`screen chat-home${leaderThread.length ? ' chat-thread' : ''}`} ref={screenRef}>
              {leaderThread.length === 0 ? (
                <>
                  <div className="chat-intro">
                    <p className="chat-hello">Welcome, Joseph</p>
                    <h1 className="question">What does your group need?</h1>
                  </div>
                  <button type="button" className="quiet-next" onClick={() => go('leaderRequests')}>
                    {data.joinRequests.filter((item) => item.status === 'waiting').length} people are waiting to join.
                  </button>
                  <div className="quiet-suggestions">
                    <button type="button" onClick={() => go('leaderRequests')}>People who want to join</button>
                    <button type="button" onClick={() => go('leaderAnnounce')}>Tell my group</button>
                    <button type="button" onClick={() => go('leaderMeeting')}>Plan a gathering</button>
                    <button type="button" onClick={() => go('leaderMoney')}>Group money</button>
                  </div>
                </>
              ) : (
                <>
                  <div className="chat-continue">
                    <p className="chat-hello">Welcome, Joseph</p>
                    <button type="button" className="text-link" onClick={() => setLeaderThread([])}>Ask something else</button>
                  </div>
                  <div className="thread">
                    {leaderThread.map((message) => (
                      <div key={message.id} className={`bubble ${message.role}`}>
                        <p>{message.text}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="composer-dock">
              {error && <ErrorBox text={error} />}
              {composer('Write what the group needs, or ask a question', { manual: false })}
              <p className="offline-line">
                <Lock size={16} aria-hidden="true" />
                Members’ private sales stay private.
              </p>
            </div>
          </div>
        )

      case 'leaderRequests':
        return (
          <Flow title="People who want to join" onBack={back} listening={listening} onListen={listen} listenText="People who want to join your group.">
            <h1 className="question">People who want to join</h1>
            <div className="card" style={{ marginBottom: 14 }}>
              <strong>Invitation code: APF120</strong>
              <p className="hint">Share this code with people you invite. Each person confirms before joining.</p>
            </div>
            <div className="stack">
              {data.joinRequests.map((item) => (
                <div className="card" key={item.id}>
                  <strong>{item.name}</strong>
                  <p className="hint">{item.status === 'waiting' ? 'Wants to join' : item.status === 'accepted' ? 'Accepted as a member' : 'Request declined'}</p>
                  {item.status === 'waiting' && (
                    <div className="grid-2">
                      <Primary onClick={() => update((current) => ({
                        joinRequests: current.joinRequests.map((request) => request.id === item.id ? { ...request, status: 'accepted' } : request),
                        membership: item.id === 'owner-request' ? 'member' : current.membership,
                      }))}>Accept</Primary>
                      <Secondary onClick={() => update({ joinRequests: data.joinRequests.map((request) => request.id === item.id ? { ...request, status: 'declined' } : request) })}>Decline</Secondary>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Flow>
        )

      case 'leaderAnnounce':
      case 'leaderMeeting':
        return (
          <Flow title={screen === 'leaderAnnounce' ? 'Tell my group' : 'Plan a gathering'} onBack={back} listening={listening} onListen={listen} listenText={screen === 'leaderAnnounce' ? 'Write a short message for your group.' : 'Write where and when the group will meet.'}>
            <h1 className="question">{screen === 'leaderAnnounce' ? 'Message for your group' : 'Where and when will you meet?'}</h1>
            <div className="field">
              <label htmlFor="announce">{screen === 'leaderAnnounce' ? 'Message' : 'Meeting details'}</label>
              <textarea
                id="announce"
                className="input"
                rows={5}
                style={{ minHeight: 140 }}
                value={draft.announce || ''}
                placeholder={screen === 'leaderAnnounce' ? 'For example, Fertilizer is available for group purchase.' : 'For example, Saturday at 9 in the morning, at the community center.'}
                onChange={(e) => setDraft({ ...draft, announce: e.target.value })}
              />
            </div>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                onClick={() => {
                  if (!(draft.announce || '').trim()) {
                    setError('Please write the message first.')
                    return
                  }
                  update({ announcement: draft.announce.trim(), announcementType: screen })
                  setDraft({ ...draft, announce: '' })
                  go('announceSaved')
                }}
              >
                {data.online ? 'Send to my group' : 'Save to send later'}
              </Primary>
            </div>
          </Flow>
        )

      case 'announceSaved':
        return (
          <Flow title="Announcement" listening={listening} onListen={listen} listenText="Your announcement is saved.">
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">{data.online ? 'Sent to your group' : 'Saved to send later'}</h1>
              <p className="lead">{data.announcement}</p>
            </div>
            {!data.online && <Notice tone="warning" icon={WifiOff} title="Waiting for internet">Members will receive it when there is a connection.</Notice>}
            <div className="actions">
              <Primary onClick={() => resetTo('leaderHome')}>Done</Primary>
            </div>
          </Flow>
        )

      case 'leaderMoney':
        return (
          <Flow title="Group money" onBack={back} listening={listening} onListen={listen} listenText="Group money. See group savings and how many members paid dues. Personal balances stay private.">
            <h1 className="question">Group money</h1>
            <div className="summary-grid">
              <div className="summary-box figure"><span>Group savings</span><strong>{money(2400)}</strong></div>
              <div className="summary-box figure"><span>Members who paid dues</span><strong>96 of 120</strong></div>
            </div>
            <div style={{ marginTop: 14 }}>
              <Notice icon={Lock} title="Personal balances stay private">
                Members’ personal savings balances are not shown to other members. These are sample amounts for this demo.
              </Notice>
            </div>
          </Flow>
        )

      case 'officerHome':
        return (
          <Workspace title="Field officer" listening={listening} onListen={listen} listen={listen} screenRef={screenRef}>
            <h1 className="greeting">Welcome, Kwame</h1>
            <p className="lead">Your assigned groups and people</p>
            <div className="summary-grid">
              <div className="summary-box figure"><span>Assigned groups</span><strong>4</strong></div>
              <div className="summary-box figure"><span>People who need help</span><strong>{2 + data.helpRequests.length}</strong></div>
            </div>
            <h2 className="section-title">Next visit</h2>
            <div className="card">
              <strong>Afram Plains Farmers Group</strong>
              <p className="hint">{formatDate(todayISO(3))} · Training on keeping records</p>
            </div>
            <h2 className="section-title">People who asked for help</h2>
            <div className="stack">
              {[
                { id: 'o1', name: 'Ama Mensah', topic: 'How to record a sale' },
                { id: 'o2', name: 'Yaw Boateng', topic: 'Joining a group' },
                ...data.helpRequests.map((item) => ({ id: item.id, name: data.profileDetails.fullName, topic: item.topic })),
                ...(data.serviceRequests || []).map((item) => ({ id: item.id, name: data.profileDetails.fullName, topic: item.title })),
              ].map((item) => (
                <button type="button" className="record" key={item.id} onClick={() => { setDraft({ ...draft, officerPerson: item }); go('officerPerson') }}>
                  <span className="choice-icon"><CircleHelp size={26} aria-hidden="true" /></span>
                  <span className="record-body">
                    <span className="record-title">{item.name}</span>
                    <span className="record-meta">{item.topic}</span>
                  </span>
                  <ChevronRight size={24} aria-hidden="true" />
                </button>
              ))}
            </div>
            <h2 className="section-title">Leader requests to check</h2>
            <div className="stack">
              {data.leaderApplications.filter((item) => item.status === 'waiting').map((item) => (
                <button type="button" className="record" key={item.id} onClick={() => { setDraft({ ...draft, officerApplication: item }); go('officerCheck') }}>
                  <span className="choice-icon"><Users size={26} aria-hidden="true" /></span>
                  <span className="record-body">
                    <span className="record-title">{item.group}</span>
                    <span className="record-meta">Requested by {item.name} · {item.area}</span>
                    <span className="record-meta">{data.officerChecks?.[item.id] || 'Tap to record your check'}</span>
                  </span>
                  <ChevronRight size={24} aria-hidden="true" />
                </button>
              ))}
            </div>
            <h2 className="section-title">Field work</h2>
            <div className="stack">
              <Choice icon={UserPlus} title="Help someone join" subtitle="Only with the person’s permission" onClick={() => go('officerOnboard')} />
              <Choice icon={ClipboardList} title="Visit notes" subtitle={data.online ? 'Saved visit notes' : 'Notes saved on this phone are waiting for internet'} onClick={() => go('officerVisits')} />
              <Choice icon={GraduationCap} title="Training log" subtitle="Record keeping training planned for Afram Plains Farmers Group" onClick={() => go('officerTraining')} />
            </div>
            {(data.assisted || []).length > 0 && (
              <p className="hint" style={{ marginTop: 12 }}>People you helped join: {data.assisted.map((item) => `${item.name}, helped by ${item.by}`).join('; ')}</p>
            )}
          </Workspace>
        )

      case 'officerPerson':
        return (
          <Flow title="Support" onBack={back} listening={listening} onListen={listen} listenText="Record the support you gave.">
            <h1 className="question">{draft.officerPerson?.name}</h1>
            <p className="lead">{draft.officerPerson?.topic}</p>
            <Notice icon={ShieldCheck} title="Help with permission">
              If you enter a record for this person, it will show that you entered it for them. Their private records stay theirs.
            </Notice>
            <div className="stack" style={{ marginTop: 14 }}>
              {[
                ['I showed them how to use CAPTR', GraduationCap],
                ['They completed the task on their own', CheckCircle2],
                ['Follow up on the next visit', CalendarDays],
              ].map(([outcome, Icon]) => (
                <Choice
                  key={outcome}
                  icon={Icon}
                  title={outcome}
                  onClick={() => {
                    update({ visitNotes: [{ id: `v${Date.now()}`, name: draft.officerPerson?.name, outcome, date: todayISO(), synced: data.online }, ...(data.visitNotes || [])] })
                    setToast(data.online ? 'Visit note saved.' : 'Visit note saved on this phone. It will be sent when internet is available.')
                    back()
                  }}
                />
              ))}
            </div>
          </Flow>
        )

      case 'adminHome':
        return (
          <Workspace title="CAPTR administration" listening={listening} onListen={listen} listen={listen} screenRef={screenRef}>
            <h1 className="greeting">CAPTR overview</h1>
            <p className="lead">CAPTR work for LbH staff</p>
            <div className="summary-grid">
              <div className="summary-box figure"><span>People with an account</span><strong>1,248</strong></div>
              <div className="summary-box figure"><span>Saved a first record</span><strong>936</strong></div>
              <div className="summary-box figure"><span>Active groups</span><strong>42</strong></div>
              <div className="summary-box figure"><span>Leader requests</span><strong>{data.leaderApplications.filter((item) => item.status === 'waiting').length}</strong></div>
            </div>
            <h2 className="section-title">Leader requests</h2>
            <div className="stack">
              {data.leaderApplications.map((item) => (
                <div className="card" key={item.id}>
                  <strong>{item.group}</strong>
                  <p className="hint">{item.name} · {item.area}</p>
                  <p><span className={`tag ${item.status === 'approved' ? 'saved' : item.status === 'waiting' || item.status === 'more' ? 'wait' : 'owed'}`}>
                    {item.status === 'waiting' ? 'Waiting for a decision' : item.status === 'approved' ? 'Yes' : item.status === 'rejected' ? 'No' : 'More information needed'}
                  </span></p>
                  {item.status === 'waiting' && (
                    <div className="stack">
                      <Primary onClick={() => decideApplication(item.id, 'approved')}>Approve</Primary>
                      <Secondary onClick={() => decideApplication(item.id, 'more')}>Ask for more information</Secondary>
                      <Secondary onClick={() => decideApplication(item.id, 'rejected')}>Do not approve</Secondary>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <h2 className="section-title">How people are using CAPTR</h2>
            <ul className="review-list">
              <li><span>Heard about CAPTR</span><strong>3,410</strong></li>
              <li><span>Created an account</span><strong>1,248</strong></li>
              <li><span>Saved a first record</span><strong>936</strong></li>
              <li><span>Returned to record again</span><strong>612</strong></li>
              <li><span>Stopped while creating an account</span><strong>184</strong></li>
              <li><span>Looked at loans or other help</span><strong>97</strong></li>
            </ul>
            <h2 className="section-title">How people joined</h2>
            <ul className="review-list">
              <li><span>Invited by a group</span><strong>540</strong></li>
              <li><span>Helped by a field officer</span><strong>418</strong></li>
              <li><span>Invited by another user</span><strong>176</strong></li>
              <li><span>Joined on their own</span><strong>114</strong></li>
            </ul>
            <h2 className="section-title">Records waiting to be sent</h2>
            <div className="card">
              <strong>18</strong>
              <p className="hint">Records that users allowed to share, waiting for internet.</p>
            </div>
            <h2 className="section-title">Records that need a check</h2>
            <div className="card">
              <strong>6 records with unusual amounts</strong>
              <p className="hint">The person was asked to check each number. These records are kept for a check.</p>
            </div>
            <h2 className="section-title">Field teams</h2>
            <ul className="review-list">
              <li><span>Kwame · Afram Plains</span><strong>4 groups</strong></li>
              <li><span>Abena · Nkoranza</span><strong>3 groups</strong></li>
              <li><span>Field teams needing support</span><strong>1</strong></li>
            </ul>
            <h2 className="section-title">Support requests</h2>
            <div className="card">
              <strong>{5 + data.helpRequests.length}</strong>
              <p className="hint">Requests for help that are still open.</p>
            </div>
            <h2 className="section-title">Training progress</h2>
            <div className="card">
              <strong>28 of 42 groups completed record keeping training</strong>
            </div>
            <h2 className="section-title">Recent decisions</h2>
            <ul className="review-list">
              {data.leaderApplications.filter((item) => item.status !== 'waiting').map((item) => (
                <li key={item.id}><span>{item.group}</span><strong>{item.status === 'approved' ? 'Yes' : item.status === 'rejected' ? 'No' : 'More information needed'}</strong></li>
              ))}
              {data.leaderApplications.every((item) => item.status === 'waiting') && <li><span>Leader requests</span><strong>No decisions yet</strong></li>}
            </ul>
            <p className="hint" style={{ marginTop: 12 }}>Numbers on this screen are sample data for this demo.</p>
          </Workspace>
        )

      case 'farmCalendar': {
        const farm = data.records.filter((record) => ['planted', 'harvested', 'visited'].includes(record.type))
        return (
          <Flow title="Farm calendar" onBack={back} listening={listening} onListen={listen} listenText="Farm calendar. Planting, harvest and farm work you recorded.">
            <h1 className="question">My farm calendar</h1>
            <p className="lead">Planting, harvest and farm work, in the order you recorded them.</p>
            {farm.length === 0 ? (
              <div className="card empty">You have no farm activity recorded yet.</div>
            ) : (
              <div className="stack">
                {[...farm].sort((a, b) => b.date.localeCompare(a.date)).map((record) => (
                  <RecordRow key={record.id} record={record} onClick={() => { setSelectedId(record.id); go('recordDetail') }} />
                ))}
              </div>
            )}
            <div className="actions">
              <Primary onClick={() => go('chooseActivity')}>Record farm activity</Primary>
            </div>
          </Flow>
        )
      }

      case 'invitePeer':
        return (
          <Flow title="Invite someone" onBack={back} listening={listening} onListen={listen} listenText="Invite someone you trust to use CAPTR. They decide whether to join.">
            <h1 className="question">Invite someone</h1>
            <p className="lead">Share this invitation with someone you trust. They decide whether to create an account.</p>
            <div className="card">
              <strong>Invitation from {data.profileDetails.fullName}</strong>
              <p>Know your business, keep your records, and ask for help when you need it.</p>
              <p className="hint">Invitation code: AMA24</p>
            </div>
            <div className="actions">
              <Primary onClick={() => { setDraft({ ...draft, sentKind: 'invitation' }); go('sentConfirmation') }}>Send invitation by text message</Primary>
              <Secondary onClick={back}>Done</Secondary>
            </div>
          </Flow>
        )

      case 'groupNeeds':
        return (
          <Flow title="Group needs" onBack={back} listening={listening} onListen={listen} listenText="Choose a need you want to share with your group. Your private sales and spending stay private.">
            <h1 className="question">Share a need with my group</h1>
            <p className="lead">Choose only what you want the group to know. Your private sales and spending stay private.</p>
            <div className="stack">
              {['I need fertilizer for the group purchase', 'I have produce to sell with the group', 'I want to join group training'].map((need) => (
                <Choice key={need} title={need} selected={data.groupNeed === need} onClick={() => update({ groupNeed: need })} />
              ))}
            </div>
            <div className="actions">
              {!data.groupNeed && <p className="hint">Choose a need above before you share it.</p>}
              <Primary
                disabled={!data.groupNeed}
                onClick={() => {
                  update({ groupNeedShared: true })
                    setToast(data.online ? 'Your chosen need was shared with the group.' : 'Saved on this phone. It will be shared when internet is available.')
                  back()
                }}
              >
                Share this need
              </Primary>
              <Secondary onClick={back}>Not now</Secondary>
            </div>
          </Flow>
        )

      case 'leaderRoster':
        return (
          <Flow title="Group members" onBack={back} listening={listening} onListen={listen} listenText="Group members and whether they have saved their first record.">
            <h1 className="question">Group members</h1>
            <p className="lead">See who has joined and who has saved a first record. Private sales and spending are not shown.</p>
            <div className="stack">
              {[
                ['Ama Mensah', 'Saved a first record'],
                ['Yaw Boateng', data.joinRequests.find((item) => item.id === 'j1')?.status === 'accepted' ? 'Joined · first record not saved yet' : 'Wants to join'],
                ['Akosua Frimpong', data.joinRequests.find((item) => item.id === 'j2')?.status === 'accepted' ? 'Joined · first record not saved yet' : 'Wants to join'],
                ['Kofi Asante', 'Saved a first record'],
              ].map(([name, status]) => (
                <div className="record" key={name}>
                  <span className="choice-icon"><User size={26} aria-hidden="true" /></span>
                  <span className="record-body">
                    <span className="record-title">{name}</span>
                    <span className="record-meta">{status}</span>
                  </span>
                </div>
              ))}
            </div>
          </Flow>
        )

      case 'leaderTraining':
        return (
          <Flow title="Group training" onBack={back} listening={listening} onListen={listen} listenText="Group training and group progress.">
            <h1 className="question">Group training</h1>
            <div className="stack">
              <div className="card">
                <strong>Keeping business records</strong>
                <p className="hint">Saturday at the community center</p>
                <p><span className="tag wait">Planned</span></p>
              </div>
              <div className="card">
                <strong>Group progress</strong>
                <p className="hint">74 of 120 members have saved a first record.</p>
                <div className="progress-track"><div className="progress-fill" style={{ width: '62%' }} /></div>
                <p className="hint">Progress is based on taking part, not on sales or wealth.</p>
              </div>
              <div className="card">
                <strong>Group needs shared by members</strong>
                <p className="hint">{data.groupNeedShared ? data.groupNeed : 'Fertilizer for the next season'}</p>
                <p className="hint">Only needs that members chose to share are shown.</p>
              </div>
            </div>
          </Flow>
        )

      case 'leaderInvite':
        return (
          <Flow title="Invite a member" onBack={back} listening={listening} onListen={listen} listenText="Invite a member with the invitation code, a link, or a phone number. The person confirms before joining.">
            <h1 className="question">Invite a member</h1>
            <ul className="review-list">
              <li><span>Invitation code</span><strong>APF120</strong></li>
              <li><span>Invitation link</span><strong>captr.lbh/join/APF120</strong></li>
            </ul>
            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="invitePhone">Or invite by phone number</label>
              <input id="invitePhone" className="input" inputMode="tel" placeholder="For example, 024 000 0000" value={draft.invitePhone || ''} onChange={(event) => setDraft({ ...draft, invitePhone: event.target.value.replace(/[^\d +]/g, '') })} />
            </div>
            <p className="hint" style={{ marginTop: 8 }}>The person confirms the invitation before becoming a member.</p>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary onClick={() => {
                if ((draft.invitePhone || '').replace(/\D/g, '').length < 9) {
                  setError('Enter the phone number, or share the invitation code.')
                  return
                }
                setDraft({ ...draft, sentKind: 'memberInvitation' })
                go('sentConfirmation')
              }}>Send invitation</Primary>
              <Secondary onClick={() => go('leaderRequests')}>See people who want to join</Secondary>
            </div>
          </Flow>
        )

      case 'officerCheck':
        return (
          <Flow title="Check leader request" onBack={back} listening={listening} onListen={listen} listenText="Check the leader request and save what you found. LbH makes the final decision.">
            <h1 className="question">{draft.officerApplication?.group || 'Leader request'}</h1>
            <p className="lead">Requested by {draft.officerApplication?.name}. LbH makes the final decision.</p>
            <div className="stack">
              <Choice icon={CheckCircle2} title="I checked the group" subtitle="I spoke with people in the group" onClick={() => { update({ officerChecks: { ...(data.officerChecks || {}), [draft.officerApplication?.id]: 'Checked by field officer' } }); setToast(data.online ? 'Your check is saved.' : 'Saved on this phone to send later.'); back() }} />
              <Choice icon={CircleHelp} title="More information is needed" onClick={() => { update({ officerChecks: { ...(data.officerChecks || {}), [draft.officerApplication?.id]: 'More information needed' } }); setToast('Note saved.'); back() }} />
            </div>
          </Flow>
        )

      case 'officerOnboard':
        return (
          <Flow title="Help someone join" onBack={back} listening={listening} onListen={listen} listenText="Help someone create an account only with their permission. The record will show that you helped.">
            <h1 className="question">Help someone join</h1>
            <Notice icon={ShieldCheck} title="Ask permission first">
              Help only if the person agrees. The account will show that you helped them join.
            </Notice>
            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="assistName">Person’s name</label>
              <input id="assistName" className="input" value={draft.assistName || ''} onChange={(event) => setDraft({ ...draft, assistName: event.target.value })} />
            </div>
            <div className="field" style={{ marginTop: 12 }}>
              <label htmlFor="assistPhone">Phone number</label>
              <input id="assistPhone" className="input" inputMode="tel" value={draft.assistPhone || ''} onChange={(event) => setDraft({ ...draft, assistPhone: event.target.value.replace(/[^\d +]/g, '') })} />
            </div>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary onClick={() => {
                if (!(draft.assistName || '').trim() || (draft.assistPhone || '').replace(/\D/g, '').length < 9) {
                  setError('Enter the person’s name and phone number.')
                  return
                }
                update({ assisted: [...(data.assisted || []), { name: draft.assistName.trim(), by: 'Kwame, field officer' }] })
                setDraft({ ...draft, assistName: '', assistPhone: '' })
                setToast(data.online ? 'Saved. It shows that Kwame helped this person join.' : 'Saved on this phone to send later.')
                back()
              }}>They agreed. Save</Primary>
            </div>
          </Flow>
        )

      case 'officerVisits':
        return (
          <Flow title="Visit notes" onBack={back} listening={listening} onListen={listen} listenText="Visit notes. Notes saved without internet wait to be sent.">
            <h1 className="question">Visit notes</h1>
            <div className="stack">
              {(data.visitNotes || []).length === 0 && (
                <div className="card">
                  <strong>Ama Mensah</strong>
                  <p className="hint">{formatDate(todayISO(-7))} · Showed how to record a sale · Completed on her own</p>
                </div>
              )}
              {(data.visitNotes || []).map((note) => (
                <div className="card" key={note.id}>
                  <strong>{note.name}</strong>
                  <p className="hint">{formatDate(note.date)} · {note.outcome}</p>
                  <span className={`tag ${note.synced ? 'saved' : 'wait'}`}>{note.synced ? 'Sent' : 'Waiting for internet'}</span>
                </div>
              ))}
            </div>
          </Flow>
        )

      case 'sentConfirmation': {
        const kind = draft.sentKind
        const title = kind === 'receipt' ? 'Receipt' : 'Invitation'
        return (
          <Flow title={title} onBack={back} listening={listening} onListen={listen} listenText={data.online ? `${title} is ready to send by text message.` : `${title} saved to send later.`}>
            <div className="center-result">
              <div className="big-check">{data.online ? <Check size={52} aria-hidden="true" /> : <WifiOff size={52} aria-hidden="true" />}</div>
              <h1 className="question">{data.online ? `${title} ready to send` : `${title} saved to send later`}</h1>
              <p className="lead">
                {kind === 'receipt'
                  ? `Receipt for ${selectedRecord?.title || 'your sale'}${selectedRecord?.amount !== null && selectedRecord?.amount !== undefined ? `, ${money(selectedRecord.amount)}` : ''}.`
                  : kind === 'memberInvitation'
                    ? `Invitation to join Afram Plains Farmers Group for ${draft.invitePhone}. The person confirms before joining.`
                    : 'Invitation to use CAPTR. Invitation code: AMA24.'}
              </p>
            </div>
            <Notice icon={Smartphone} title={data.online ? 'Text message in this demo' : 'Waiting for internet'}>
              {data.online
                ? 'This demo shows the message as ready. No real text message is sent.'
                : 'There is no internet now. The message stays saved and can be sent when internet is available.'}
            </Notice>
            <div className="actions">
              <Primary onClick={() => (view === 'leader' ? resetTo('leaderHome') : resetTo('home'))}>Done</Primary>
            </div>
          </Flow>
        )
      }

      case 'connection':
        return (
          <Flow title="Internet" onBack={back} listening={listening} onListen={listen} listenText={data.online ? 'Internet is on.' : 'There is no internet. Your records stay saved on this phone.'}>
            <h1 className="question">{data.online ? 'Internet is on' : 'No internet'}</h1>
            <SaveStatus online={data.online} sharing={data.sharing} />
            <div style={{ marginTop: 14 }}>
              <Notice icon={Smartphone} title="Your records">
                You can save business records with or without internet. Your records stay on this phone.
              </Notice>
            </div>
            <div className="actions">
              <Primary onClick={back}>Done</Primary>
            </div>
          </Flow>
        )

      case 'language': {
        const currentLanguage = data.language || 'English'
        const chooseLanguage = (item) => {
          update({ language: item.id })
          setToast(item.id === 'Twi' ? 'Kasa no yɛ Twi.' : `Language set to ${item.name}.`)
          back()
        }
        const renderLanguage = (item) => (
          <Choice
            key={item.id}
            icon={BookOpen}
            title={item.name}
            subtitle={item.ready ? copy(currentLanguage, 'languageReady') : copy(currentLanguage, 'languageSaved')}
            selected={currentLanguage === item.id}
            onClick={() => chooseLanguage(item)}
          />
        )
        return (
          <Flow title={copy(currentLanguage, 'language')} onBack={back} listening={listening} onListen={listen} listenText={`${copy(currentLanguage, 'chooseLanguage')}. ${copy(currentLanguage, 'languageLead')}`}>
            <h1 className="question">{copy(currentLanguage, 'chooseLanguage')}</h1>
            <p className="lead">{copy(currentLanguage, 'languageLead')}</p>
            <div className="stack">
              {APP_LANGUAGES.filter((item) => item.group === 'ghana').map(renderLanguage)}
            </div>
            {['south', 'east', 'west', 'north'].map((group) => (
              <div key={group}>
                <h2 className="section-title">{copy(currentLanguage, group)}</h2>
                <div className="stack">
                  {APP_LANGUAGES.filter((item) => item.group === group).map(renderLanguage)}
                </div>
              </div>
            ))}
          </Flow>
        )
      }

      case 'leaderSupport':
        return (
          <Flow title="Support requests" onBack={back} listening={listening} onListen={listen} listenText="Support requests from members of your group.">
            <h1 className="question">Support requests</h1>
            <p className="lead">Help that members of your group asked for.</p>
            <div className="stack">
              {[
                ['s1', 'Yaw Boateng', 'Joining the group'],
                ['s2', 'Akosua Frimpong', 'How to record a sale'],
                ...data.helpRequests.map((item) => [item.id, data.profileDetails.fullName, item.topic]),
                ...(data.serviceRequests || []).map((item) => [item.id, data.profileDetails.fullName, item.title]),
              ].map(([id, name, topic]) => {
                const done = (data.leaderSupportDone || []).includes(id)
                return (
                  <div className="card" key={id}>
                    <strong>{name}</strong>
                    <p className="hint">{topic}</p>
                    <span className={`tag ${done ? 'saved' : 'wait'}`}>{done ? 'Help given' : 'Needs help'}</span>
                    {!done && (
                      <div className="actions">
                        <Primary onClick={() => { update({ leaderSupportDone: [...(data.leaderSupportDone || []), id] }); setToast(`Help for ${name} is marked as given.`) }}>Mark help as given</Primary>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </Flow>
        )

      case 'officerTraining':
        return (
          <Flow title="Training log" onBack={back} listening={listening} onListen={listen} listenText="Training log. Record the training you delivered.">
            <h1 className="question">Training log</h1>
            <div className="card">
              <strong>Afram Plains Farmers Group</strong>
              <p className="hint">{formatDate(todayISO(3))} · Training on keeping records</p>
              <span className={`tag ${data.trainingDone ? 'saved' : 'wait'}`}>{data.trainingDone ? 'Training delivered' : 'Planned'}</span>
            </div>
            <div className="stack" style={{ marginTop: 14 }}>
              {(data.trainingLog || []).map((item) => (
                <div className="card" key={item.id}>
                  <strong>{item.topic}</strong>
                  <p className="hint">{formatDate(item.date)} · {item.outcome}</p>
                  <span className={`tag ${item.synced ? 'saved' : 'wait'}`}>{item.synced ? 'Sent' : 'Waiting for internet'}</span>
                </div>
              ))}
            </div>
            <div className="actions">
              {!data.trainingDone && (
                <Primary onClick={() => {
                  update({
                    trainingDone: true,
                    trainingLog: [{ id: `t${Date.now()}`, topic: 'Afram Plains Farmers Group · Keeping records', outcome: 'Training delivered', date: todayISO(), synced: data.online }, ...(data.trainingLog || [])],
                  })
                  setToast(data.online ? 'Training recorded.' : 'Training recorded on this phone. It will be sent when internet is available.')
                }}>Mark training as delivered</Primary>
              )}
              <Secondary onClick={() => go('learning')}>Open the lessons</Secondary>
            </div>
          </Flow>
        )

      case 'requests':
        return (
          <Flow title={copy(data.language, 'requests')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'askingNotApproval')}>
            <h1 className="question">{copy(data.language, 'requests')}</h1>
            <p className="product-note">{copy(data.language, 'askingNotApproval')}</p>
            <div className="stack">
              {[
                ['loan', 'aLoan', 'loanHint', HandCoins],
                ['tractor', 'tractorHelp', 'tractorHint', Wrench],
                ['inputs', 'supplies', 'suppliesHint', Package],
                ['insurance', 'insurance', 'insuranceHint', ShieldCheck],
                ['other', 'otherHelp', 'otherHelpHint', CircleHelp],
              ].map(([id, titleKey, hintKey, Icon]) => (
                <Choice
                  key={id}
                  icon={Icon}
                  title={copy(data.language, titleKey)}
                  subtitle={copy(data.language, hintKey)}
                  onClick={() => {
                    setDraft({ ...draft, requestType: id, serviceId: id, walletAmount: '' })
                    go(id === 'loan' ? 'serviceLoanAmount' : 'serviceRequestConfirm')
                  }}
                />
              ))}
            </div>
            <h2 className="section-title">{copy(data.language, 'whatYouAsked')}</h2>
            <div className="stack">
              {(data.serviceRequests || []).length === 0 && <div className="card empty">{copy(data.language, 'nothingAsked')}</div>}
              {(data.serviceRequests || []).map((item) => (
                <div className="summary-box" key={item.id}>
                  <span>{item.title}</span>
                  <strong>{item.status}</strong>
                  <span>{formatDate(item.date)}{item.amount ? ` · ${money(item.amount)}` : ''}</span>
                </div>
              ))}
            </div>
          </Flow>
        )

      case 'credit': {
        const wallet = walletState(data)
        const left = loanLeft(wallet)
        const paid = Math.max(0, 600 - left)
        const days = [
          ['5 Dec 2026', true],
          ['20 Dec 2026', true],
          ['27 Dec 2026', true],
          ['5 Jan 2027', Boolean(wallet.repaidNext) || left === 0],
        ]
        if (wallet.loanStatus === 'none' && left === 0) {
          return (
            <Flow title={copy(data.language, 'credit')} onBack={back} listening={listening} onListen={listen} listenText={`${copy(data.language, 'credit')}. ${copy(data.language, 'nothingToPay')} ${copy(data.language, 'lenderDecides')}`}>
              <h1 className="question">{copy(data.language, 'credit')}</h1>
              <div className="product-hero">
                <span>{copy(data.language, 'stillToPay')}</span>
                <strong>{money(0)}</strong>
                <span>{copy(data.language, 'nothingToPay')}</span>
              </div>
              <p className="product-note">{copy(data.language, 'lenderDecides')}</p>
              <div className="actions">
                <Primary onClick={() => go('walletLoanRequest')}>{wallet.loanRequest ? `Request waiting · ${money(wallet.loanRequest)}` : copy(data.language, 'askAboutCredit')}</Primary>
              </div>
            </Flow>
          )
        }
        return (
          <Flow title={copy(data.language, 'credit')} onBack={back} listening={listening} onListen={listen} listenText={`${copy(data.language, 'credit')}. ${copy(data.language, 'stillToPay')} ${money(left)}.`}>
            <h1 className="question">{copy(data.language, 'credit')}</h1>
            <div className="product-hero">
              <span>{copy(data.language, 'stillToPay')}</span>
              <strong>{money(left)}</strong>
              <span>{left === 0 ? 'Paid.' : `Next: ${money(50)} on 5 Jan 2027`}</span>
            </div>
            <div className="product-pots">
              <div className="product-pot">
                <span>Borrowed</span>
                <strong>{money(600)}</strong>
              </div>
              <div className="product-pot">
                <span>Paid</span>
                <strong>{money(paid)}</strong>
              </div>
            </div>
            {left > 0 && !wallet.repaidNext && (
              <div className="actions" style={{ marginTop: 0 }}>
                <Primary onClick={() => { setDraft({ ...draft, walletAmount: '50', walletTarget: 'loan', walletAction: 'repay' }); go('walletReview') }}>Pay {money(50)}</Primary>
              </div>
            )}
            <h2 className="section-title">Payment days</h2>
            <ul className="review-list">
              {days.map(([day, done]) => (
                <li key={day}><span>{day} · {money(50)}</span><strong>{done ? 'Paid' : 'Coming up'}</strong></li>
              ))}
            </ul>
            <p className="product-note">{copy(data.language, 'lenderDecides')}</p>
            <div className="actions">
              <Secondary onClick={() => go('walletLoanRequest')}>{wallet.loanRequest ? `Request waiting · ${money(wallet.loanRequest)}` : copy(data.language, 'askAboutCredit')}</Secondary>
            </div>
          </Flow>
        )
      }

      case 'connect':
        return (
          <Flow title={copy(data.language, 'connect')} onBack={back} listening={listening} onListen={listen} listenText={copy(data.language, 'talkSomeone')}>
            <h1 className="question">{copy(data.language, 'connect')}</h1>
            <div className="stack">
              <Choice icon={Users} title={copy(data.language, 'myOfficer')} subtitle={copy(data.language, 'askForCall')} onClick={() => { setDraft({ helpTopic: 'A call from my field officer' }); go('helpCall') }} />
              <Choice icon={Handshake} title={copy(data.language, 'myLeader')} subtitle={copy(data.language, 'groupProblem')} onClick={() => { setDraft({ helpTopic: 'A problem with my group' }); go('helpCall') }} />
              <Choice icon={Phone} title={copy(data.language, 'lbhHelp')} subtitle={copy(data.language, 'lbhHint')} onClick={() => go('help')} />
              <Choice icon={Users} title={copy(data.language, 'myCoop')} subtitle={copy(data.language, 'openMyGroup')} onClick={() => go('group')} />
            </div>
          </Flow>
        )

      case 'surveys': {
        const questions = [
          [copy(data.language, 'sellMost'), [copy(data.language, 'maize'), copy(data.language, 'cassava'), copy(data.language, 'yam'), copy(data.language, 'somethingElse')]],
          [copy(data.language, 'whoBuys'), [copy(data.language, 'peopleNear'), copy(data.language, 'aTrader'), copy(data.language, 'aCompany'), copy(data.language, 'someoneElse')]],
          [copy(data.language, 'daysWorked'), [copy(data.language, 'days12'), copy(data.language, 'days34'), copy(data.language, 'days57')]],
          [copy(data.language, 'needSupplies'), [copy(data.language, 'yes'), copy(data.language, 'no')]],
          [copy(data.language, 'wantVisit'), [copy(data.language, 'yes'), copy(data.language, 'no')]],
        ]
        const step = Math.min(Number(draft.surveyStep || 0), questions.length - 1)
        const answers = draft.surveyAnswers || []
        return (
          <Flow title={copy(data.language, 'surveys')} onBack={back} listening={listening} onListen={listen} listenText={data.surveyDone ? copy(data.language, 'surveyThanks') : `${copy(data.language, 'questionOf')} ${step + 1}. ${questions[step][0]}`}>
            <h1 className="question">{copy(data.language, 'surveys')}</h1>
            {data.surveyDone ? (
              <>
                <Notice icon={CheckCircle2} title={copy(data.language, 'surveyDone')}>{copy(data.language, 'surveyThanks')}</Notice>
                <div className="stack" style={{ marginTop: 14 }}>
                  {(data.surveyAnswers || answers).map((answer, index) => (
                    <div className="summary-box" key={questions[index][0]}>
                      <span>{questions[index][0]}</span>
                      <strong>{answer}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <span className="step">{copy(data.language, 'questionOf')} {step + 1} {copy(data.language, 'ofWord')} 5</span>
                <h2 className="question" style={{ fontSize: 26 }}>{questions[step][0]}</h2>
                <div className="stack" style={{ marginTop: 14 }}>
                  {questions[step][1].map((answer) => (
                    <Choice
                      key={answer}
                      title={answer}
                      selected={answers[step] === answer}
                      onClick={() => {
                        const nextAnswers = [...answers]
                        nextAnswers[step] = answer
                        if (step < questions.length - 1) {
                          setDraft({ ...draft, surveyAnswers: nextAnswers, surveyStep: step + 1 })
                          return
                        }
                        setDraft({ ...draft, surveyAnswers: nextAnswers, surveyStep: step })
                      }}
                    />
                  ))}
                </div>
                <div className="actions">
                  {step === questions.length - 1 && (
                    <Primary
                      disabled={!answers[step]}
                      onClick={() => {
                        if (!answers[step]) return
                        update({ surveyDone: true, surveyAnswers: answers })
                        setDraft({})
                        setToast('Survey saved.')
                      }}
                    >
                      Save my answers
                    </Primary>
                  )}
                  {step > 0 && <Secondary onClick={() => setDraft({ ...draft, surveyStep: step - 1 })}>Previous question</Secondary>}
                </div>
              </>
            )}
          </Flow>
        )
      }

      default:
        return (
          <Flow title="CAPTR" onBack={() => resetTo('home')} listening={listening} onListen={listen}>
            <p className="lead">This screen is not available.</p>
            <Primary onClick={() => resetTo('home')}>Go to my home screen</Primary>
          </Flow>
        )
    }
  }

  const isWelcome = screen === 'welcome'
  const hideTop = isWelcome

  if (view === 'admin') {
    return (
      <AdminDashboard
        data={data}
        decideApplication={decideApplication}
        changeView={changeView}
        restart={restart}
        officerChecks={data.officerChecks}
      />
    )
  }

  const signedInArea = view !== 'owner' || sessionOpen
  const showSidebar = signedInArea && view !== 'owner' && !['welcome', 'phone', 'unlockPhone', 'otp', 'pinCreate', 'pinConfirm', 'unlock', 'forgot', 'ready'].includes(screen)

  const sidebarLinks = view === 'leader'
    ? [
        ['leaderHome', 'My group', Users],
        ['leaderRequests', 'People who want to join', UserPlus],
        ['leaderAnnounce', 'Tell my group', Megaphone],
        ['leaderMeeting', 'Plan a gathering', CalendarDays],
        ['leaderMoney', 'Group money', Wallet],
        ['meetings', 'Meetings', Mic],
        ['help', 'I need help', CircleHelp],
      ]
    : view === 'officer'
      ? [
          ['officerHome', 'Field officer home', Home],
          ['officerOnboard', 'Help someone join', UserPlus],
          ['officerVisits', 'Visit notes', ClipboardList],
          ['officerTraining', 'Training log', GraduationCap],
          ['meetings', 'Meetings', Mic],
          ['help', 'I need help', CircleHelp],
        ]
      : [
          ['home', 'Chat', Home],
          ['wallet', 'My wallet', Wallet],
          ['services', 'Loans and other help', Package],
          ['opportunities', 'Ways to grow', HandCoins],
          ['summary', 'My business', BookOpen],
          ['records', 'My records', ClipboardList],
          ['more', 'More', Grid2X2],
        ]

  return (
    <ThemeToggleContext.Provider value={{ light: Boolean(data.lightMode), toggle: () => update((current) => ({ lightMode: !current.lightMode })) }}>
    <LanguageContext.Provider value={data.language || 'English'}>
    <div className={`app-shell${showSidebar ? ' with-sidebar' : ''}${isWelcome ? ' welcome-shell' : ''}`}>
      {showSidebar && (
        <aside className={`app-sidebar${menuOpen ? ' open' : ''}`} aria-label="CAPTR menu">
          <div className="side-menu-head">
            <BrandName compact />
            <button type="button" className="icon-button with-label sidebar-close" onClick={() => setMenuOpen(false)}>
              <X size={23} aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>
          <div className="sidebar-scroll">
          {view === 'owner' && (
            <button type="button" className="side-menu-new" onClick={() => { setDraft({}); setOwnerThread([]); openFromMenu('home') }}>
              <ClipboardList size={22} aria-hidden="true" />
              Record what happened
            </button>
          )}
          <div className="side-menu-list">
            {sidebarLinks.map(([id, label, Icon]) => (
              <button type="button" key={id} onClick={() => { if (id === 'records') setRecordFilter('all'); openFromMenu(id) }}>
                <Icon size={22} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
            <div className="sidebar-account">
              <button type="button" className="demo-toggle" onClick={() => setDemoOpen((open) => !open)} aria-expanded={demoOpen}>
                Demo
              </button>
              {demoOpen && (
                <>
                  <label htmlFor="view-as">View as</label>
                  <select id="view-as" value={view} onChange={(event) => { setMenuOpen(false); changeView(event.target.value) }}>
                    <option value="owner">Business owner</option>
                    <option value="leader">Cooperative leader</option>
                    <option value="officer">Field officer</option>
                    <option value="admin">CAPTR administration</option>
                  </select>
                  <button type="button" onClick={() => update({ online: !data.online })}>
                    {data.online ? <Wifi size={20} aria-hidden="true" /> : <WifiOff size={20} aria-hidden="true" />}
                    <span>{data.online ? 'Internet: on' : 'Internet: off'}</span>
                  </button>
                  <button type="button" onClick={() => { setMenuOpen(false); restart() }}>
                    <span>Restart demo</span>
                  </button>
                  <p>Demo text code: <strong>123456</strong></p>
                </>
              )}
            </div>
          </div>
            {view === 'owner' && (
              <button
                type="button"
                className="profile-chip"
                onClick={() => openFromMenu('profile')}
                aria-label={profileDone < profileTotal ? `My profile, ${profileDone} of ${profileTotal} parts added. Add more details.` : 'My profile, all parts added'}
              >
                <span className="profile-avatar" aria-hidden="true">{(data.profileDetails.fullName || data.name || 'A').trim().charAt(0).toUpperCase()}</span>
                <span className="profile-chip-text">
                  <strong>{data.profileDetails.fullName || data.name}</strong>
                  <small>{profileDone < profileTotal ? `${profileDone} of ${profileTotal} · Add more details` : 'All details added'}</small>
                </span>
              </button>
            )}
        </aside>
      )}
      {showSidebar && menuOpen && (
        <button type="button" className="menu-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
      )}

      <main className={`app-main${data.largeText ? ' large-text' : ''}${['welcome', 'phone', 'unlockPhone', 'otp', 'pinCreate', 'pinConfirm', 'unlock', 'forgot', 'ready', 'businessType', 'replaceAccount'].includes(screen) ? ' auth-main' : ''}`} aria-label="CAPTR">
        {isWelcome && (
          <TopBar title="" listening={listening} onListen={() => listen()} />
        )}
        {!hideTop && ['leaderHome', 'officerHome', 'adminHome'].includes(screen) && (
          <TopBar
            title={screen === 'leaderHome' ? 'My group' : screen === 'officerHome' ? 'Field officer' : 'CAPTR administration'}
            onMenu={() => setMenuOpen(true)}
            listening={listening}
            onListen={() => listen()}
          />
        )}
        {renderScreen()}
        {showNav && (
          <nav className="bottom-nav farmer-nav" aria-label="Main">
            <button type="button" className="nav-item" aria-current={navTarget === 'home' ? 'page' : undefined} onClick={() => resetTo('home')}>
              <Home aria-hidden="true" />
              {copy(data.language, 'home')}
            </button>
            <button type="button" className="nav-item" aria-current={navTarget === 'activities' ? 'page' : undefined} onClick={() => resetTo('activities')}>
              <ListChecks aria-hidden="true" />
              {copy(data.language, 'activities')}
            </button>
            <button type="button" className="nav-item" aria-current={navTarget === 'products' ? 'page' : undefined} onClick={() => resetTo('products')}>
              <Grid2X2 aria-hidden="true" />
              {copy(data.language, 'products')}
            </button>
          </nav>
        )}
        {toast && <div className="toast" role="status">{toast}</div>}
      </main>
    </div>
    </LanguageContext.Provider>
    </ThemeToggleContext.Provider>
  )
}

function stockFromRecords(records) {
  const rows = new Map()
  records.forEach((record) => {
    if (!record.item || !record.quantity) return
    if (!['sale', 'purchase', 'harvested'].includes(record.type)) return
    const current = rows.get(record.item) || { item: record.item, unit: record.unit || '', inQty: 0, outQty: 0 }
    const quantity = Number(record.quantity || 0)
    if (record.type === 'sale') current.outQty += quantity
    else current.inQty += quantity
    if (record.unit) current.unit = record.unit
    rows.set(record.item, current)
  })
  return [...rows.values()].map((row) => ({
    ...row,
    left: row.inQty - row.outQty,
    incomplete: row.inQty === 0 && row.outQty > 0,
  }))
}

function greeting(language = 'English') {
  const hour = new Date().getHours()
  if (language === 'Twi') {
    if (hour < 12) return 'Maakye'
    if (hour < 17) return 'Maaha'
    return 'Maadwo'
  }
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function lessonText(id) {
  if (id === 'l2') return 'When a buyer will pay later, choose “No, they still owe me” and write the buyer’s name. Later, open the record and tap “Mark as paid” when they pay.'
  if (id === 'l3') return 'A group is people who work together. Members can learn together, plan together, and buy or sell together. Joining is your choice.'
  return 'To record a sale, tap Choose what happened. Choose “I sold something”. Choose what you sold, enter how many, and enter the amount. Then tap Save record.'
}

function ErrorBox({ text }) {
  return (
    <div className="error" role="alert">
      <AlertTriangle size={24} aria-hidden="true" style={{ flex: '0 0 auto' }} />
      <span>{text}</span>
    </div>
  )
}

function Flow({ title, onBack, children, listening, onListen, listenText, onMenu, rooted = false, footer = null }) {
  const screenRef = useRef(null)
  useLayoutEffect(() => {
    const heading = screenRef.current?.querySelector('h1.question')
    if (!heading) return
    const duplicate = heading.textContent.trim() === String(title || '').trim()
    heading.classList.toggle('page-heading-dup', duplicate)
  })
  return (
    <>
      <TopBar
        title={title}
        onBack={rooted && onMenu ? undefined : onBack}
        onMenu={rooted ? onMenu : undefined}
        listening={listening}
        onListen={onListen ? () => onListen() : undefined}
      />
      <div className="screen" ref={screenRef}>{children}</div>
      {footer}
    </>
  )
}

function Workspace({ title, children, listening, onListen, listen, screenRef }) {
  return <div className="screen" ref={screenRef}>{children}</div>
}

function SaveStatus({ online, sharing }) {
  if (sharing !== 'allowed') {
    return (
      <Notice tone="success" icon={Smartphone} title="Saved on this phone">
        Your records are private on this phone. They are not shared.
      </Notice>
    )
  }
  if (!online) {
    return (
      <Notice tone="warning" icon={WifiOff} title="Waiting for internet">
        Saved on this phone. Records you allowed to share will be sent when internet is available.
      </Notice>
    )
  }
  return (
    <Notice tone="success" icon={CheckCircle2} title="Sent">
      You allowed sharing with LbH. Shared records have been sent.
    </Notice>
  )
}

function recordTitle(language, record) {
  const item = itemLabel(language, record.item) || record.item || ''
  if (record.type === 'sale') return `${copy(language, 'iSold')}${item ? ` · ${item}` : ''}`
  if (record.type === 'purchase') return `${copy(language, 'iBought')}${item ? ` · ${item}` : ''}`
  if (record.type === 'planted') return `${copy(language, 'iPlanted')}${item ? ` · ${item}` : ''}`
  if (record.type === 'harvested') return `${copy(language, 'iHarvested')}${item ? ` · ${item}` : ''}`
  if (record.type === 'visited') return `${copy(language, 'iWorked')}${item ? ` · ${item}` : ''}`
  return record.title
}

function RecordRow({ record, onClick }) {
  const language = useLanguage()
  const Icon = recordIcon(record.type)
  return (
    <button type="button" className="record" onClick={onClick}>
      <span className="choice-icon"><Icon size={26} aria-hidden="true" /></span>
      <span className="record-body">
        <span className="record-title">{recordTitle(language, record)}</span>
        <span className="record-meta">
          {formatDate(record.date)}
          {record.quantity ? ` · ${record.quantity} ${copy(language, record.unit || 'bags')}` : ''}
        </span>
        <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          {record.sharing === 'shared' && (
            <span className="tag saved">
              <CheckCircle2 size={14} aria-hidden="true" />
              Sharing allowed
            </span>
          )}
          {record.payment === 'owed' && <span className="tag owed"><HandCoins size={14} aria-hidden="true" /> {copy(language, 'paidNo')}</span>}
        </span>
      </span>
      {record.amount !== null && <span className="record-amount">{money(record.amount)}</span>}
    </button>
  )
}

function PinScreen({ screen, pinEntry, setPinEntry, error, setError, onBack, listening, onListen, listen, data, pinPurpose, onCreate, onConfirm, onUnlock, onForgot }) {
  const language = data.language || 'English'
  const title = screen === 'pinCreate' ? copy(language, 'createPin') : screen === 'pinConfirm' ? copy(language, 'confirmPin') : copy(language, 'enterPin')
  const changing = pinPurpose === 'reset' || pinPurpose === 'change' || pinPurpose === 'finish'
  const text = screen === 'pinCreate'
    ? (changing ? 'Choose a new 4 number PIN that you will remember.' : 'Step 3 of 3. Choose a 4 number PIN that you will remember.')
    : screen === 'pinConfirm'
      ? 'Enter the same 4 number PIN again.'
      : (pinPurpose === 'change' ? 'Enter your current 4 number PIN.' : 'Step 3 of 3. Enter your 4 number PIN to log in.')

  const submittedPin = useRef('')
  const press = (key) => {
    const next = `${pinEntry}${key}`.slice(0, 4)
    setPinEntry(next)
    setError('')
  }

  useEffect(() => {
    if (pinEntry.length !== 4) {
      submittedPin.current = ''
      return undefined
    }
    const stamp = `${screen}:${pinEntry}`
    if (submittedPin.current === stamp) return undefined
    submittedPin.current = stamp
    const timer = window.setTimeout(() => {
      if (screen === 'pinCreate') onCreate()
      else if (screen === 'pinConfirm') onConfirm()
      else onUnlock()
    }, 120)
    return () => window.clearTimeout(timer)
  }, [pinEntry, screen])

  return (
    <Flow title={screen === 'unlock' ? (pinPurpose === 'change' ? copy(language, 'changePin') : copy(language, 'logIn')) : copy(language, 'createAccount')} onBack={onBack} listening={listening} onListen={onListen} listenText={text}>
      {pinPurpose !== 'change' && (
        <span className="step">{pinPurpose === 'reset' || pinPurpose === 'finish' ? (screen === 'pinCreate' ? 'Choose a new PIN' : screen === 'pinConfirm' ? 'Confirm your PIN' : '3 of 3') : '3 of 3'}</span>
      )}
      <h1 className="question">{title}</h1>
      <p className="lead">{screen === 'pinConfirm' ? copy(language, 'pinLeadConfirm') : screen === 'unlock' && pinPurpose !== 'change' ? copy(language, 'pinLeadLogin') : copy(language, 'pinLeadCreate')}</p>
      <div className="pin-dots" aria-label={`${pinEntry.length} of 4 numbers entered`}>
        {Array.from({ length: 4 }).map((_, index) => (
          <span key={index} className={`pin-dot${index < pinEntry.length ? ' filled' : ''}`} />
        ))}
      </div>
      {error && <ErrorBox text={error} />}
      <Keypad onKey={press} onDelete={() => setPinEntry(pinEntry.slice(0, -1))} />
      <div className="actions">
        <Primary
          disabled={pinEntry.length !== 4}
          onClick={() => {
            if (screen === 'pinCreate') onCreate()
            else if (screen === 'pinConfirm') onConfirm()
            else onUnlock()
          }}
        >
          {screen === 'unlock' ? (pinPurpose === 'change' ? copy(language, 'continue') : copy(language, 'logIn')) : screen === 'pinConfirm' ? copy(language, 'confirmPin') : copy(language, 'next')}
        </Primary>
        {pinEntry.length !== 4 && <p className="hint" style={{ textAlign: 'center' }}>{copy(language, 'enterFour')}</p>}
        {screen === 'unlock' && <Secondary onClick={onForgot}>{copy(language, 'forgotPin')}</Secondary>}
      </div>
    </Flow>
  )
}

function MemberGroup({ data, update, go }) {
  return (
    <>
      <div className="card">
        <strong>Afram Plains Farmers Group</strong>
        <p className="hint">You are a member</p>
      </div>
      <h2 className="section-title">Message from your group leader</h2>
      <div className="card">
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
          <Megaphone size={24} aria-hidden="true" />
          <strong>Group announcement</strong>
        </div>
        <p style={{ margin: '0 0 12px' }}>
          {data.announcement || 'There will be a group meeting on Saturday at the community center. We will discuss fertilizer purchases for the next season.'}
        </p>
        <p style={{ fontWeight: 750, marginBottom: 8 }}>Can you attend?</p>
        {data.attendance && <p className="hint">Your answer: {data.attendance === 'yes' ? 'Yes' : 'No'}</p>}
        <div className="grid-2">
          <button type="button" className={`btn ${data.attendance === 'yes' ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={data.attendance === 'yes'} onClick={() => update({ attendance: 'yes' })}>Yes</button>
          <button type="button" className={`btn ${data.attendance === 'no' ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={data.attendance === 'no'} onClick={() => update({ attendance: 'no' })}>No</button>
        </div>
      </div>
      <div className="grid-2" style={{ marginTop: 14 }}>
        <button type="button" className="tile" onClick={() => go('walletDues')}><Wallet size={30} aria-hidden="true" />Group dues<small>See what is due</small></button>
        <button type="button" className="tile" onClick={() => go('walletGroup')}><Coins size={30} aria-hidden="true" />Group money<small>Your share</small></button>
        <button type="button" className="tile" onClick={() => go('help')}><CircleHelp size={30} aria-hidden="true" />Ask the leader<small>Contact your leader or LbH</small></button>
        <button type="button" className="tile" onClick={() => go('learning')}><GraduationCap size={30} aria-hidden="true" />Group lessons<small>Short lessons</small></button>
        <button type="button" className="tile" onClick={() => go('groupNeeds')}><ClipboardList size={30} aria-hidden="true" />Share a group need<small>{data.groupNeedShared ? 'You shared a need' : 'Only what you choose'}</small></button>
        <button type="button" className="tile" onClick={() => go('invitePeer')}><UserPlus size={30} aria-hidden="true" />Invite someone<small>Share CAPTR with someone you trust</small></button>
      </div>
      <div style={{ marginTop: 14 }}>
        <Notice icon={Lock} title="Your records stay private">
          The leader cannot open your sales.
        </Notice>
      </div>
    </>
  )
}
