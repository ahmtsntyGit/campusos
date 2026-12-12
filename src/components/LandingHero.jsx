import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Flame, Moon, Sun, Wind, Car } from 'lucide-react'
import { SCENARIOS, SCENARIO_KEYS } from '../data/scenarios'
import { AnimatedNumber, EASE } from './ui'

const img = (name) => `${import.meta.env.BASE_URL}images/${name}`
const NIGHT = img('site-gece.jpg')
const AERIAL = img('site-kus-bakisi.jpg')
const COURTYARD = img('site-avlu.jpg')
const STREET = img('site-cadde.jpg')

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: EASE, delay },
})



/* ------------------------------------------------------------------ */
/* HERO — tam ekran gece render'ı, sol altta başlık                    */
/* ------------------------------------------------------------------ */
export default function LandingHero({ sim, scenarioKey, customMode, counts, onScenario }) {
  return (
    <>
      <section id="hero" className="relative w-full h-[100svh] min-h-[640px] max-h-[920px] overflow-hidden bg-black">
        {/* Arka plan */}
        <div className="absolute inset-0">
          <img
            src={NIGHT}
            alt="Akıllı konut sitesinin apartman bloklarının gece aydınlatmalı görünümü"
            className="ken-burns w-full h-full object-cover object-[50%_45%]"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/50" />
          <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-black/80 to-transparent" />
        </div>

        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 pb-10 lg:pb-12 flex flex-col justify-end">
          <div className="max-w-2xl">
            <motion.p
              {...fadeUp(0)}
              className="font-mono text-[11px] tracking-[0.18em] text-white/60 mb-5 flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-apple-green animate-pulse" />
              AKILLI KONUT SİTESİ DİJİTAL İKİZ PROJESİ
            </motion.p>

            <motion.h1
              {...fadeUp(0.08)}
              className="font-display text-white text-[40px] sm:text-5xl md:text-[58px] lg:text-[68px] font-normal leading-[1.04] tracking-[-0.03em] mb-6"
            >
              Klimalı konut sitesinin
              <br />
              <span className="text-white/55">dijital ikizi.</span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.16)}
              className="font-display text-white/75 text-[15px] sm:text-base leading-[1.65] font-light max-w-md mb-8"
            >
              3 blok · 5 kat · 60 daire. Sakin yoğunluğu, klima ve ısıtma yükü, nizamiye egzozu tek bir canlı modelde
              buluşuyor — klima mı, pencere mi kararı veriyle verilsin diye.
            </motion.p>

            <motion.div {...fadeUp(0.24)} className="flex items-center">
              <button
                onClick={() => scrollTo('dashboard')}
                className="inline-flex items-center gap-1.5 h-10 px-4 bg-white text-black font-mono text-[11px] font-semibold tracking-[0.1em] hover:bg-white/85 transition-colors rounded-l-sm border border-white"
              >
                SİMÜLASYONU BAŞLAT <ChevronRight className="w-3 h-3" strokeWidth={2.5} />
              </button>
              <button
                onClick={() => scrollTo('otopark')}
                className="inline-flex items-center gap-1.5 h-10 px-4 bg-white/15 backdrop-blur-sm text-white font-mono text-[11px] font-semibold tracking-[0.1em] hover:bg-white/25 transition-colors rounded-r-sm border border-white/30 border-l-0"
              >
                BOŞ PERON BUL <ChevronRight className="w-3 h-3" strokeWidth={2.5} />
              </button>
            </motion.div>
          </div>

          {/* Sağ alt: canlı veri + senaryo seçici */}
          <motion.div
            {...fadeUp(0.4)}
            className="w-full mt-10 lg:mt-0 lg:absolute lg:bottom-12 lg:right-10 lg:w-auto"
          >
            <div className="flex flex-col items-start lg:items-end gap-3">
              <div className="flex items-center gap-px rounded-sm overflow-hidden border border-white/20 bg-black/30 backdrop-blur-sm">
                {SCENARIO_KEYS.map((k) => {
                  const active = k === scenarioKey && !customMode
                  return (
                    <button
                      key={k}
                      onClick={() => onScenario(k)}
                      aria-pressed={active}
                      className={`relative h-8 px-3 font-mono text-[10.5px] tracking-[0.1em] transition-colors ${
                        active ? 'text-black' : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-scn"
                          className="absolute inset-0 bg-white"
                          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                        />
                      )}
                      <span className="relative">
                        {SCENARIOS[k].clock} {SCENARIOS[k].period}
                      </span>
                    </button>
                  )
                })}
              </div>

              <dl className="grid grid-cols-3 gap-6 lg:gap-8 font-mono text-white">
                <Readout label="İÇ ISI">
                  <AnimatedNumber value={sim.internalGainKw} decimals={1} />
                  <span className="text-white/50 text-xs ml-1">kW</span>
                </Readout>
                <Readout label="ELEKTRİK">
                  <AnimatedNumber value={sim.electricKw} decimals={1} /><span className="text-white/50 text-xs ml-1">kW</span>
                </Readout>
                <Readout label="BOŞ PERON">
                  <AnimatedNumber value={counts.free} />
                  <span className="text-white/50 text-xs">/{counts.total}</span>
                </Readout>
              </dl>
            </div>
          </motion.div>
        </div>
      </section>

      <Showcase sim={sim} />
    </>
  )
}

function Readout({ label, children }) {
  return (
    <div className="lg:text-right">
      <dt className="text-[10px] tracking-[0.14em] text-white/45">{label}</dt>
      <dd className="text-lg sm:text-xl font-medium tabular-nums mt-0.5">{children}</dd>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* VİTRİN — kuş bakışı / avlu / cadde / gece render geçişi + özellikler */
/* ------------------------------------------------------------------ */
const VIEWS = {
  aerial: {
    src: AERIAL,
    label: 'KUŞ BAKIŞI',
    icon: Sun,
    alt: 'A, B ve C bloklar, ortak avlu ve nizamiye kapısının kuş bakışı gündüz görünümü',
  },
  courtyard: {
    src: COURTYARD,
    label: 'AVLU',
    icon: Sun,
    alt: 'Bloklar arasındaki peyzajlı avlu ve site içi otopark yolunun gündüz görünümü',
  },
  street: {
    src: STREET,
    label: 'CADDE',
    icon: Sun,
    alt: 'Ana caddeden blok cephelerinin ve balkonların gündüz görünümü',
  },
  night: {
    src: NIGHT,
    label: 'GECE',
    icon: Moon,
    alt: 'Apartman bloklarının ve çevre duvarının gece aydınlatmalı görünümü',
  },
}

function Showcase({ sim }) {
  const [view, setView] = useState('aerial')
  const v = VIEWS[view]

  const features = [
    {
      icon: Flame,
      title: sim.isSummer ? 'Klima Soğutma Yükü' : 'Kış Isıtma Tasarrufu',
      value: sim.isSummer ? `${sim.acCoolingKw} kW` : `%${sim.heatingSavingPercent}`,
      body: 'Her sakin 100 W (70 duyulur + 30 gizli) ısı yayar: kışın kombi yükünü düşürür, yazın klima yükünü artırır (COP 3,2).',
    },
    {
      icon: Wind,
      title: 'Hibrit İklimlendirme',
      value: sim.windowPercent ? `Pencere %${sim.windowPercent}` : 'Pencere Kapalı',
      body: 'Dış hava 18–25°C ve egzoz düşükse pencere açılır; aksi halde klimalar 24°C Eko-Moda alınır.',
    },
    {
      icon: Car,
      title: 'Trafik & Emisyon',
      value: `${sim.exhaustGPerMin} g/dk`,
      body: 'Nizamiye kapısında rölantide bekleyen araç başına 38 g CO₂/dk ve akıllı otopark yönlendirmesi.',
    },
  ]

  return (
    <section className="relative w-full bg-black text-white py-20 sm:py-24 lg:py-28 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10 lg:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <p className="font-mono text-[11px] tracking-[0.18em] text-white/50 mb-4">DİJİTAL İKİZ</p>
            <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[46px] font-normal leading-[1.12] tracking-[-0.025em]">
              Sitenin her metrekaresi,
              <br />
              <span className="text-white/50">tek bir canlı modelde.</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-4 sm:flex items-center gap-px rounded-sm overflow-hidden border border-white/15 w-full sm:w-auto self-start lg:self-end">
            {Object.entries(VIEWS).map(([key, item]) => {
              const Icon = item.icon
              const active = key === view
              return (
                <button
                  key={key}
                  onClick={() => setView(key)}
                  aria-pressed={active}
                  className={`relative h-9 px-2 sm:px-3.5 inline-flex items-center justify-center gap-2 font-mono text-[10px] sm:text-[10.5px] tracking-[0.06em] sm:tracking-[0.1em] whitespace-nowrap transition-colors ${
                    active ? 'text-black' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="view-pill"
                      className="absolute inset-0 bg-white"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                  <Icon className="relative w-3.5 h-3.5 hidden sm:block" />
                  <span className="relative">{item.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1, ease: EASE }}
          className="group relative rounded-md overflow-hidden border border-white/10 bg-neutral-900 aspect-[4/3] sm:aspect-[16/9]"
        >
          <AnimatePresence mode="sync">
            <motion.img
              key={view}
              src={v.src}
              alt={v.alt}
              loading="lazy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.03]"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          <div className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 font-mono text-[10.5px] tracking-[0.14em] text-white/80 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-apple-green animate-pulse" />
            {v.label}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px mt-px bg-white/10 rounded-md overflow-hidden border border-white/10">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: EASE, delay: i * 0.08 }}
                className="bg-black p-6 sm:p-7 hover:bg-neutral-950 transition-colors"
              >
                <div className="flex items-center justify-between mb-8">
                  <Icon className="w-4 h-4 text-white/60" />
                  <span className="font-mono text-sm text-white tabular-nums">{f.value}</span>
                </div>
                <h3 className="font-mono text-[15px] font-medium tracking-[0.01em] mb-2">{f.title}</h3>
                <p className="font-display text-sm text-white/55 leading-relaxed font-light">{f.body}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
