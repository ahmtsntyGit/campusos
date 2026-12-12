import { AnimatePresence, motion } from 'motion/react'
import { Info, Snowflake, Sun, Users } from 'lucide-react'
import { SCENARIOS, SCENARIO_KEYS } from '../data/scenarios'
import { SITE } from '../lib/simulation'
import { Reveal } from './ui'

const SEASON_OPTIONS = [
  { key: 'winter', label: 'Kış', icon: Snowflake },
  { key: 'summer', label: 'Yaz', icon: Sun },
]

export default function ScenarioPanel({ scenarioKey, season, sim, residents, customMode, onScenario, onSeason, onResidents }) {
  const scenario = SCENARIOS[scenarioKey]
  const badge = customMode ? `Özel Simülasyon • ${residents} Sakin` : scenario.badge

  return (
    <Reveal className="apple-card p-4 sm:p-6 mb-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-apple-subtext">
          Klimalı Sistemin Mantık Döngüsü (Senaryo Seçimi)
        </span>
        <motion.span
          key={badge}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-xs font-semibold text-apple-blue bg-blue-50 px-2.5 py-0.5 rounded-full"
        >
          {badge}
        </motion.span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2.5 bg-[#EFEFF4] p-1.5 rounded-2xl">
        {SCENARIO_KEYS.map((k) => {
          const s = SCENARIOS[k]
          const selected = k === scenarioKey && !customMode
          return (
            <button
              key={k}
              onClick={() => onScenario(k)}
              className="relative flex items-start sm:items-center justify-between gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-left transition-colors hover:bg-white/40"
            >
              {selected && (
                <motion.span
                  layoutId="scenario-pill"
                  className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-black/5"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <div className="relative">
                <div className="text-xs font-bold">{s.title}</div>
                <div className="text-[11px] text-apple-subtext">{s.subtitle}</div>
              </div>
              <span className={`relative w-2.5 h-2.5 rounded-full shrink-0 mt-1 sm:mt-0 ${s.dot}`} />
            </button>
          )
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 flex flex-col justify-center bg-black/[0.02] p-4 rounded-2xl border border-black/5">
          <span className="text-xs font-semibold mb-2">Mevsim</span>
          <div className="grid grid-cols-2 gap-1.5 bg-[#EFEFF4] p-1 rounded-xl">
            {SEASON_OPTIONS.map(({ key, label, icon: Icon }) => {
              const active = key === season
              return (
                <button
                  key={key}
                  onClick={() => onSeason(key)}
                  aria-pressed={active}
                  className={`relative py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    active ? 'text-apple-text' : 'text-apple-subtext hover:text-apple-text'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="season-pill"
                      className="absolute inset-0 rounded-lg bg-white shadow-sm"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Icon className={`relative w-3.5 h-3.5 ${key === 'summer' ? 'text-apple-orange' : 'text-apple-blue'}`} />
                  <span className="relative">{label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col justify-center bg-black/[0.02] p-4 rounded-2xl border border-black/5">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
            <label htmlFor="residentSlider" className="text-xs font-semibold flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-apple-blue" />
              Evde Bulunan Sakin Sayısı (N)
            </label>
            <span className="text-sm font-bold text-apple-blue tabular-nums">
              {residents} Sakin • {sim.occupiedFlats}/{SITE.flats} Daire Dolu
            </span>
          </div>
          <input
            id="residentSlider"
            type="range"
            min="0"
            max="200"
            value={residents}
            onChange={(e) => onResidents(parseInt(e.target.value, 10))}
          />
          <div className="flex justify-between text-[10px] text-apple-subtext mt-1">
            <span>Boş (0)</span>
            <span className="hidden sm:inline">Gündüz %25–30 (48–58)</span>
            <span>Akşam Tam Dolu (~192)</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={scenarioKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="text-xs sm:text-sm font-medium"
            >
              {scenario.narrative}
            </motion.p>
          </AnimatePresence>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 shrink-0 self-start sm:self-center tabular-nums">
          Dış Ortam: {sim.tOut.toFixed(1)}°C ({season === 'summer' ? 'Yaz' : 'Kış'})
        </span>
      </div>
    </Reveal>
  )
}
