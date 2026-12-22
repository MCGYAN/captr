import { useEffect, useMemo, useRef, useState } from 'react'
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
  Home,
  Lock,
  MapPin,
  Megaphone,
  MoreHorizontal,
  Package,
  Phone,
  Plus,
  Receipt,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Sprout,
  User,
  UserPlus,
  Users,
  Wallet,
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
  TopBar,
  formatDate,
  money,
  todayISO,
} from './ui.jsx'
import AdminDashboard from './AdminDashboard.jsx'

const STORAGE_KEY = 'captr-ui-prototype-v1'
const DEMO_CODE = '123456'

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
  phone: '',
  pin: '',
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
  lessonsDone: [],
  online: true,
  largeText: false,
  challengeStart: todayISO(-4),
  wallet: {
    individual: 240,
    group: 80,
    goal: 500,
    checkedAt: '22 Dec 2026, 8:00 in the morning',
    duesStatus: 'due',
    loanStatus: 'repaying',
    loanRequest: '',
    history: [
      { id: 'w1', title: 'Added to individual savings', amount: 100, date: todayISO(-2), status: 'Confirmed', kind: 'individual' },
      { id: 'w2', title: 'Added to individual savings', amount: 140, date: todayISO(-8), status: 'Confirmed', kind: 'individual' },
      { id: 'w3', title: 'Added to group savings', amount: 80, date: todayISO(-5), status: 'Confirmed', kind: 'group' },
      { id: 'w4', title: 'Loan repayment', amount: 50, date: todayISO(-4), status: 'Confirmed', kind: 'loan' },
    ],
    receipt: null,
  },
}

function walletState(data) {
  return data.wallet || initialState.wallet
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    return { ...initialState, ...JSON.parse(raw) }
  } catch {
    return initialState
  }
}

function activityOptions(business) {
  const common = [
    { id: 'sale', title: business === 'service' ? 'I finished a job and got paid' : 'I sold something', subtitle: 'Money came in', icon: ArrowDownLeft },
    { id: 'purchase', title: 'I bought something', subtitle: 'Supplies, stock or another cost', icon: ArrowUpRight },
  ]
  if (business === 'farmer') {
    common.push(
      { id: 'planted', title: 'I planted crops', subtitle: 'Record what you planted', icon: Sprout },
      { id: 'harvested', title: 'I harvested crops', subtitle: 'Record what you harvested', icon: Wheat },
      { id: 'visited', title: 'I worked on my farm', subtitle: 'Weeding, watering or other farm work', icon: MapPin },
    )
  }
  if (business === 'service') {
    common[0] = { id: 'sale', title: 'I completed a job', subtitle: 'Work done for a customer', icon: Briefcase }
    common[1] = { id: 'purchase', title: 'I bought materials', subtitle: 'Things used for the work', icon: Package }
  }
  common.push(
    { id: 'other', title: 'Something else', subtitle: 'Another business activity', icon: MoreHorizontal },
    { id: 'none', title: 'Nothing to record today', subtitle: 'That is fine. No record is needed.', icon: CalendarDays },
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

export default function App() {
  const [data, setData] = useState(loadState)
  const [view, setView] = useState('owner')
  const [presenterOpen, setPresenterOpen] = useState(false)
  const [stack, setStack] = useState(() => [loadState().registered ? 'unlock' : 'welcome'])
  const [draft, setDraft] = useState({})
  const [pinEntry, setPinEntry] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [listening, setListening] = useState(false)
  const [recordFilter, setRecordFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const screenRef = useRef(null)
  const screen = stack[stack.length - 1]

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  useEffect(() => {
    screenRef.current?.scrollTo?.(0, 0)
    setError('')
    window.speechSynthesis?.cancel()
    setListening(false)
  }, [screen, view])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const update = (patch) => setData((current) => ({ ...current, ...(typeof patch === 'function' ? patch(current) : patch) }))

  const go = (next, options = {}) => {
    if (options.replace) setStack((current) => [...current.slice(0, -1), next])
    else setStack((current) => [...current, next])
  }

  const back = () => {
    setStack((current) => (current.length > 1 ? current.slice(0, -1) : current))
  }

  const resetTo = (next) => setStack([next])

  const listen = (text) => {
    if (!('speechSynthesis' in window)) {
      setToast('Reading aloud is not available in this browser.')
      return
    }
    if (listening) {
      window.speechSynthesis.cancel()
      setListening(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-GB'
    utterance.rate = 0.9
    utterance.onend = () => setListening(false)
    utterance.onerror = () => setListening(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setListening(true)
  }

  const changeView = (next) => {
    setView(next)
    if (next === 'owner') resetTo(data.registered ? 'home' : 'welcome')
    if (next === 'leader') resetTo('leaderHome')
    if (next === 'officer') resetTo('officerHome')
    if (next === 'admin') resetTo('adminHome')
  }

  const restart = () => {
    localStorage.removeItem(STORAGE_KEY)
    setData({ ...initialState, records: sampleRecords() })
    setView('owner')
    setDraft({})
    setPinEntry('')
    setStack(['welcome'])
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

  const profileDone = Object.values(data.profile).filter(Boolean).length
  const profileTotal = Object.keys(data.profile).length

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
      source: record.evidence === 'digital' ? 'SMS or receipt' : 'You entered this',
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
    setDraft({ type, date: todayISO(), quantity: '', amount: '', unit: type === 'sale' || type === 'harvested' ? 'bags' : '', payment: 'paid', person: '', item: '', note: '' })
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
      setError('Enter the amount of money. Use the number buttons below.')
      return
    }
    if ((needsMoney && amount >= 100000) || quantity >= 1000) {
      go('checkNumber')
      return
    }
    if (draft.type === 'sale') go('payment')
    else go('review')
  }

  const showNav = ['home', 'records', 'more', 'summary'].includes(screen) && view === 'owner'

  const navTarget = screen === 'records' ? 'records' : screen === 'more' ? 'more' : 'home'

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
            <h1>CAPTR</h1>
            <p className="brand-credit">by LbH</p>
            <div className="brand-gold-line" aria-hidden="true" />
            <p className="promise">Keep your business records in one simple place.</p>
            <p className="by">Know what you did, what you sold, what you spent, and how your business is moving.</p>
            <div className="actions">
              <Primary onClick={() => go('phone')}>Create my account</Primary>
              <Secondary onClick={() => go('unlockPhone')}>I already have an account</Secondary>
            </div>
          </div>
        )

      case 'phone':
      case 'unlockPhone':
        return (
          <Flow
            title={screen === 'phone' ? 'Create account' : 'Open my account'}
            onBack={back}
            listenText={screen === 'phone' ? 'Step 1 of 3. Enter your phone number.' : 'Enter the phone number you used to create your account.'}
            listening={listening}
            onListen={listen}
          >
            {screen === 'phone' && <span className="step">Step 1 of 3</span>}
            <h1 className="question">What is your phone number?</h1>
            <p className="lead">You only need your phone number to begin.</p>
            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                className="input"
                inputMode="tel"
                autoComplete="tel"
                placeholder="For example, 024 000 0000"
                value={draft.phone ?? ''}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value.replace(/[^\d +]/g, '') })}
              />
            </div>
            {screen === 'phone' && (
              <div className="field">
                <label htmlFor="inviteSource">Invitation code, if someone invited you (optional)</label>
                <input id="inviteSource" className="input" value={draft.inviteSource || ''} placeholder="You can leave this empty" onChange={(event) => setDraft({ ...draft, inviteSource: event.target.value.toUpperCase() })} />
              </div>
            )}
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                onClick={() => {
                  const digits = (draft.phone || '').replace(/\D/g, '')
                  if (digits.length < 9) {
                    setError('Please enter your full phone number, including all the digits.')
                    return
                  }
                  if (screen === 'phone' && !data.online) {
                    setError('Creating an account needs internet. Please connect to the internet and try again.')
                    return
                  }
                  if (screen === 'unlockPhone') {
                    if (!data.registered || !data.pin) {
                      setError('There is no account on this phone yet. Go back and choose Create my account.')
                      return
                    }
                    if (digits !== String(data.phone || '').replace(/\D/g, '')) {
                      setError('This phone number does not match the account on this phone. Check the number and try again.')
                      return
                    }
                    setPinEntry('')
                    go('unlock')
                  } else {
                    go('otp')
                  }
                }}
              >
                Continue
              </Primary>
            </div>
          </Flow>
        )

      case 'otp':
        return (
          <Flow title="Check your number" onBack={back} listening={listening} onListen={listen} listenText="Enter the 6 number code sent to your phone. For this demonstration, the code is 1 2 3 4 5 6.">
            {draft.pinPurpose !== 'reset' && <span className="step">Step 2 of 3</span>}
            <h1 className="question">Enter the code sent to your phone</h1>
            <p className="lead">We sent a 6 number code by SMS to {draft.phone}.</p>
            <div className="code-boxes" aria-label="Code entered">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="code-box" key={index}>{(draft.code || '')[index] || ''}</div>
              ))}
            </div>
            <Notice icon={Smartphone} title="Demonstration code">
              Use <strong>123456</strong>. No real SMS is sent in this prototype.
            </Notice>
            {error && <ErrorBox text={error} />}
            <div style={{ marginTop: 14 }}>
              <Keypad
                onKey={(key) => setDraft({ ...draft, code: `${draft.code || ''}${key}`.slice(0, 6) })}
                onDelete={() => setDraft({ ...draft, code: (draft.code || '').slice(0, -1) })}
              />
            </div>
            <div className="actions">
              <Primary
                onClick={() => {
                  if (draft.code !== DEMO_CODE) {
                    setError('That code is not correct. Please check the code and try again. The demonstration code is 123456.')
                    return
                  }
                  setPinEntry('')
                  go('pinCreate')
                }}
              >
                Check code
              </Primary>
              <Secondary onClick={() => { setDraft({ ...draft, code: '' }); setToast('A new code was prepared. Use 123456.') }}>Send the code again</Secondary>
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
            onBack={back}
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
            onConfirm={() => {
              if (pinEntry !== draft.newPin) {
                setError('The two PINs are different. Please enter the same 4 numbers again.')
                setPinEntry('')
                return
              }
              update({ registered: true, pin: pinEntry, phone: draft.phone || data.phone })
              setPinEntry('')
              if (draft.pinPurpose === 'reset' || draft.pinPurpose === 'change') {
                setDraft({})
                setToast('Your new PIN is saved.')
                resetTo('home')
              } else {
                go('ready')
              }
            }}
            onUnlock={() => {
              if (!data.registered || !data.pin) {
                setError('There is no account on this phone yet. Go back and choose Create my account.')
                setPinEntry('')
                return
              }
              if (pinEntry !== data.pin) {
                setError('That PIN is not correct. Please try again.')
                setPinEntry('')
                return
              }
              setPinEntry('')
              resetTo('home')
            }}
            onForgot={() => go('forgot')}
          />
        )

      case 'forgot':
        return (
          <Flow title="Forgot PIN" onBack={back} listening={listening} onListen={listen} listenText="If you forgot your PIN, ask your field officer for help, or verify your phone number again.">
            <h1 className="question">Forgot your PIN?</h1>
            <p className="lead">You can check your phone number again and choose a new PIN. Your records stay on this phone.</p>
            <div className="stack">
              <Choice icon={Phone} title="Check my phone number again" subtitle="We will ask for the SMS code" onClick={() => { setDraft({ ...draft, code: '', phone: data.phone, pinPurpose: 'reset' }); go('otp') }} />
              <Choice icon={CircleHelp} title="Ask for help" subtitle="Request a call from someone who can help" onClick={() => go('help')} />
            </div>
          </Flow>
        )

      case 'ready':
        return (
          <Flow title="You are ready" listening={listening} onListen={listen} listenText="You are ready. Your account is created. You can record your first activity now, or choose your type of business.">
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">You are ready</h1>
              <p className="lead">Your account is created. You can start keeping your business records.</p>
            </div>
            <div className="actions">
              <Primary onClick={() => go('businessType')}>Choose my type of business</Primary>
              <Secondary onClick={() => { resetTo('home'); go('chooseActivity') }}>Record my first activity</Secondary>
            </div>
          </Flow>
        )

      case 'businessType':
        return (
          <Flow title="Your business" onBack={back} listening={listening} onListen={listen} listenText="What kind of business do you do? Choose one. You can change this later.">
            <h1 className="question">What kind of business do you do?</h1>
            <p className="lead">This helps CAPTR show activities that fit your work. You can change it later.</p>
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
              <Primary onClick={() => resetTo('home')}>Go to my home screen</Primary>
              <Secondary onClick={() => resetTo('home')}>Choose later</Secondary>
            </div>
          </Flow>
        )

      case 'home':
        return (
          <div className="screen" ref={screenRef}>
            <h1 className="greeting">{greeting()}, {data.name}</h1>
            <p className="lead" style={{ marginBottom: 16 }}>Your business today</p>
            <button type="button" className="main-action" onClick={() => go('chooseActivity')}>
              <span className="plus"><Plus size={36} aria-hidden="true" /></span>
              <span>
                <strong>Record activity</strong>
                <span>Sale, purchase, planting or other work</span>
              </span>
            </button>

            <div style={{ marginTop: 14 }}>
              <SaveStatus online={data.online} sharing={data.sharing} />
            </div>

            <h2 className="section-title">Recent activity</h2>
            {data.records.length === 0 ? (
              <div className="card empty">You have no records yet. Tap Record activity to add your first one.</div>
            ) : (
              <div className="stack">
                {data.records.slice(0, 3).map((record) => (
                  <RecordRow key={record.id} record={record} onClick={() => { setSelectedId(record.id); go('recordDetail') }} />
                ))}
              </div>
            )}
            {data.records.length > 3 && (
              <div className="actions">
                <Secondary onClick={() => resetTo('records')}>See all my records</Secondary>
              </div>
            )}

            <h2 className="section-title">Your next step</h2>
            <button type="button" className="record" onClick={() => go('profile')}>
              <span className="choice-icon"><User size={26} aria-hidden="true" /></span>
              <span className="record-body">
                <span className="record-title">My profile: {profileDone} of {profileTotal} parts added</span>
                <span className="record-meta">Add more details when you are ready. You can skip any part.</span>
                <span className="progress-track" style={{ display: 'block' }}>
                  <span className="progress-fill" style={{ display: 'block', width: `${(profileDone / profileTotal) * 100}%` }} />
                </span>
              </span>
              <ChevronRight size={24} aria-hidden="true" />
            </button>

            <div className="grid-2" style={{ marginTop: 12 }}>
              <button type="button" className="tile" onClick={() => go('group')}>
                <Users size={30} aria-hidden="true" />
                My group
                <small>{data.membership === 'member' ? 'You are a member' : 'Join only if you want'}</small>
              </button>
              <button type="button" className="tile" onClick={() => go('progress')}>
                <CalendarDays size={30} aria-hidden="true" />
                30 day records
                <small>See your progress</small>
              </button>
              <button type="button" className="tile" onClick={() => go('wallet')}>
                <Wallet size={30} aria-hidden="true" />
                My wallet
                <small>Savings, dues and loans</small>
              </button>
            </div>
          </div>
        )

      case 'chooseActivity':
        return (
          <Flow title="Record activity" onBack={back} listening={listening} onListen={listen} listenText="What did you do? Choose one activity.">
            <h1 className="question">What did you do?</h1>
            <p className="lead">Choose one activity.</p>
            <div className="stack">
              {activityOptions(data.business).map((item) => (
                <Choice key={item.id} icon={item.icon} title={item.title} subtitle={item.subtitle} onClick={() => startActivity(item.id)} />
              ))}
            </div>
          </Flow>
        )

      case 'item':
        return (
          <Flow title={typeTitle(draft.type)} onBack={back} listening={listening} onListen={listen} listenText="Choose what this activity was about.">
            <h1 className="question">
              {draft.type === 'sale' && data.business === 'service' ? 'What job did you complete?' : draft.type === 'sale' ? 'What did you sell?' : draft.type === 'purchase' ? 'What did you buy or pay for?' : draft.type === 'planted' ? 'What did you plant?' : draft.type === 'harvested' ? 'What did you harvest?' : draft.type === 'visited' ? 'What farm work did you do?' : 'What happened?'}
            </h1>
            <p className="lead">Choose one.</p>
            <div className="stack">
              {(draft.type === 'visited' ? ['Weeding', 'Watering', 'Spraying', 'Other farm work'] : itemChoices()).map((item) => (
                <Choice
                  key={item}
                  title={item}
                  selected={draft.item === item}
                  onClick={() => {
                    const next = { ...draft, item }
                    setDraft(next)
                    if (draft.type === 'planted' || draft.type === 'visited' || draft.type === 'other') {
                      if (draft.type === 'other') go('amount')
                      else go('date')
                    } else if (needsQuantity) go('quantity')
                    else go('amount')
                  }}
                />
              ))}
            </div>
          </Flow>
        )

      case 'quantity':
        return (
          <Flow title={typeTitle(draft.type)} onBack={back} listening={listening} onListen={listen} listenText={`How many did you record for ${draft.item}?`}>
            <h1 className="question">How many {draft.item ? draft.item.toLowerCase() : ''}?</h1>
            <p className="lead">Enter the number, then choose the unit.</p>
            <div className="amount-display" aria-live="polite">{draft.quantity || '0'} <span style={{ fontSize: 22, marginLeft: 8 }}>{draft.unit || 'bags'}</span></div>
            <div className="chips" style={{ marginBottom: 14 }}>
              {['bags', 'baskets', 'bowls', 'pieces'].map((unit) => (
                <button key={unit} type="button" className="chip" aria-pressed={(draft.unit || 'bags') === unit} onClick={() => setDraft({ ...draft, unit })}>
                  {unit}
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
                  else go('date')
                }}
              >
                Next
              </Primary>
              <Secondary onClick={() => (needsMoney ? go('amount') : go('date'))}>I do not know the number</Secondary>
            </div>
          </Flow>
        )

      case 'amount':
        return (
          <Flow title={typeTitle(draft.type)} onBack={back} listening={listening} onListen={listen} listenText={draft.type === 'purchase' ? 'How much money did you spend?' : 'How much money did you receive?'}>
            <h1 className="question">{draft.type === 'purchase' || (draft.type === 'other' && /cost|worker/i.test(draft.item || '')) ? 'How much money did you spend?' : draft.type === 'other' ? 'How much money was it?' : 'How much money was the sale?'}</h1>
            <p className="lead">Use the number buttons. Amounts are in Ghana cedis.</p>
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
              <Primary onClick={continueFromAmount}>Next</Primary>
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
              <Primary onClick={() => (draft.type === 'sale' ? go('payment') : go('date'))}>Yes, the number is correct</Primary>
              <Secondary onClick={back}>Change the number</Secondary>
            </div>
          </Flow>
        )

      case 'payment':
        return (
          <Flow title="Payment" onBack={back} listening={listening} onListen={listen} listenText="Has the buyer paid you?">
            <h1 className="question">Has the buyer paid you?</h1>
            <p className="lead">If they will pay later, you can remember who owes you.</p>
            <div className="stack">
              <Choice icon={CheckCircle2} title="Yes, I have been paid" subtitle="Cash or mobile money" selected={draft.payment === 'paid'} onClick={() => { setDraft({ ...draft, payment: 'paid' }); go('customer') }} />
              <Choice icon={HandCoins} title="No, they still owe me" subtitle="They will pay later" selected={draft.payment === 'owed'} onClick={() => { setDraft({ ...draft, payment: 'owed' }); go('customer') }} />
            </div>
          </Flow>
        )

      case 'customer':
        return (
          <Flow title="Buyer" onBack={back} listening={listening} onListen={listen} listenText="Who bought it? You can skip this.">
            <h1 className="question">{draft.payment === 'owed' ? 'Who still owes you?' : 'Who bought it?'}</h1>
            <p className="lead">{draft.payment === 'owed' ? 'Write the name so you remember who owes you.' : 'This is optional. You can skip it.'}</p>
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
                  go('date')
                }}
              >
                Next
              </Primary>
              {draft.payment !== 'owed' && <Secondary onClick={() => { setDraft({ ...draft, person: '' }); go('date') }}>Skip</Secondary>}
            </div>
          </Flow>
        )

      case 'date':
        return (
          <Flow title="Day" onBack={back} listening={listening} onListen={listen} listenText="When did this happen?">
            <h1 className="question">When did this happen?</h1>
            <div className="stack">
              <Choice icon={CalendarDays} title="Today" subtitle={formatDate(todayISO())} selected={draft.date === todayISO()} onClick={() => { setDraft({ ...draft, date: todayISO() }); go('note') }} />
              <Choice icon={CalendarDays} title="Yesterday" subtitle={formatDate(todayISO(-1))} selected={draft.date === todayISO(-1)} onClick={() => { setDraft({ ...draft, date: todayISO(-1) }); go('note') }} />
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
                  go('note')
                }}
              >
                Next
              </Primary>
            </div>
          </Flow>
        )

      case 'note':
        return (
          <Flow title="Extra details" onBack={back} listening={listening} onListen={listen} listenText="You can add a note, or say if you have an SMS or receipt for this record. You can skip this.">
            <h1 className="question">Do you want to add anything else?</h1>
            <p className="lead">This is optional. You can skip it.</p>
            <div className="field">
              <label htmlFor="note">Note</label>
              <input id="note" className="input" value={draft.note || ''} placeholder="For example, sold at the market" onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
            </div>
            <h2 className="section-title">Do you have an SMS or receipt for this?</h2>
            <div className="stack">
              <Choice title="No, I entered this myself" subtitle="Self-reported" selected={!draft.evidence || draft.evidence === 'self'} onClick={() => setDraft({ ...draft, evidence: 'self' })} />
              <Choice title="Yes, I have an SMS or receipt" subtitle="Digitally supported" selected={draft.evidence === 'digital'} onClick={() => setDraft({ ...draft, evidence: 'digital' })} />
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
          <Flow title="Check your record" onBack={back} listening={listening} onListen={listen} listenText="Please check your record before you save it.">
            <h1 className="question">Is this correct?</h1>
            <p className="lead">Check the details before you save.</p>
            <ul className="review-list">
              <li><span>Activity</span><strong>{typeTitle(record.type)}</strong></li>
              <li><span>Details</span><strong>{record.item}</strong></li>
              {record.quantity && <li><span>How many</span><strong>{record.quantity} {Number(record.quantity) === 1 && record.unit?.endsWith('s') ? record.unit.slice(0, -1) : record.unit}</strong></li>}
              {record.amount !== null && <li><span>Amount</span><strong>{money(record.amount)}</strong></li>}
              {record.type === 'sale' && <li><span>Payment</span><strong>{record.payment === 'owed' ? 'Still owes me' : 'Paid'}</strong></li>}
              {record.person && <li><span>{record.payment === 'owed' ? 'Who owes me' : 'Buyer'}</span><strong>{record.person}</strong></li>}
              <li><span>Day</span><strong>{formatDate(record.date)}</strong></li>
              {record.note && <li><span>Note</span><strong>{record.note}</strong></li>}
              <li><span>Where it came from</span><strong>{record.evidence === 'digital' ? 'Digitally supported · SMS or receipt' : 'Self-reported · You entered this'}</strong></li>
            </ul>
            <div style={{ marginTop: 14 }}>
              <Notice icon={Lock} title="Private on this phone">
                {data.sharing === 'allowed' ? 'You allowed sharing. This record can be sent when internet is available.' : 'This record stays private unless you choose to share it.'}
              </Notice>
            </div>
            <div className="actions">
              <Primary onClick={() => saveRecord(record)}>{record.editing ? 'Save changes' : 'Save record'}</Primary>
              <Secondary onClick={back}>Go back and change</Secondary>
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
          <Flow title="Saved" listening={listening} onListen={listen} listenText="Your record is saved on this phone.">
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">{selectedRecord?.changed ? 'Your changes are saved' : 'Your record is saved'}</h1>
              {selectedRecord && <p className="lead">{selectedRecord.title}{selectedRecord.amount !== null ? ` · ${money(selectedRecord.amount)}` : ''}</p>}
            </div>
            <SaveStatus online={data.online} sharing={data.sharing} />
            <div className="actions">
              {selectedRecord?.type === 'sale' && <Secondary onClick={() => go('receipt')}><Receipt size={22} aria-hidden="true" /> Make a receipt</Secondary>}
              <Secondary onClick={() => go('recordDetail')}>View this record</Secondary>
              <Primary onClick={() => resetTo('home')}>Done</Primary>
              <Secondary onClick={() => { resetTo('home'); go('chooseActivity') }}>Record another activity</Secondary>
            </div>
          </Flow>
        )

      case 'quietSaved':
        return (
          <Flow title="Saved" listening={listening} onListen={listen} listenText="Saved. You had nothing to record today. That is fine.">
            <div className="center-result">
              <div className="big-check"><Check size={52} aria-hidden="true" /></div>
              <h1 className="question">Saved for today</h1>
              <p className="lead">You had nothing to record today. That is fine. Quiet days do not count against you.</p>
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('home')}>Done</Primary>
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
                Send receipt by SMS
              </Primary>
              <Secondary onClick={() => resetTo('home')}>Done</Secondary>
            </div>
          </Flow>
        )

      case 'records': {
        const filters = [
          ['all', 'All'],
          ['sale', 'Sales'],
          ['purchase', 'Purchases'],
          ['farm', 'Farm work'],
          ['owed', 'Owed to me'],
        ]
        const visible = data.records.filter((record) => {
          if (recordFilter === 'all') return true
          if (recordFilter === 'farm') return ['planted', 'harvested', 'visited'].includes(record.type)
          if (recordFilter === 'owed') return record.payment === 'owed'
          return record.type === recordFilter
        })
        return (
          <div className="screen" ref={screenRef}>
            <h1 className="question">My records</h1>
            <p className="lead">Everything you have recorded, newest first.</p>
            <div className="summary-grid">
              <div className="summary-box"><span>Money received</span><strong>{money(totals.received)}</strong></div>
              <div className="summary-box"><span>Money spent</span><strong>{money(totals.spent)}</strong></div>
              <div className="summary-box" style={{ gridColumn: '1 / -1' }}><span>Money people still owe me</span><strong>{money(totals.owed)}</strong></div>
            </div>
            <div className="chips" style={{ margin: '16px 0' }} aria-label="Show records">
              {filters.map(([id, label]) => (
                <button key={id} type="button" className="chip" aria-pressed={recordFilter === id} onClick={() => setRecordFilter(id)}>{label}</button>
              ))}
            </div>
            {visible.length === 0 ? (
              <div className="card empty">There are no records here yet.</div>
            ) : (
              <div className="stack">
                {visible.map((record) => (
                  <RecordRow key={record.id} record={record} onClick={() => { setSelectedId(record.id); go('recordDetail') }} />
                ))}
              </div>
            )}
            <div className="actions">
              <Secondary onClick={() => go('summary')}>See my business summary</Secondary>
              {data.business === 'farmer' && <Secondary onClick={() => go('farmCalendar')}>See my farm calendar</Secondary>}
            </div>
          </div>
        )
      }

      case 'summary':
        return (
          <Flow title="My business summary" onBack={back} listening={listening} onListen={listen} listenText={`Money received ${money(totals.received)}. Money spent ${money(totals.spent)}. Money people still owe you ${money(totals.owed)}.`}>
            <h1 className="question">My business summary</h1>
            <p className="lead">These totals come from the records you saved.</p>
            <div className="stack">
              <div className="summary-box"><span>Money received from sales that were paid</span><strong>{money(totals.received)}</strong></div>
              <div className="summary-box"><span>Money spent</span><strong>{money(totals.spent)}</strong></div>
              <div className="summary-box"><span>Money people still owe me</span><strong>{money(totals.owed)}</strong></div>
              <div className="summary-box"><span>Records saved</span><strong>{data.records.length}</strong></div>
            </div>
            <div style={{ marginTop: 14 }}>
              <Notice icon={FileText} title="About these totals">
                They include only what you recorded. If some costs are missing, this summary cannot show your full profit.
              </Notice>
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
            <Flow title="Record" onBack={back}>
              <p className="lead">This record could not be found.</p>
              <Primary onClick={() => resetTo('records')}>See my records</Primary>
            </Flow>
          )
        }
        return (
          <Flow title="Record details" onBack={back} listening={listening} onListen={listen} listenText={`${selectedRecord.title}. ${formatDate(selectedRecord.date)}.`}>
            <h1 className="question">{selectedRecord.title}</h1>
            <ul className="review-list">
              <li><span>Activity</span><strong>{typeTitle(selectedRecord.type)}</strong></li>
              <li><span>Details</span><strong>{selectedRecord.item}</strong></li>
              {selectedRecord.quantity && <li><span>How many</span><strong>{selectedRecord.quantity} {Number(selectedRecord.quantity) === 1 && selectedRecord.unit?.endsWith('s') ? selectedRecord.unit.slice(0, -1) : selectedRecord.unit}</strong></li>}
              {selectedRecord.amount !== null && <li><span>Amount</span><strong>{money(selectedRecord.amount)}</strong></li>}
              {selectedRecord.type === 'sale' && <li><span>Payment</span><strong>{selectedRecord.payment === 'owed' ? 'Still owes me' : 'Paid'}</strong></li>}
              {selectedRecord.person && <li><span>Person</span><strong>{selectedRecord.person}</strong></li>}
              <li><span>Day</span><strong>{formatDate(selectedRecord.date)}</strong></li>
              {selectedRecord.note && <li><span>Note</span><strong>{selectedRecord.note}</strong></li>}
              <li><span>Where it came from</span><strong>{selectedRecord.evidence === 'digital' ? 'Digitally supported' : selectedRecord.evidence === 'confirmed' ? 'Independently confirmed' : 'Self-reported'} · {selectedRecord.source}</strong></li>
              <li><span>Sharing</span><strong>{selectedRecord.sharing === 'shared' ? 'You allowed sharing' : 'Private on this phone'}</strong></li>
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
          <div className="screen" ref={screenRef}>
            <h1 className="question">More</h1>
            <p className="lead">Other parts of CAPTR.</p>
            <div className="stack">
              <Choice icon={User} title="My profile" subtitle={`${profileDone} of ${profileTotal} parts added`} onClick={() => go('profile')} />
              <Choice icon={Users} title="My group" subtitle="Cooperative membership and group news" onClick={() => go('group')} />
              <Choice icon={Wallet} title="My wallet" subtitle="Savings, group savings, dues and loans" onClick={() => go('wallet')} />
              <Choice icon={HandCoins} title="Opportunities" subtitle="See support and services when they become available" onClick={() => go('opportunities')} />
              <Choice icon={CalendarDays} title="30 day records" subtitle="See your progress" onClick={() => go('progress')} />
              <Choice icon={GraduationCap} title="Learning" subtitle="Short lessons you can open anytime" onClick={() => go('learning')} />
              <Choice icon={ShieldCheck} title="Sharing my information" subtitle={data.sharing === 'allowed' ? 'You allowed sharing' : 'Your records are private'} onClick={() => go('sharing')} />
              <Choice icon={CircleHelp} title="I need help" subtitle="Get help or ask someone to call you" onClick={() => go('help')} />
              <Choice icon={UserPlus} title="Invite someone" subtitle="Share CAPTR with someone you trust" onClick={() => go('invitePeer')} />
              <Choice icon={Smartphone} title="Settings" subtitle="Text size, PIN and sign out" onClick={() => go('settings')} />
            </div>
          </div>
        )

      case 'profile': {
        const parts = [
          ['personal', 'Personal details', 'Name and age', User],
          ['business', 'Business details', 'What work you do', Briefcase],
          ['location', 'Where you work', 'Town and farm or business location', MapPin],
          ['identity', 'Identity document', 'Ghana Card, only if a service needs it', FileText],
          ['photo', 'Your photo', 'A clear photo of your face, if needed', Camera],
          ['preferences', 'Sharing choices', 'Who can see your information', ShieldCheck],
        ]
        return (
          <Flow title="My profile" onBack={back} listening={listening} onListen={listen} listenText={`My profile. ${profileDone} of ${profileTotal} parts added. One small step at a time.`}>
            <h1 className="question">My profile</h1>
            <p className="lead">One small step at a time. You can skip any part and come back later.</p>
            <div className="card">
              <strong>{profileDone} of {profileTotal} parts added</strong>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${(profileDone / profileTotal) * 100}%` }} /></div>
              <p className="hint">Adding profile details does not mean a loan is approved.</p>
            </div>
            <div className="stack" style={{ marginTop: 14 }}>
              {parts.map(([id, title, subtitle, Icon]) => (
                <Choice
                  key={id}
                  icon={data.profile[id] ? CheckCircle2 : Icon}
                  title={title}
                  subtitle={data.profile[id] ? `Added · ${subtitle}` : `Not added yet · ${subtitle}`}
                  onClick={() => {
                    if (id === 'preferences') go('sharing')
                    else if (id === 'photo') go('photo')
                    else {
                      setDraft({ ...draft, profilePart: id })
                      go('profilePart')
                    }
                  }}
                />
              ))}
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
              {part === 'personal' ? 'Personal details' : part === 'business' ? 'Business details' : part === 'location' ? 'Where do you work?' : 'Identity document'}
            </h1>
            {part === 'personal' && (
              <div className="stack">
                <div className="field">
                  <label htmlFor="fullName">Your full name</label>
                  <input id="fullName" className="input" value={details.fullName} onChange={(e) => update({ profileDetails: { ...details, fullName: e.target.value } })} />
                </div>
                <div className="field">
                  <label htmlFor="age">Your age</label>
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
                  <strong style={{ fontSize: 20 }}>{draft.cardTaken || data.profile.identity ? 'Check the photo of your Ghana Card' : 'Photo of your Ghana Card'}</strong>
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
                    if (part === 'location' && !details.town.trim()) {
                      setError('Write the name of your town or community, or tap Skip for now.')
                      return
                    }
                    update({ profile: { ...data.profile, [part]: true } })
                    setDraft({ ...draft, cardTaken: false })
                    setToast(part === 'identity' ? 'Ghana Card photo saved.' : 'Saved.')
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
              <strong style={{ fontSize: 20 }}>{data.profile.photo ? 'Photo added' : 'Keep your face inside the oval'}</strong>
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
          <Flow title="My group" onBack={back} listening={listening} onListen={listen} listenText="My group. You can use CAPTR on your own. Joining a cooperative is your choice.">
            <h1 className="question">My group</h1>
            {data.membership === 'member' ? (
              <MemberGroup data={data} update={update} go={go} />
            ) : (
              <>
                <p className="lead">You can use CAPTR on your own. Joining a cooperative is your choice. Your private records stay private.</p>
                {data.membership === 'requested' && (
                  <div style={{ marginBottom: 14 }}>
                    <Notice tone="warning" icon={CalendarDays} title="Waiting for the group leader">
                      You asked to join Afram Plains Farmers Group. You will become a member only after the leader accepts.
                    </Notice>
                  </div>
                )}
                <div className="stack">
                  <Choice icon={Users} title="Find a group near me" subtitle="See groups and what members receive" onClick={() => go('groupDetails')} />
                  <Choice icon={UserPlus} title="I have an invitation code" subtitle="Enter the code from your group leader" onClick={() => go('inviteCode')} />
                  <Choice
                    icon={ClipboardList}
                    title="Apply to lead a cooperative"
                    subtitle={data.leaderStatus === 'waiting' ? 'Your application is waiting for LbH review' : 'Ask LbH to approve you as a group leader'}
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
              <li><span>Group payment</span><strong>Ask the leader about any dues before joining</strong></li>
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
              <p className="lead">The leader of Afram Plains Farmers Group will review it. You are not a member until the leader accepts.</p>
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
            <p className="hint" style={{ marginTop: 8 }}>Demonstration code: APF120</p>
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary
                onClick={() => {
                  if ((draft.invite || '').trim() !== 'APF120') {
                    setError('That code was not found. Check the code with your group leader. The demonstration code is APF120.')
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
          <Flow title="Apply to lead" onBack={back} listening={listening} onListen={listen} listenText="Apply to lead a cooperative. Enter the group name and area. LbH will review your request.">
            <h1 className="question">Apply to lead a cooperative</h1>
            <p className="lead">LbH will check your request. You can lead the group only after LbH approves it.</p>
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
                Send application
              </Primary>
            </div>
          </Flow>
        )

      case 'leaderStatus':
        return (
          <Flow title="Application" onBack={back} listening={listening} onListen={listen} listenText={`Your application to lead ${data.leaderGroup || 'a cooperative'} is waiting for LbH review.`}>
            <h1 className="question">
              {data.leaderStatus === 'approved' ? 'Your application is approved' : data.leaderStatus === 'more' ? 'LbH needs more information' : data.leaderStatus === 'rejected' ? 'Your application was not approved' : 'Waiting for LbH review'}
            </h1>
            <ul className="review-list">
              <li><span>Group</span><strong>{data.leaderGroup || 'Your group'}</strong></li>
              <li><span>Status</span><strong>{data.leaderStatus === 'approved' ? 'Approved' : data.leaderStatus === 'more' ? 'More information needed' : data.leaderStatus === 'rejected' ? 'Not approved' : 'Waiting for review'}</strong></li>
              <li><span>Group tools</span><strong>{data.leaderStatus === 'approved' ? 'Available' : 'Available after approval'}</strong></li>
            </ul>
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="Your own records stay yours">
                You can keep using CAPTR for your business while you wait.
              </Notice>
            </div>
            <div className="actions">
              <Primary onClick={() => resetTo('home')}>Go to my home screen</Primary>
            </div>
          </Flow>
        )

      case 'wallet': {
        const wallet = walletState(data)
        return (
          <Flow title="My wallet" onBack={back} listening={listening} onListen={listen} listenText={`My wallet. Your confirmed balance is ${money(wallet.individual + wallet.group)}. You can open individual savings, group savings, dues and welfare, and loans.`}>
            <h1 className="question">My wallet</h1>
            <div className="summary-box wallet-balance">
              <span>{data.online ? 'Confirmed balance' : 'Last confirmed balance'}</span>
              <strong style={{ fontSize: 36 }}>{money(wallet.individual + wallet.group)}</strong>
              <span>Individual savings and your group savings</span>
              <span style={{ marginTop: 6 }}>Last checked: {wallet.checkedAt}</span>
            </div>
            {!data.online && (
              <div style={{ marginTop: 12 }}>
                <Notice tone="warning" icon={WifiOff} title="No internet">
                  This is the last confirmed balance. A payment cannot be confirmed until there is internet.
                </Notice>
              </div>
            )}
            <p className="hint" style={{ marginTop: 10 }}>These are sample amounts for this demonstration. No real money is moved.</p>
            <div className="stack" style={{ marginTop: 14 }}>
              <Choice icon={Coins} title="Individual savings" subtitle={`Your savings: ${money(wallet.individual)}`} onClick={() => go('walletIndividual')} />
              <Choice icon={Users} title="Group savings" subtitle={`Your contribution: ${money(wallet.group)}`} onClick={() => go('walletGroup')} />
              <Choice icon={HandCoins} title="Dues and welfare" subtitle={wallet.duesStatus === 'paid' ? 'Paid · GH₵20' : 'GH₵20 due on 31 Dec 2026'} onClick={() => go('walletDues')} />
              <Choice icon={Receipt} title="Loans" subtitle={wallet.loanRequest ? 'Your request is waiting for the lender' : 'See your loan and repayments'} onClick={() => go('walletLoans')} />
            </div>
            <div className="actions">
              <Primary onClick={() => { setDraft({ ...draft, walletAmount: '', walletTarget: 'individual', walletAction: 'save' }); go('walletAmount') }}>Save money</Primary>
              <Secondary onClick={() => go('walletHistory')}>See wallet history</Secondary>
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
          <Flow title={group ? 'Group savings' : 'Individual savings'} onBack={back} listening={listening} onListen={listen} listenText={`${group ? 'Group savings. Your contribution is' : 'Individual savings. Your savings are'} ${money(balance)}.`}>
            <h1 className="question">{group ? 'Group savings' : 'Individual savings'}</h1>
            <div className="summary-box">
              <span>{group ? 'Your contribution to group savings' : 'Your confirmed savings'}</span>
              <strong style={{ fontSize: 34 }}>{money(balance)}</strong>
              {group && <span>{data.membership === 'member' ? 'Afram Plains Farmers Group.' : 'Sample group contribution.'} Other members’ personal balances are not shown.</span>}
            </div>
            {!group && (
              <div className="card" style={{ marginTop: 14 }}>
                <strong>Your savings goal: {money(wallet.goal)}</strong>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${goalPart}%` }} /></div>
                <p className="hint">{money(wallet.individual)} of {money(wallet.goal)} saved. This goal is your choice.</p>
                <Secondary onClick={() => { setDraft({ ...draft, walletAmount: String(wallet.goal), walletAction: 'goal' }); go('walletGoal') }}>Change my savings goal</Secondary>
              </div>
            )}
            <h2 className="section-title">History</h2>
            <div className="stack">
              {history.map((item) => (
                <div className="record" key={item.id}>
                  <span className="choice-icon"><Coins size={26} aria-hidden="true" /></span>
                  <span className="record-body">
                    <span className="record-title">{item.title}</span>
                    <span className="record-meta">{formatDate(item.date)}</span>
                    <span className={`tag ${item.status === 'Confirmed' ? 'saved' : 'wait'}`} style={{ marginTop: 6 }}>{item.status}</span>
                  </span>
                  <span className="record-amount">{money(item.amount)}</span>
                </div>
              ))}
            </div>
            <div className="actions">
              <Primary onClick={() => { setDraft({ ...draft, walletAmount: '', walletTarget: group ? 'group' : 'individual', walletAction: 'save' }); go('walletAmount') }}>
                {group ? 'Add to group savings' : 'Add to my savings'}
              </Primary>
            </div>
          </Flow>
        )
      }

      case 'walletGoal':
        return (
          <Flow title="Savings goal" onBack={back} listening={listening} onListen={listen} listenText="Choose the amount you want to save. This goal is optional.">
            <h1 className="question">How much do you want to save?</h1>
            <p className="lead">This goal is optional. You can change it later.</p>
            <div className="amount-display">{money(draft.walletAmount || 0)}</div>
            <Keypad
              onKey={(key) => setDraft({ ...draft, walletAmount: `${draft.walletAmount || ''}${key}`.replace(/^0+(?=\d)/, '').slice(0, 8) })}
              onDelete={() => setDraft({ ...draft, walletAmount: (draft.walletAmount || '').slice(0, -1) })}
            />
            {error && <ErrorBox text={error} />}
            <div className="actions">
              <Primary onClick={() => {
                if (Number(draft.walletAmount || 0) <= 0) {
                  setError('Enter the amount you want to save.')
                  return
                }
                update({ wallet: { ...walletState(data), goal: Number(draft.walletAmount) } })
                setToast('Your savings goal is saved.')
                back()
              }}>Save my goal</Primary>
            </div>
          </Flow>
        )

      case 'walletDues': {
        const wallet = walletState(data)
        return (
          <Flow title="Dues and welfare" onBack={back} listening={listening} onListen={listen} listenText={`Dues and welfare. The amount is 20 Ghana cedis, due on 31 December 2026. Status: ${wallet.duesStatus === 'paid' ? 'paid' : 'not paid yet'}.`}>
            <h1 className="question">Dues and welfare</h1>
            <ul className="review-list">
              <li><span>Payment</span><strong>Group dues</strong></li>
              <li><span>Group</span><strong>Afram Plains Farmers Group</strong></li>
              <li><span>Amount</span><strong>{money(20)}</strong></li>
              <li><span>Due date</span><strong>31 Dec 2026</strong></li>
              <li><span>Status</span><strong>{wallet.duesStatus === 'paid' ? 'Paid' : wallet.duesStatus === 'waiting' ? 'Waiting for internet' : 'Not paid yet'}</strong></li>
            </ul>
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="You choose whether to pay">
                Nothing is paid automatically unless you agree to it.
              </Notice>
            </div>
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
        return (
          <Flow title="Loans" onBack={back} listening={listening} onListen={listen} listenText="Loans. See the amount, the repayment dates, and the repayments already made. A loan request is decided by the lender.">
            <h1 className="question">Loans</h1>
            <ul className="review-list">
              <li><span>Loan</span><strong>Sample loan</strong></li>
              <li><span>Amount borrowed</span><strong>{money(600)}</strong></li>
              <li><span>Still to repay</span><strong>{money(wallet.loanRemaining ?? 450)}</strong></li>
              <li><span>Next repayment</span><strong>{(wallet.loanRemaining ?? 450) === 0 ? 'None' : `${money(50)} on 5 Jan 2027`}</strong></li>
              <li><span>Lender</span><strong>Financial partner</strong></li>
              <li><span>Repayment terms</span><strong>Sample: {money(50)} at each repayment date</strong></li>
              <li><span>Status</span><strong>{(wallet.loanRemaining ?? 450) === 0 ? 'Fully repaid' : 'Repaying'}</strong></li>
            </ul>
            <h2 className="section-title">Repayment schedule</h2>
            <ul className="review-list">
              <li><span>5 Dec 2026 · {money(50)}</span><strong>Paid</strong></li>
              <li><span>20 Dec 2026 · {money(50)}</span><strong>Paid</strong></li>
              <li><span>27 Dec 2026 · {money(50)}</span><strong>Paid</strong></li>
              <li><span>5 Jan 2027 · {money(50)}</span><strong>{wallet.repaidNext ? 'Paid' : 'Coming up'}</strong></li>
            </ul>
            <p className="hint" style={{ marginTop: 10 }}>Sample loan details for this demonstration.</p>
            <div className="actions">
              {(wallet.loanRemaining ?? 450) > 0 && !wallet.repaidNext && (
                <Primary onClick={() => { setDraft({ ...draft, walletAmount: '50', walletTarget: 'loan', walletAction: 'repay' }); go('walletReview') }}>Repay GH₵50</Primary>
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
                You asked about a loan of {money(wallet.loanRequest)}. Sending a request does not mean it is approved.
              </Notice>
            ) : (
              <>
                <p className="lead">Choose the amount you want to ask about. The lender decides whether to approve it.</p>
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
                    setError('Sending a loan request needs internet. Please try again when internet is available.')
                    return
                  }
                  update({ wallet: { ...wallet, loanRequest: draft.walletAmount } })
                }}>Send loan request</Primary>
              )}
              <Secondary onClick={back}>Go back</Secondary>
            </div>
            {error && <ErrorBox text={error} />}
          </Flow>
        )
      }

      case 'walletAmount':
        return (
          <Flow title="Save money" onBack={back} listening={listening} onListen={listen} listenText={`How much do you want to add to ${draft.walletTarget === 'group' ? 'group savings' : 'your individual savings'}?`}>
            <h1 className="question">How much do you want to save?</h1>
            <p className="lead">This will go to {draft.walletTarget === 'group' ? 'your group savings' : 'your individual savings'}.</p>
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
                if (Number(draft.walletAmount || 0) <= 0) {
                  setError('Enter the amount you want to save.')
                  return
                }
                go('walletReview')
              }}>Next</Primary>
            </div>
          </Flow>
        )

      case 'walletReview': {
        const action = draft.walletAction
        const recipient = action === 'dues' ? 'Afram Plains Farmers Group, dues' : action === 'repay' ? 'Financial partner, loan repayment' : draft.walletTarget === 'group' ? 'Your group savings' : 'Your individual savings'
        return (
          <Flow title="Check payment" onBack={back} listening={listening} onListen={listen} listenText={`Please check this payment. Amount ${money(draft.walletAmount)}. Recipient ${recipient}. Fee zero.`}>
            <h1 className="question">Is this payment correct?</h1>
            <ul className="review-list">
              <li><span>Amount</span><strong>{money(draft.walletAmount)}</strong></li>
              <li><span>Fee</span><strong>{money(0)}</strong></li>
              <li><span>Total</span><strong>{money(draft.walletAmount)}</strong></li>
              <li><span>Goes to</span><strong>{recipient}</strong></li>
            </ul>
            <p className="hint" style={{ marginTop: 10 }}>Sample payment for this demonstration. No real money is moved.</p>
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
                      history: [{ id: reference, title: recipient, amount, date: todayISO(), status: 'Waiting for internet', kind: action === 'repay' ? 'loan' : action === 'dues' ? 'dues' : draft.walletTarget }, ...wallet.history],
                      receipt: { title: action === 'dues' ? 'Group dues' : action === 'repay' ? 'Loan repayment' : 'Savings', amount, recipient, fee: 0, status: 'Waiting for internet', reference },
                    },
                  })
                  go('walletReceipt')
                  return
                }
                update({
                  wallet: {
                    ...wallet,
                    individual: action === 'save' && draft.walletTarget !== 'group' ? wallet.individual + amount : wallet.individual,
                    group: action === 'save' && draft.walletTarget === 'group' ? wallet.group + amount : wallet.group,
                    duesStatus: action === 'dues' ? 'paid' : wallet.duesStatus,
                    loanRemaining: action === 'repay' ? Math.max(0, (wallet.loanRemaining ?? 450) - amount) : (wallet.loanRemaining ?? 450),
                    repaidNext: action === 'repay' ? true : wallet.repaidNext,
                    checkedAt: 'Just now',
                    history: [{ id: reference, title: action === 'dues' ? 'Group dues paid' : action === 'repay' ? 'Loan repayment' : draft.walletTarget === 'group' ? 'Added to group savings' : 'Added to individual savings', amount, date: todayISO(), status: 'Confirmed', kind: action === 'repay' ? 'loan' : action === 'dues' ? 'dues' : draft.walletTarget }, ...wallet.history],
                    receipt: { title: action === 'dues' ? 'Group dues' : action === 'repay' ? 'Loan repayment' : 'Savings', amount, recipient, fee: 0, status: 'Confirmed', reference },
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
            <p className="hint" style={{ marginTop: 10 }}>Sample receipt for this demonstration.</p>
            <div className="actions">
              <Primary onClick={() => { resetTo('home'); go('wallet') }}>Back to my wallet</Primary>
            </div>
          </Flow>
        )
      }

      case 'walletHistory': {
        const wallet = walletState(data)
        return (
          <Flow title="Wallet history" onBack={back} listening={listening} onListen={listen} listenText="Wallet history. Each payment shows whether it is confirmed or waiting.">
            <h1 className="question">Wallet history</h1>
            <div className="stack">
              {wallet.history.map((item) => (
                <div className="record" key={item.id}>
                  <span className="choice-icon"><Receipt size={26} aria-hidden="true" /></span>
                  <span className="record-body">
                    <span className="record-title">{item.title}</span>
                    <span className="record-meta">{formatDate(item.date)}</span>
                    <span className={`tag ${item.status === 'Confirmed' ? 'saved' : 'wait'}`} style={{ marginTop: 6 }}>{item.status}</span>
                  </span>
                  <span className="record-amount">{money(item.amount)}</span>
                </div>
              ))}
            </div>
          </Flow>
        )
      }

      case 'opportunities':
        return (
          <Flow title="Opportunities" onBack={back} listening={listening} onListen={listen} listenText="There are no confirmed opportunities to show right now. Keeping your records helps you stay organized.">
            <h1 className="question">Opportunities</h1>
            <div className="card empty">
              <HandCoins size={44} color="#195C40" aria-hidden="true" />
              <p><strong style={{ color: '#195C40' }}>No confirmed opportunities right now</strong></p>
              <p>When LbH or a partner has a real offer, it will appear here with who offers it, what it gives, and what it requires.</p>
            </div>
            <div style={{ marginTop: 14 }}>
              <Notice icon={ShieldCheck} title="No promise of a loan">
                Keeping records or finishing 30 days does not guarantee a loan or approval. Each partner decides.
              </Notice>
            </div>
            <div className="actions">
              <Secondary onClick={() => go('progress')}>See my 30 day records</Secondary>
            </div>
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
          <Flow title="30 day records" onBack={back} listening={listening} onListen={listen} listenText={`30 day records. You have activity or a quiet day saved on ${active} days.`}>
            <h1 className="question">30 day records</h1>
            <p className="lead">Record real activity when it happens. If nothing happened, choose “Nothing to record today”.</p>
            <div className="card">
              <strong>{active} of 30 days have an entry</strong>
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
              <li><span>Days 8 to 14 · Review your history</span><strong>{active >= 8 ? 'Reached' : 'Coming up'}</strong></li>
              <li><span>Days 15 to 21 · Use your records</span><strong>{active >= 15 ? 'Reached' : 'Coming up'}</strong></li>
              <li><span>Days 22 to 30 · Review the month</span><strong>{active >= 30 ? 'Reached' : 'Coming up'}</strong></li>
            </ul>
            <div className="day-legend">
              <span><Check size={16} aria-hidden="true" /> Activity recorded</span>
              <span>– Nothing to record</span>
              <span>· No entry</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <Notice icon={CheckCircle2} title="What finishing means">
                Finishing 30 days helps you build a record of your business. It can help you see opportunities when they are available. It does not guarantee a loan.
              </Notice>
            </div>
            <div className="actions">
              <Primary onClick={() => go('chooseActivity')}>Record activity</Primary>
            </div>
          </Flow>
        )
      }

      case 'learning':
        return (
          <Flow title="Learning" onBack={back} listening={listening} onListen={listen} listenText="Learning. Short lessons about keeping records.">
            <h1 className="question">Learning</h1>
            <p className="lead">Short lessons. You can repeat any lesson.</p>
            <div className="stack">
              {[
                ['l1', 'How to record a sale', 'Three short steps'],
                ['l2', 'Remember who owes you', 'Mark a sale that is not paid yet'],
                ['l3', 'Why groups come together', 'How cooperatives can help members'],
              ].map(([id, title, subtitle]) => (
                <Choice
                  key={id}
                  icon={data.lessonsDone.includes(id) ? CheckCircle2 : BookOpen}
                  title={title}
                  subtitle={data.lessonsDone.includes(id) ? `Finished · ${subtitle}` : subtitle}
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
            <div className="card" style={{ fontSize: 19, lineHeight: 1.5 }}>{lessonText(draft.lesson)}</div>
            <h2 className="section-title">Check what you learned</h2>
            <p className="lead">{draft.lesson === 'l2' ? 'Can you mark a sale as paid later?' : draft.lesson === 'l3' ? 'Is joining a cooperative your choice?' : 'Where do you start to record a sale?'}</p>
            <div className="stack">
              {(draft.lesson === 'l2' ? ['Yes, open the record and tap Mark as paid', 'No, it cannot be changed'] : draft.lesson === 'l3' ? ['Yes, joining is my choice', 'No, everyone must join'] : ['Tap Record activity', 'I must send a message first']).map((answer, index) => (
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
                ? 'LbH can receive your business records to help with services you ask for. You can stop this at any time.'
                : 'Your business records stay on this phone. They are not sent to LbH unless you allow it.'}
            </Notice>
            <h2 className="section-title">A request to share</h2>
            <ul className="review-list">
              <li><span>Who receives it</span><strong>LbH</strong></li>
              <li><span>What is requested</span><strong>Your business activity records</strong></li>
              <li><span>Why</span><strong>To understand your business if you ask for a service</strong></li>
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
                    setToast('Sharing stopped. Future records stay private. Information already received by LbH follows its retention rules.')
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
          <Flow title="Settings" onBack={back} listening={listening} onListen={listen} listenText="Settings. You can make the text bigger, change your PIN, or sign out.">
            <h1 className="question">Settings</h1>
            <div className="stack">
              <Choice icon={FileText} title={data.largeText ? 'Use normal text size' : 'Make text bigger'} subtitle={data.largeText ? 'Bigger text is on' : 'Easier to read'} onClick={() => update({ largeText: !data.largeText })} />
              <Choice icon={data.online ? Wifi : WifiOff} title={data.online ? 'Internet is on' : 'No internet'} subtitle="See how your records are saved" onClick={() => go('connection')} />
              <Choice icon={BookOpen} title={`Language: ${data.language || 'English'}`} subtitle="Choose the language for CAPTR" onClick={() => go('language')} />
              <Choice icon={Lock} title="Change my PIN" onClick={() => { setPinEntry(''); setDraft({ ...draft, pinPurpose: 'change' }); go('pinCreate') }} />
              <Choice icon={ShieldCheck} title="Sharing my information" onClick={() => go('sharing')} />
              <Choice icon={CalendarDays} title={data.reminder ? 'Daily reminder is on' : 'Remind me to record'} subtitle={data.reminder ? 'Tap to turn the reminder off' : 'A gentle reminder to keep your records'} onClick={() => { update({ reminder: !data.reminder }); setToast(data.reminder ? 'Reminder turned off.' : 'Reminder turned on.') }} />
              <Choice icon={Smartphone} title="Sign out" subtitle="Your saved records stay on this phone" onClick={() => { setPinEntry(''); resetTo('unlock') }} />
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
          <Workspace title="My group" listening={listening} onListen={listen} listen={listen} screenRef={screenRef}>
            <h1 className="greeting">Welcome, Joseph</h1>
            <p className="lead">Afram Plains Farmers Group</p>
            <div className="summary-grid">
              <div className="summary-box"><span>People in your group</span><strong>120</strong></div>
              <div className="summary-box"><span>People who want to join</span><strong>{data.joinRequests.filter((item) => item.status === 'waiting').length}</strong></div>
            </div>
            <div className="grid-2" style={{ marginTop: 14 }}>
              <button type="button" className="tile" onClick={() => go('leaderRequests')}><UserPlus size={30} aria-hidden="true" />Add people<small>Invite or accept members</small></button>
              <button type="button" className="tile" onClick={() => go('leaderAnnounce')}><Megaphone size={30} aria-hidden="true" />Tell my group<small>Send an announcement</small></button>
              <button type="button" className="tile" onClick={() => go('leaderMeeting')}><CalendarDays size={30} aria-hidden="true" />Plan a gathering<small>Share where and when</small></button>
              <button type="button" className="tile" onClick={() => go('leaderMoney')}><Wallet size={30} aria-hidden="true" />Group money<small>Dues and contributions</small></button>
              <button type="button" className="tile" onClick={() => go('leaderRoster')}><Users size={30} aria-hidden="true" />Group members<small>Who joined and first records</small></button>
              <button type="button" className="tile" onClick={() => go('leaderInvite')}><UserPlus size={30} aria-hidden="true" />Invite a member<small>Code, link or phone number</small></button>
              <button type="button" className="tile" onClick={() => go('leaderTraining')}><GraduationCap size={30} aria-hidden="true" />Training and progress<small>Group training and shared needs</small></button>
              <button type="button" className="tile" onClick={() => go('leaderSupport')}><CircleHelp size={30} aria-hidden="true" />Support requests<small>Help members asked for</small></button>
            </div>
            <h2 className="section-title">Group setup</h2>
            <ul className="review-list">
              <li><span>Group approved by LbH</span><strong>Done</strong></li>
              <li><span>Invitation code ready</span><strong>Done</strong></li>
              <li><span>First group training</span><strong>Planned</strong></li>
            </ul>
            <div style={{ marginTop: 14 }}>
              <Notice icon={Lock} title="Members’ private records">
                You can see group activity. You cannot see a member’s private sales or spending.
              </Notice>
            </div>
          </Workspace>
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
                  <strong style={{ fontSize: 20 }}>{item.name}</strong>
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
                style={{ minHeight: 140, fontSize: 19 }}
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
              <div className="summary-box"><span>Group savings</span><strong>{money(2400)}</strong></div>
              <div className="summary-box"><span>Members who paid dues</span><strong>96 of 120</strong></div>
            </div>
            <div style={{ marginTop: 14 }}>
              <Notice icon={Lock} title="Personal balances stay private">
                Members’ personal savings balances are not shown to other members. These are sample amounts for this demonstration.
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
              <div className="summary-box"><span>Assigned groups</span><strong>4</strong></div>
              <div className="summary-box"><span>People who need help</span><strong>{2 + data.helpRequests.length}</strong></div>
            </div>
            <h2 className="section-title">Next visit</h2>
            <div className="card">
              <strong style={{ fontSize: 19 }}>Afram Plains Farmers Group</strong>
              <p className="hint">{formatDate(todayISO(3))} · Training on keeping records</p>
            </div>
            <h2 className="section-title">People who asked for help</h2>
            <div className="stack">
              {[
                { id: 'o1', name: 'Ama Mensah', topic: 'How to record a sale' },
                { id: 'o2', name: 'Yaw Boateng', topic: 'Joining a group' },
                ...data.helpRequests.map((item) => ({ id: item.id, name: data.profileDetails.fullName, topic: item.topic })),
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
            <h2 className="section-title">Leader applications to check</h2>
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
            <p className="lead">Programme activity for LbH staff</p>
            <div className="summary-grid">
              <div className="summary-box"><span>People signed up</span><strong>1,248</strong></div>
              <div className="summary-box"><span>Saved a first record</span><strong>936</strong></div>
              <div className="summary-box"><span>Active groups</span><strong>42</strong></div>
              <div className="summary-box"><span>Leader requests</span><strong>{data.leaderApplications.filter((item) => item.status === 'waiting').length}</strong></div>
            </div>
            <h2 className="section-title">Leader applications</h2>
            <div className="stack">
              {data.leaderApplications.map((item) => (
                <div className="card" key={item.id}>
                  <strong style={{ fontSize: 20 }}>{item.group}</strong>
                  <p className="hint">{item.name} · {item.area}</p>
                  <p><span className={`tag ${item.status === 'approved' ? 'saved' : item.status === 'waiting' || item.status === 'more' ? 'wait' : 'owed'}`}>
                    {item.status === 'waiting' ? 'Waiting for review' : item.status === 'approved' ? 'Approved' : item.status === 'rejected' ? 'Not approved' : 'More information requested'}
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
              <li><span>Signed up</span><strong>1,248</strong></li>
              <li><span>Saved a first record</span><strong>936</strong></li>
              <li><span>Returned to record again</span><strong>612</strong></li>
              <li><span>Stopped during signup</span><strong>184</strong></li>
              <li><span>Looked at a service or opportunity</span><strong>97</strong></li>
            </ul>
            <h2 className="section-title">Where people signed up from</h2>
            <ul className="review-list">
              <li><span>Invited by a group</span><strong>540</strong></li>
              <li><span>Helped by a field officer</span><strong>418</strong></li>
              <li><span>Invited by another user</span><strong>176</strong></li>
              <li><span>Joined on their own</span><strong>114</strong></li>
            </ul>
            <h2 className="section-title">Records waiting to be sent</h2>
            <div className="card">
              <strong style={{ fontSize: 22 }}>18</strong>
              <p className="hint">Records that users allowed to share, waiting for internet.</p>
            </div>
            <h2 className="section-title">Records that need review</h2>
            <div className="card">
              <strong style={{ fontSize: 19 }}>6 records with unusual amounts</strong>
              <p className="hint">The user was asked to check each number. These records are kept for review.</p>
            </div>
            <h2 className="section-title">Field teams</h2>
            <ul className="review-list">
              <li><span>Kwame · Afram Plains</span><strong>4 groups</strong></li>
              <li><span>Abena · Nkoranza</span><strong>3 groups</strong></li>
              <li><span>Field teams needing support</span><strong>1</strong></li>
            </ul>
            <h2 className="section-title">Support requests</h2>
            <div className="card">
              <strong style={{ fontSize: 22 }}>{5 + data.helpRequests.length}</strong>
              <p className="hint">Requests for help that are still open.</p>
            </div>
            <h2 className="section-title">Training progress</h2>
            <div className="card">
              <strong style={{ fontSize: 19 }}>28 of 42 groups completed record keeping training</strong>
            </div>
            <h2 className="section-title">Recent decisions</h2>
            <ul className="review-list">
              {data.leaderApplications.filter((item) => item.status !== 'waiting').map((item) => (
                <li key={item.id}><span>{item.group}</span><strong>{item.status === 'approved' ? 'Approved' : item.status === 'rejected' ? 'Not approved' : 'More information requested'}</strong></li>
              ))}
              {data.leaderApplications.every((item) => item.status === 'waiting') && <li><span>Leader applications</span><strong>No decisions yet</strong></li>}
            </ul>
            <p className="hint" style={{ marginTop: 12 }}>Numbers on this screen are sample data for the demonstration.</p>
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
              <strong style={{ fontSize: 20 }}>Invitation from {data.profileDetails.fullName}</strong>
              <p style={{ fontSize: 18, lineHeight: 1.5 }}>Keep your business records in one simple place with CAPTR.</p>
              <p className="hint">Invitation code: AMA24</p>
            </div>
            <div className="actions">
              <Primary onClick={() => { setDraft({ ...draft, sentKind: 'invitation' }); go('sentConfirmation') }}>Send invitation by SMS</Primary>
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
                <strong style={{ fontSize: 20 }}>Keeping business records</strong>
                <p className="hint">Saturday at the community center</p>
                <p><span className="tag wait">Planned</span></p>
              </div>
              <div className="card">
                <strong style={{ fontSize: 20 }}>Group progress</strong>
                <p className="hint">74 of 120 members have saved a first record.</p>
                <div className="progress-track"><div className="progress-fill" style={{ width: '62%' }} /></div>
                <p className="hint">Progress is based on taking part, not on sales or wealth.</p>
              </div>
              <div className="card">
                <strong style={{ fontSize: 20 }}>Group needs shared by members</strong>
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
                  <strong style={{ fontSize: 19 }}>Ama Mensah</strong>
                  <p className="hint">{formatDate(todayISO(-7))} · Showed how to record a sale · Completed on her own</p>
                </div>
              )}
              {(data.visitNotes || []).map((note) => (
                <div className="card" key={note.id}>
                  <strong style={{ fontSize: 19 }}>{note.name}</strong>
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
          <Flow title={title} onBack={back} listening={listening} onListen={listen} listenText={data.online ? `${title} prepared to send by SMS.` : `${title} saved to send later.`}>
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
            <Notice icon={Smartphone} title={data.online ? 'SMS in this demonstration' : 'Waiting for internet'}>
              {data.online
                ? 'This demonstration shows the message as ready. No real SMS is sent.'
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
                You can record business activity with or without internet. Your records are saved on this phone.
              </Notice>
            </div>
            <div className="actions">
              <Primary onClick={back}>Done</Primary>
            </div>
          </Flow>
        )

      case 'language':
        return (
          <Flow title="Language" onBack={back} listening={listening} onListen={listen} listenText="Choose the language for CAPTR. English is available now.">
            <h1 className="question">Choose a language</h1>
            <div className="stack">
              <Choice icon={BookOpen} title="English" subtitle="Available now" selected={(data.language || 'English') === 'English'} onClick={() => { update({ language: 'English' }); setToast('Language set to English.'); back() }} />
            </div>
            <div style={{ marginTop: 14 }}>
              <Notice icon={BookOpen} title="Other languages">
                Other languages will be added after testing with local speakers.
              </Notice>
            </div>
          </Flow>
        )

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
              ].map(([id, name, topic]) => {
                const done = (data.leaderSupportDone || []).includes(id)
                return (
                  <div className="card" key={id}>
                    <strong style={{ fontSize: 20 }}>{name}</strong>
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
              <strong style={{ fontSize: 20 }}>Afram Plains Farmers Group</strong>
              <p className="hint">{formatDate(todayISO(3))} · Training on keeping records</p>
              <span className={`tag ${data.trainingDone ? 'saved' : 'wait'}`}>{data.trainingDone ? 'Training delivered' : 'Planned'}</span>
            </div>
            <div className="stack" style={{ marginTop: 14 }}>
              {(data.trainingLog || []).map((item) => (
                <div className="card" key={item.id}>
                  <strong style={{ fontSize: 19 }}>{item.topic}</strong>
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

      default:
        return (
          <Flow title="CAPTR" onBack={() => resetTo('home')}>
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

  return (
    <div className="stage">
      <aside className={`presenter${presenterOpen ? ' open' : ''}`} aria-label="Presentation controls">
        <button type="button" className="presenter-toggle" aria-expanded={presenterOpen} onClick={() => setPresenterOpen((open) => !open)}>
          {presenterOpen ? 'Hide presentation controls' : 'Show presentation controls'}
        </button>
        <div className="presenter-brand"><BrandName /></div>
        <h1>CAPTR interface prototype</h1>
        <p>Click through the mobile screens. These controls are for the presentation and are outside the app.</p>
        <h2>View as</h2>
        <div className="role-list">
          {[
            ['owner', 'Business owner'],
            ['leader', 'Cooperative leader'],
            ['officer', 'Field officer'],
            ['admin', 'CAPTR administration'],
          ].map(([id, label]) => (
            <button key={id} type="button" className="role-option" aria-pressed={view === id} onClick={() => changeView(id)}>
              {label}
              {view === id && <Check size={18} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div className="demo-actions">
          <button type="button" className="demo-button" onClick={() => update({ online: !data.online })}>
            {data.online ? 'Internet: on' : 'Internet: off'}
            {data.online ? <Wifi size={18} aria-hidden="true" /> : <WifiOff size={18} aria-hidden="true" />}
          </button>
          <button type="button" className="demo-button" onClick={restart}>Restart demo</button>
        </div>
        <div className="demo-note">
          Demonstration SMS code: <strong>123456</strong><br />
          Invitation code: <strong>APF120</strong><br />
          Records are sample data saved in this browser.
        </div>
      </aside>

      <main className={`phone${data.largeText ? ' large-text' : ''}`} aria-label="CAPTR mobile app">
        <div className="status-bar">
          <span>9:41</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {data.online ? <Wifi size={15} aria-hidden="true" /> : <WifiOff size={15} aria-hidden="true" />}
            {data.online ? 'Internet on' : 'No internet'}
          </span>
        </div>
        {!hideTop && ['home', 'records', 'more'].includes(screen) && view === 'owner' && (
          <TopBar
            title={topTitle}
            onListen={() => listen(screen === 'home' ? `Good morning, ${data.name}. Tap Record activity to record a sale, purchase, planting or other work.` : screen === 'records' ? 'My records. Everything you have recorded.' : 'More. Other parts of CAPTR, including my profile, my group, my wallet and help.')}
            listening={listening}
            right={screen === 'home' ? (
              <button type="button" className="icon-button with-label" aria-label="I need help" onClick={() => go('help')}>
                <CircleHelp size={25} aria-hidden="true" />
                <span>Help</span>
              </button>
            ) : null}
          />
        )}
        {!hideTop && !(['home', 'records', 'more'].includes(screen) && view === 'owner') && ['leaderHome', 'officerHome', 'adminHome'].includes(screen) && (
          <TopBar
            title={screen === 'leaderHome' ? 'My group' : screen === 'officerHome' ? 'Field officer' : 'CAPTR administration'}
            listening={listening}
            onListen={() => listen(screen === 'leaderHome' ? 'Welcome, Joseph. Afram Plains Farmers Group. You can add people, tell your group, plan a gathering, and see group money.' : screen === 'officerHome' ? 'Welcome, Kwame. Your assigned groups and people who asked for help.' : 'CAPTR administration. Overview and leader applications.')}
          />
        )}
        {renderScreen()}
        {showNav && (
          <nav className="bottom-nav" aria-label="Main">
            <button type="button" className="nav-item" aria-current={navTarget === 'home' ? 'page' : undefined} onClick={() => resetTo('home')}>
              <Home aria-hidden="true" />
              Home
            </button>
            <button type="button" className="nav-item" aria-current={navTarget === 'records' ? 'page' : undefined} onClick={() => resetTo('records')}>
              <BookOpen aria-hidden="true" />
              My records
            </button>
            <button type="button" className="nav-item" aria-current={navTarget === 'more' ? 'page' : undefined} onClick={() => resetTo('more')}>
              <Grid2X2 aria-hidden="true" />
              More
            </button>
          </nav>
        )}
        {toast && <div className="toast" role="status">{toast}</div>}
      </main>
    </div>
  )
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function lessonText(id) {
  if (id === 'l2') return 'When a buyer will pay later, choose “No, they still owe me” and write the buyer’s name. Later, open the record and tap “Mark as paid” when they pay.'
  if (id === 'l3') return 'A cooperative is a group of people who work together. Members can learn together, plan together, and buy or sell together. Joining is your choice.'
  return 'To record a sale, tap Record activity. Choose “I sold something”. Choose what you sold, enter how many, and enter the amount. Then tap Save record.'
}

function ErrorBox({ text }) {
  return (
    <div className="error" role="alert">
      <AlertTriangle size={24} aria-hidden="true" style={{ flex: '0 0 auto' }} />
      <span>{text}</span>
    </div>
  )
}

function Flow({ title, onBack, children, listening, onListen, listenText }) {
  return (
    <>
      <TopBar title={title} onBack={onBack} listening={listening} onListen={onListen && listenText ? () => onListen(listenText) : undefined} />
      <div className="screen">{children}</div>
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
    <Notice tone="success" icon={CheckCircle2} title="Synced">
      You allowed sharing with LbH. Shared records have been sent.
    </Notice>
  )
}

function RecordRow({ record, onClick }) {
  const Icon = recordIcon(record.type)
  return (
    <button type="button" className="record" onClick={onClick}>
      <span className="choice-icon"><Icon size={26} aria-hidden="true" /></span>
      <span className="record-body">
        <span className="record-title">{record.title}</span>
        <span className="record-meta">
          {formatDate(record.date)}
          {record.quantity ? ` · ${record.quantity} ${record.unit}` : ''}
        </span>
        <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          <span className={`tag ${record.sharing === 'shared' ? 'saved' : 'private'}`}>
            {record.sharing === 'shared' ? <CheckCircle2 size={14} aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}
            {record.sharing === 'shared' ? 'Sharing allowed' : 'Private'}
          </span>
          {record.payment === 'owed' && <span className="tag owed"><HandCoins size={14} aria-hidden="true" /> Still owes me</span>}
        </span>
      </span>
      {record.amount !== null && <span className="record-amount">{money(record.amount)}</span>}
    </button>
  )
}

function PinScreen({ screen, pinEntry, setPinEntry, error, setError, onBack, listening, onListen, listen, data, pinPurpose, onCreate, onConfirm, onUnlock, onForgot }) {
  const title = screen === 'pinCreate' ? 'Create your PIN' : screen === 'pinConfirm' ? 'Enter your PIN again' : 'Enter your PIN'
  const text = screen === 'pinCreate'
    ? 'Step 3 of 3. Choose a 4 number PIN that you will remember.'
    : screen === 'pinConfirm'
      ? 'Enter the same 4 number PIN again.'
      : 'Enter your 4 number PIN to open CAPTR.'

  const press = (key) => {
    const next = `${pinEntry}${key}`.slice(0, 4)
    setPinEntry(next)
    setError('')
  }

  return (
    <Flow title={screen === 'unlock' ? 'Open CAPTR' : 'Create PIN'} onBack={onBack} listening={listening} onListen={onListen} listenText={text}>
      {screen !== 'unlock' && (
        <span className="step">{pinPurpose ? (screen === 'pinCreate' ? 'Choose a new PIN' : 'Confirm your PIN') : 'Step 3 of 3'}</span>
      )}
      <h1 className="question">{title}</h1>
      <p className="lead">{screen === 'pinConfirm' ? 'This checks that you remember it.' : 'Use 4 numbers. Keep your PIN private.'}</p>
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
          {screen === 'unlock' ? 'Open CAPTR' : screen === 'pinConfirm' ? 'Confirm PIN' : 'Next'}
        </Primary>
        {pinEntry.length !== 4 && <p className="hint" style={{ textAlign: 'center' }}>Enter 4 numbers to continue.</p>}
        {screen === 'unlock' && <Secondary onClick={onForgot}>I forgot my PIN</Secondary>}
      </div>
    </Flow>
  )
}

function MemberGroup({ data, update, go }) {
  return (
    <>
      <div className="card">
        <strong style={{ fontSize: 22, color: '#195C40' }}>Afram Plains Farmers Group</strong>
        <p className="hint">You are a member</p>
      </div>
      <h2 className="section-title">Message from your group leader</h2>
      <div className="card">
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
          <Megaphone size={24} color="#195C40" aria-hidden="true" />
          <strong>Group announcement</strong>
        </div>
        <p style={{ fontSize: 18, lineHeight: 1.45, margin: '0 0 12px' }}>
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
        <button type="button" className="tile" onClick={() => go('wallet')}><Wallet size={30} aria-hidden="true" />Group payments<small>Dues and contributions</small></button>
        <button type="button" className="tile" onClick={() => go('learning')}><GraduationCap size={30} aria-hidden="true" />Group training<small>Short lessons</small></button>
        <button type="button" className="tile" onClick={() => go('help')}><CircleHelp size={30} aria-hidden="true" />Ask for help<small>Contact your leader or LbH</small></button>
        <button type="button" className="tile" onClick={() => go('opportunities')}><HandCoins size={30} aria-hidden="true" />Group opportunities<small>Support for the group</small></button>
        <button type="button" className="tile" onClick={() => go('groupNeeds')}><ClipboardList size={30} aria-hidden="true" />Share a group need<small>{data.groupNeedShared ? 'You shared a need' : 'Only what you choose'}</small></button>
        <button type="button" className="tile" onClick={() => go('invitePeer')}><UserPlus size={30} aria-hidden="true" />Invite someone<small>Share CAPTR with someone you trust</small></button>
      </div>
      <div style={{ marginTop: 14 }}>
        <Notice icon={Lock} title="Your records stay private">
          The group leader does not automatically see your sales or spending.
        </Notice>
      </div>
    </>
  )
}
