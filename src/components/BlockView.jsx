import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Building2, Flame, Moon, ShieldAlert, Snowflake, Wind } from 'lucide-react'
import { SITE, floorLabel } from '../lib/simulation'
import { Reveal } from './ui'

// Daire bazlı hibrit iklimlendirme durumları
export const FLAT_MODES = {
  standby: {
    label: 'Eco-Standby',
    icon: Moon,
    cell: 'bg-slate-100 border-slate-200 text-slate-400',
    badge: 'bg-slate-100 text-slate-600',
    message: 'Daire boş. Klima/ısıtıcı otomatik olarak Ekonomi / Bekleme (Eco-Standby) modunda.',
  },
  heating: {
    label: 'Isıtma 21°C',
    icon: Flame,
    cell: 'bg-orange-500/15 border-orange-500/30 text-orange-700',
    badge: 'bg-orange-500/15 text-orange-700',
    message: 'Pencereleri Kapalı Tutun – Kombi/kalorifer 21°C hedefinde, insan ısısı yükü azaltıyor.',
  },
  'ac-eco': {
    label: 'Klima Eko 24°C',
    icon: Snowflake,
    cell: 'bg-blue-500/15 border-blue-500/30 text-blue-700',
    badge: 'bg-blue-500/15 text-apple-blue',
    message: 'Pencereleri Kapalı Tutun – Klimalar Aktif (24°C Eko-Mod).',
  },
  natural: {
    label: 'Pencere Aç %30',
    icon: Wind,
    cell: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700',
    badge: 'bg-emerald-500/15 text-emerald-700',
    message: 'Dış hava 18–25°C ve egzoz düşük: Doğal Havalandırma (Pencere Aç), klima kapalı.',
  },
  free: {
    label: 'Gece Serinletme %50',
    icon: Wind,
    cell: 'bg-teal-500/15 border-teal-500/30 text-teal-700',
    badge: 'bg-teal-500/15 text-teal-700',
    message: 'Klima Kompresörlerini Durdurun – Doğal Gece Havalandırması İçin Pencereleri %50 Açın.',
  },
  recirc: {
    label: 'İç Sirkülasyon',
    icon: ShieldAlert,
    cell: 'bg-red-500/15 border-red-500/35 text-red-700',
    badge: 'bg-red-500/15 text-apple-red',
    message: 'Giriş yolunda yoğun egzoz: Pencereleri Açmayın – Klima İç Sirkülasyon Modu Aktif.',
  },
}

const FLOORS_TOP_DOWN = Array.from({ length: SITE.floors }, (_, i) => SITE.floors - i)

export default function BlockView({ sim }) {
  const [selectedId, setSelectedId] = useState('A-01')
  const [mobileBlock, setMobileBlock] = useState('A') // telefonda tek blok gösterilir
  const selected = sim.flats.find((f) => f.id === selectedId) ?? sim.flats[0]
  const sm = FLAT_MODES[selected.mode]
  const SelIcon = sm.icon
  const usedModes = [...new Set(sim.flats.map((f) => f.mode))]

  return (
    <section id="bloklar" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 scroll-mt-20">
      <Reveal className="apple-card p-5 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue mb-1">
              <Building2 className="w-4 h-4" />
              <span>3 Blok • 5 Kat • 60 Daire</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Daire Bazlı Hibrit İklimlendirme</h2>
            <p className="text-xs sm:text-sm text-apple-subtext mt-1 max-w-2xl">
              Her dairede split/inverter klima bulunur. Sistem dış sıcaklık, iç CO₂ ve nizamiye egzozuna göre her
              daire için "Klimayı Eko-Modda Çalıştır" ya da "Pencereleri Aç" kararını verir. Daireye tıklayın.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {usedModes.map((m) => {
              const Icon = FLAT_MODES[m].icon
              return (
                <span key={m} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-semibold ${FLAT_MODES[m].badge}`}>
                  <Icon className="w-3 h-3" />
                  {FLAT_MODES[m].label} ({sim.flats.filter((f) => f.mode === m).length})
                </span>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Telefon: blok seçici */}
            <div className="sm:hidden grid grid-cols-3 gap-1.5 bg-[#EFEFF4] p-1 rounded-xl" role="tablist" aria-label="Blok seçimi">
              {SITE.blocks.map((b) => (
                <button
                  key={b}
                  role="tab"
                  aria-selected={mobileBlock === b}
                  onClick={() => setMobileBlock(b)}
                  className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                    mobileBlock === b ? 'bg-white shadow-sm text-apple-text' : 'text-apple-subtext'
                  }`}
                >
                  {b} Blok
                </button>
              ))}
            </div>
            {SITE.blocks.map((b) => {
              const flats = sim.flats.filter((f) => f.block === b)
              const res = flats.reduce((s, f) => s + f.occupants, 0)
              return (
                <div key={b} className={`bg-apple-bg rounded-3xl border border-black/5 p-3 ${b === mobileBlock ? '' : 'hidden sm:block'}`}>
                  <div className="flex items-center justify-between px-1 mb-2">
                    <span className="text-sm font-extrabold">{b} BLOK</span>
                    <span className="text-[11px] text-apple-subtext tabular-nums">
                      {flats.filter((f) => f.occupied).length}/20 dolu • {res} kişi
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {FLOORS_TOP_DOWN.map((floor) => (
                      <div key={floor} className="flex items-center gap-1.5">
                        <span className="w-5 text-[10px] font-semibold text-apple-subtext text-right" title={floorLabel(floor)}>
                          {floor === 1 ? 'Z' : `${floor - 1}.`}
                        </span>
                        <div className="grid grid-cols-4 gap-1.5 flex-1">
                          {flats
                            .filter((f) => f.floor === floor)
                            .map((f) => {
                              const m = FLAT_MODES[f.mode]
                              const Icon = m.icon
                              const isSel = f.id === selectedId
                              return (
                                <motion.button
                                  key={f.id}
                                  onClick={() => setSelectedId(f.id)}
                                  whileHover={{ y: -2 }}
                                  whileTap={{ scale: 0.94 }}
                                  aria-label={`${f.id} ${m.label}`}
                                  className={`h-10 rounded-lg border flex flex-col items-center justify-center transition-colors ${m.cell} ${
                                    isSel ? 'ring-2 ring-apple-text' : ''
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                  <span className="text-[9px] font-bold leading-none mt-0.5">{String(f.no).padStart(2, '0')}</span>
                                </motion.button>
                              )
                            })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[9px] text-apple-subtext mt-2 px-1 pl-7">
                    <span>← Kuzey cephe</span>
                    <span>Güney cephe →</span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="lg:col-span-4 bg-white p-4 sm:p-6 rounded-3xl border border-black/5 shadow-apple">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id + selected.mode}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-apple-subtext">Seçili Daire</span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${sm.badge}`}>
                    <SelIcon className="w-3 h-3" /> {sm.label}
                  </span>
                </div>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-16 h-16 rounded-2xl bg-apple-bg flex items-center justify-center text-lg font-extrabold border border-black/5 shrink-0">
                    {selected.id}
                  </div>
                  <div>
                    <h4 className="text-base font-bold">
                      {selected.block} Blok • {floorLabel(selected.floor)} • D{selected.pos}
                    </h4>
                    <p className="text-xs text-apple-subtext">
                      {selected.facade} cephe • {SITE.flatAreaM2} m²
                      {selected.roadSide ? ' • Giriş yoluna bakıyor' : ''}
                    </p>
                  </div>
                </div>
                <div className="space-y-2.5 bg-apple-bg p-4 rounded-2xl text-xs mb-4">
                  <Row label="Evdeki Sakin">{selected.occupants ? `${selected.occupants} kişi` : 'Boş'}</Row>
                  <Row label="İç Sıcaklık">{selected.temp.toFixed(1)}°C</Row>
                  <Row label="Dış Sıcaklık">{sim.tOut.toFixed(1)}°C</Row>
                  <Row label="İnsan Isısı">{((selected.occupants * 100) / 1000).toFixed(1)} kW</Row>
                  <Row label="Pencere / Güneş Kats.">
                    {selected.windowM2.toLocaleString('tr-TR')} m² • f={selected.fSolar.toLocaleString('tr-TR')}
                  </Row>
                  <Row label="Yol/Egzoz Skoru">{selected.exhaustScore}/5</Row>
                </div>
                <div className={`p-3 rounded-2xl text-[11px] font-medium leading-snug ${sm.badge}`}>{sm.message}</div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-apple-subtext">{label}:</span>
      <span className="font-semibold text-right tabular-nums">{children}</span>
    </div>
  )
}
