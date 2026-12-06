/**
 * Site-wide language switching using the free Google Translate website widget
 * (no API key required). The chosen language is persisted in localStorage and
 * mirrored to the `googtrans` cookie, which the widget reads on load.
 */

export type Language = { code: string; label: string; native: string }

export const LANGUAGES: Language[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'de', label: 'German', native: 'Deutsch' },
  { code: 'it', label: 'Italian', native: 'Italiano' },
  { code: 'pt', label: 'Portuguese', native: 'Português' },
  { code: 'nl', label: 'Dutch', native: 'Nederlands' },
  { code: 'ru', label: 'Russian', native: 'Русский' },
  { code: 'ar', label: 'Arabic', native: 'العربية' },
  { code: 'tr', label: 'Turkish', native: 'Türkçe' },
  { code: 'zh-CN', label: 'Chinese', native: '中文' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
  { code: 'ko', label: 'Korean', native: '한국어' },
  { code: 'id', label: 'Indonesian', native: 'Bahasa Indonesia' },
]

export const DEFAULT_LANG = 'en'
const STORAGE_KEY = 'dflex-language'
const SCRIPT_ID = 'google-translate-script'
const CONTAINER_ID = 'google_translate_element'

declare global {
  interface Window {
    google?: any
    googleTranslateElementInit?: () => void
  }
}

export function getSavedLanguage(): string {
  if (typeof window === 'undefined') return DEFAULT_LANG
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved
  } catch {
    /* localStorage unavailable (private mode etc.) */
  }
  return DEFAULT_LANG
}

function saveLanguage(code: string) {
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    /* ignore */
  }
}

function setCookie(value: string | null) {
  const host = window.location.hostname
  const expires = value ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT'
  const v = value ?? ''
  // Write for the bare path and the domain variants Google may have used.
  document.cookie = `googtrans=${v}; path=/${expires}`
  if (host.includes('.')) {
    document.cookie = `googtrans=${v}; path=/; domain=${host}${expires}`
    document.cookie = `googtrans=${v}; path=/; domain=.${host.replace(/^www\./, '')}${expires}`
  }
}

/**
 * Google Translate swaps text nodes for <font> wrappers, which makes React's
 * later removeChild/insertBefore calls throw. Make those calls tolerant.
 */
let domPatched = false
function patchDomForReact() {
  if (domPatched || typeof Node === 'undefined') return
  domPatched = true
  const originalRemoveChild = Node.prototype.removeChild
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child
    return originalRemoveChild.call(this, child) as T
  }
  const originalInsertBefore = Node.prototype.insertBefore
  Node.prototype.insertBefore = function <T extends Node>(
    this: Node,
    newNode: T,
    refNode: Node | null,
  ): T {
    if (refNode && refNode.parentNode !== this) return newNode
    return originalInsertBefore.call(this, newNode, refNode) as T
  }
}

function ensureContainer() {
  if (!document.getElementById(CONTAINER_ID)) {
    const el = document.createElement('div')
    el.id = CONTAINER_ID
    el.style.display = 'none'
    document.body.appendChild(el)
  }
}

function loadScript() {
  if (document.getElementById(SCRIPT_ID)) return
  patchDomForReact()
  ensureContainer()
  window.googleTranslateElementInit = () => {
    new window.google.translate.TranslateElement(
      {
        pageLanguage: DEFAULT_LANG,
        includedLanguages: LANGUAGES.map((l) => l.code).join(','),
        autoDisplay: false,
      },
      CONTAINER_ID,
    )
  }
  const script = document.createElement('script')
  script.id = SCRIPT_ID
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
  script.async = true
  document.body.appendChild(script)
}

/** Drive the hidden widget's <select>; retries until the widget has rendered. */
function selectInWidget(code: string, attempts = 40) {
  const combo = document.querySelector<HTMLSelectElement>('select.goog-te-combo')
  if (combo && combo.options.length > 0) {
    combo.value = code
    combo.dispatchEvent(new Event('change'))
    return
  }
  if (attempts > 0) setTimeout(() => selectInWidget(code, attempts - 1), 250)
}

/** Call once on app start (client only) to restore the saved language. */
export function initTranslation() {
  const lang = getSavedLanguage()
  document.documentElement.lang = lang
  if (lang === DEFAULT_LANG) return
  setCookie(`/${DEFAULT_LANG}/${lang}`)
  loadScript()
}

/** Switch the site language and remember it. */
export function changeLanguage(code: string) {
  if (code === getSavedLanguage()) return
  saveLanguage(code)
  document.documentElement.lang = code

  if (code === DEFAULT_LANG) {
    // Restoring the original reliably requires a reload without the cookie.
    setCookie(null)
    window.location.reload()
    return
  }

  setCookie(`/${DEFAULT_LANG}/${code}`)
  if (document.getElementById(SCRIPT_ID)) {
    selectInWidget(code)
  } else {
    loadScript()
  }
}
