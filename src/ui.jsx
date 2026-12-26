import { createContext, useContext } from 'react'
import { Check, ChevronLeft, Menu, Moon, Sun, User, Volume2, VolumeX } from 'lucide-react'
import { copy, useCopy, useLanguage } from './copy.js'

export const ThemeToggleContext = createContext(null)

export function IconButton({ label, onClick, children, showLabel = false, visibleLabel }) {
  return (
    <button
      type="button"
      className={`icon-button${showLabel ? ' with-label' : ''}`}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      {children}
      {showLabel && <span>{visibleLabel || label}</span>}
    </button>
  )
}

export function BrandName({ light = false, compact = false }) {
  return (
    <span className={`captr-brand${light ? ' light' : ''}${compact ? ' compact' : ''}`} aria-label="CAPTR by LbH">
      <img className="captr-logo" src="/brand/captr-logo.png" alt="CAPTR" />
      <span className="captr-brand-by" aria-hidden="true">by LbH</span>
    </span>
  )
}

export function TopBar({ title, onBack, onListen, listening, right, onMenu, onProfile }) {
  const theme = useContext(ThemeToggleContext)
  const t = useCopy()
  const showMenu = Boolean(onMenu) && !onBack && !onProfile
  const showProfile = Boolean(onProfile) && !onBack
  const homeTitle = !title || title === 'CAPTR' || title === 'Home' || title === 'Activities' || title === 'Products' || title === 'Fie' || title === 'Nnɛ adwuma' || title === 'Nneɛma' || title === 'My group' || title === 'Field officer' || title === 'CAPTR administration'
  const showBrand = Boolean(title) && !onBack && homeTitle
  return (
    <header className={`topbar${onBack ? ' topbar-flow' : ''}`}>
      <div className="topbar-start">
        {showMenu && (
          <IconButton label={t('menu')} visibleLabel={t('menu')} showLabel onClick={onMenu}>
            <Menu size={25} aria-hidden="true" />
          </IconButton>
        )}
        {showProfile && (
          <IconButton label={t('myProfile')} visibleLabel={t('me')} showLabel onClick={onProfile}>
            <User size={24} aria-hidden="true" />
          </IconButton>
        )}
        {onBack && (
          <IconButton label={t('back')} visibleLabel={t('back')} showLabel onClick={onBack}>
            <ChevronLeft size={26} aria-hidden="true" />
          </IconButton>
        )}
      </div>
      <div className="topbar-center">
        {showBrand ? <BrandName compact /> : <p className="topbar-heading">{title}</p>}
      </div>
      <div className="topbar-end">
        {right}
        {theme && (
          <IconButton label={theme.light ? t('useDark') : t('useLight')} visibleLabel={theme.light ? t('dark') : t('light')} showLabel onClick={theme.toggle}>
            {theme.light ? <Moon size={24} aria-hidden="true" /> : <Sun size={24} aria-hidden="true" />}
          </IconButton>
        )}
        {onListen && (
          <IconButton label={listening ? t('stop') : t('listen')} visibleLabel={listening ? t('stop') : t('listen')} showLabel onClick={onListen}>
            {listening ? <VolumeX size={24} aria-hidden="true" /> : <Volume2 size={24} aria-hidden="true" />}
          </IconButton>
        )}
      </div>
    </header>
  )
}

export function Choice({ icon: Icon, title, subtitle, selected, onClick, disabled }) {
  return (
    <button
      type="button"
      className={`choice${selected ? ' selected' : ''}`}
      onClick={onClick}
      aria-pressed={selected ? true : undefined}
      disabled={disabled}
    >
      {Icon && (
        <span className="choice-icon" aria-hidden="true">
          <Icon size={28} />
        </span>
      )}
      <span className="choice-text">
        <span>{title}</span>
        {subtitle && <span className="choice-sub">{subtitle}</span>}
      </span>
      {selected && <Check className="choice-check" size={26} aria-label="Selected" />}
    </button>
  )
}

export function Primary({ children, onClick, disabled, type = 'button' }) {
  return (
    <button type={type} className="btn btn-primary" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export function Secondary({ children, onClick, disabled }) {
  return (
    <button type="button" className="btn btn-secondary" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export function Notice({ tone = 'default', icon: Icon, title, children }) {
  return (
    <div className={`notice ${tone}`} role={tone === 'warning' ? 'status' : undefined}>
      {Icon && <Icon size={26} aria-hidden="true" style={{ flex: '0 0 auto', marginTop: 2 }} />}
      <div>
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  )
}

export function Keypad({ onKey, onDelete, decimal = false }) {
  const language = useLanguage()
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', decimal ? '.' : '', '0', 'del']
  return (
    <div className="keypad" aria-label="Number keypad">
      {keys.map((key, index) =>
        key === '' ? (
          <span key={`empty-${index}`} />
        ) : (
          <button
            key={key}
            type="button"
            className={`key${key === 'del' ? ' key-delete' : ''}`}
            onClick={() => (key === 'del' ? onDelete() : onKey(key))}
            aria-label={key === 'del' ? copy(language, 'delete') : key === '.' ? 'Decimal point' : key}
          >
            {key === 'del' ? copy(language, 'delete') : key}
          </button>
        ),
      )}
    </div>
  )
}

export function money(value) {
  const number = Number(value || 0)
  return `GH₵${number.toLocaleString('en-GH', { minimumFractionDigits: number % 1 ? 2 : 0, maximumFractionDigits: 2 })}`
}

export function formatDate(value) {
  if (!value) return ''
  const date = new Date(`${value}T12:00:00`)
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

export function todayISO(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
