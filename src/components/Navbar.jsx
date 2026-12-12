import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Cpu, Menu, X } from 'lucide-react'

const LINKS = [
  { id: 'dashboard', label: 'Dijital İkiz' },
  { id: 'bloklar', label: '60 Daire' },
  { id: 'harita', label: 'Trafik & Klima' },
  { id: 'otopark', label: 'Akıllı Otopark' },
]

// Görünür bölüme göre aktif sekmeyi bulur
function useActiveSection() {
  const [active, setActive] = useState(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ;['hero', ...LINKS.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])
  return active
}

function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}

export default function Navbar({ clock }) {
  const active = useActiveSection()
  const scrolled = useScrolled()
  const [open, setOpen] = useState(false)

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || open ? 'bg-black/75 backdrop-blur-xl border-b border-white/10' : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        <a href="#hero" className="flex items-center gap-2.5 text-white shrink-0">
          <span className="w-8 h-8 rounded-sm bg-white text-black flex items-center justify-center">
            <Cpu className="w-4 h-4" />
          </span>
          <span className="font-mono text-[13px] font-semibold tracking-[0.12em] whitespace-nowrap">DİJİTAL İKİZ</span>
        </a>

        <nav className="hidden lg:flex items-center gap-1">
          {LINKS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className={`relative px-3 py-2 whitespace-nowrap font-mono text-[11px] tracking-[0.08em] uppercase transition-colors ${
                active === id ? 'text-white' : 'text-white/55 hover:text-white'
              }`}
            >
              {label}
              {active === id && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute left-3 right-3 -bottom-px h-px bg-white"
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                />
              )}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 h-[34px] px-3 rounded-sm border border-white/15 bg-black/40 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-apple-green animate-pulse" />
            <motion.span
              key={clock}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-[11px] font-medium tracking-[0.08em] text-white tabular-nums"
            >
              {clock}
            </motion.span>
          </div>
          <a
            href="#dashboard"
            className="hidden sm:inline-flex items-center whitespace-nowrap gap-1 h-[34px] px-3.5 rounded-sm bg-white text-black font-mono text-[11px] font-semibold tracking-[0.08em] hover:bg-white/85 transition-colors"
          >
            PANELİ AÇ <ChevronRight className="w-3 h-3" strokeWidth={2.5} />
          </a>
          <button
            onClick={() => setOpen((o) => !o)}
            className="lg:hidden w-[34px] h-[34px] rounded-sm border border-white/15 bg-black/40 text-white flex items-center justify-center"
            aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={open}
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-white/10"
          >
            <div className="px-5 py-3 flex flex-col">
              {LINKS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className="py-3 font-mono text-xs tracking-[0.1em] uppercase text-white/75 hover:text-white border-b border-white/5 last:border-0"
                >
                  {label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
