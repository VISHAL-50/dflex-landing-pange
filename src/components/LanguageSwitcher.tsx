import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { DEFAULT_LANG, LANGUAGES, changeLanguage, getSavedLanguage } from '../lib/translate'

export default function LanguageSwitcher() {
  // Start with the default so server and client markup match; sync after mount.
  const [current, setCurrent] = useState(DEFAULT_LANG)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setCurrent(getSavedLanguage())
  }, [])

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const select = (code: string) => {
    setOpen(false)
    setCurrent(code)
    changeLanguage(code)
  }

  const active = LANGUAGES.find((l) => l.code === current) ?? LANGUAGES[0]

  return (
    <div ref={ref} className="notranslate relative" translate="no">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${active.label}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs font-bold uppercase text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        <Globe size={15} />
        <span>{active.code.split('-')[0]}</span>
        <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 max-h-80 w-56 overflow-y-auto rounded-2xl border border-white/15 bg-ink/95 p-1.5 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          >
            {LANGUAGES.map((lang) => {
              const selected = lang.code === current
              return (
                <li key={lang.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => select(lang.code)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      selected ? 'bg-pop/10 text-pop' : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>
                      <span className="font-semibold">{lang.native}</span>
                      {lang.native !== lang.label && (
                        <span className="ml-2 text-xs text-white/40">{lang.label}</span>
                      )}
                    </span>
                    {selected && <Check size={14} />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
