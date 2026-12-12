import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BatteryCharging, CalendarClock, CircleParking, Navigation, Radio, RefreshCw, XCircle, Zap } from 'lucide-react'
import { FLAT_BY_ID, ZONES, flatLabel, phoneOfFlat } from '../lib/parking'
import { AnimatedNumber, Reveal } from './ui'
import ReservationForm from './ReservationForm'

const STATUS = {
  free: {
    tile: 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-900',
    dot: 'bg-apple-green',
    label: 'BOŞ',
    badge: 'bg-emerald-500/15 text-emerald-700',
    badgeText: 'BOŞ • MÜSAİT',
  },
  full: {
    tile: 'bg-red-500/10 hover:bg-red-500/15 border-red-500/25 text-red-900',
    dot: 'bg-apple-red',
    label: 'DOLU',
    badge: 'bg-red-500/15 text-red-600',
    badgeText: 'DOLU • PARK HALİNDE',
  },
  ev: {
    tile: 'bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/30 text-blue-900',
    dot: 'bg-apple-blue',
    label: 'ŞARJDA',
    badge: 'bg-blue-500/15 text-apple-blue',
    badgeText: 'ŞARJDA • EV İSTASYONU',
  },
  reserved: {
    tile: 'bg-violet-500/10 hover:bg-violet-500/20 border-violet-500/35 text-violet-900',
    dot: 'bg-violet-500',
    label: 'REZERVE',
    badge: 'bg-violet-500/15 text-violet-700',
    badgeText: 'REZERVE EDİLDİ',
  },
}

// Kayıtlı telefonun yalnızca son 2 hanesi gösterilir (doğrulama şifresi gizli kalsın)
const maskedPhone = (flat) => `+90 ${phoneOfFlat(flat).slice(0, 3)} *** **${phoneOfFlat(flat).slice(-2)}`

function Counter({ label, value, color }) {
  const c = {
    green: ['bg-emerald-500/10 border-emerald-500/20', 'bg-apple-green', 'text-emerald-800', 'text-emerald-700'],
    red: ['bg-red-500/10 border-red-500/20', 'bg-apple-red', 'text-red-800', 'text-red-600'],
    blue: ['bg-blue-500/10 border-blue-500/20', 'bg-apple-blue', 'text-blue-800', 'text-apple-blue'],
    violet: ['bg-violet-500/10 border-violet-500/20', 'bg-violet-500', 'text-violet-800', 'text-violet-700'],
  }[color]
  return (
    <div className={`border px-3 sm:px-4 py-2.5 rounded-2xl flex items-center gap-2.5 ${c[0]}`}>
      <span className={`w-3 h-3 rounded-full shrink-0 hidden sm:block ${c[1]}`} />
      <div className="min-w-0">
        <div className={`text-[9px] sm:text-[10px] font-semibold uppercase leading-tight ${c[2]}`}>{label}</div>
        <div className={`text-lg font-bold tabular-nums ${c[3]}`}>
          <AnimatedNumber value={value} />
        </div>
      </div>
    </div>
  )
}

function plateText(spot) {
  if (spot.status === 'free') return 'Araç Yok (Hemen Park Edilebilir)'
  if (spot.status === 'full') return `${spot.plate} (Sensör Doğruladı)`
  if (spot.status === 'reserved') return 'Rezerve (15 dk tutulur)'
  return `${spot.plate} (Şarj Oluyor)`
}

// Peron kutucuğunda 3. satır
function tileNote(spot) {
  if (spot.status === 'reserved') return `${spot.reservedBy} Dairesi`
  return spot.plate || 'Müsait'
}

export default function ParkingSection({
  spots,
  counts,
  selectedId,
  onSelect,
  zone,
  onZone,
  onlyFree,
  onOnlyFree,
  onToggle,
  onReserve,
  onFindNearest,
}) {
  const [reservingId, setReservingId] = useState(null) // rezervasyon formu açık olan peron
  const visible = spots.filter(
    (s) => (zone === 'ALL' || s.zone === zone) && (!onlyFree || s.status === 'free'),
  )
  const selected = spots.find((s) => s.id === selectedId) || spots[0]
  const st = STATUS[selected.status]
  const reserving = reservingId === selected.id && selected.status === 'free'
  const reservedFlat = selected.status === 'reserved' ? FLAT_BY_ID.get(selected.reservedBy) : null
  const isEv = selected.zone === 'EV'
  // Her daire 1 rezervasyon: daireId → rezerve ettiği peron
  const reservedFlats = new Map(spots.filter((s) => s.status === 'reserved').map((s) => [s.reservedBy, s.id]))

  return (
    <section id="otopark" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 scroll-mt-20">
      <Reveal className="apple-card p-5 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-black/5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue mb-1">
              <CircleParking className="w-4 h-4" />
              <span>Canlı IoT Sensör Ağı • Plaka Tanıma &amp; Doluluk Takibi</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Akıllı Site Otopark Yönetimi</h2>
            <p className="text-xs sm:text-sm text-apple-subtext mt-1">
              Boş park yeri ararken oluşan dur-kalk egzoz emisyonunu azaltmak için sürücüleri doğrudan boş
              peronlara yönlendirir. Park yerlerine tıklayarak durumu değiştirebilirsiniz.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3">
            <Counter label="Boş Peron" value={counts.free} color="green" />
            <Counter label="Dolu Peron" value={counts.full} color="red" />
            <Counter label="Rezerve" value={counts.reserved} color="violet" />
            <Counter label="EV Şarjda" value={counts.ev} color="blue" />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 my-6">
          <div className="flex items-center gap-1 sm:gap-2 bg-[#EFEFF4] p-1.5 rounded-2xl overflow-x-auto [scrollbar-width:none]">
            {ZONES.map((z) => (
              <button
                key={z.key}
                onClick={() => onZone(z.key)}
                className={`relative px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1 ${
                  zone === z.key ? 'text-apple-text' : 'text-apple-subtext hover:text-apple-text'
                }`}
              >
                {zone === z.key && (
                  <motion.span
                    layoutId="zone-pill"
                    className="absolute inset-0 rounded-xl bg-white shadow-sm"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                {z.icon && <Zap className="relative w-3.5 h-3.5 text-apple-blue" />}
                <span className="relative">{z.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none bg-black/[0.03] px-3.5 py-2 rounded-xl border border-black/5">
              <input
                type="checkbox"
                checked={onlyFree}
                onChange={(e) => onOnlyFree(e.target.checked)}
                className="rounded accent-apple-blue"
              />
              <span className="text-xs font-medium">Sadece Boş Olanları Göster</span>
            </label>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={onFindNearest}
              className="px-4 py-2 rounded-xl bg-apple-blue hover:bg-blue-600 text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>En Yakın Boş Yeri Bul</span>
            </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-apple-bg p-3 sm:p-6 rounded-3xl border border-black/5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <span className="text-xs font-semibold text-apple-subtext flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-apple-green" />
                Ultrasonik Zemin Sensörleri Aktif (Tıklayarak Seçin)
              </span>
              <span className="text-xs font-bold bg-white px-3 py-1 rounded-full shadow-sm shrink-0 tabular-nums">
                Doluluk: %{counts.occupancy}
              </span>
            </div>

            {/* layout: filtre değişince peronlar yerlerine kayarak geçer */}
            <motion.div layout className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-1.5 sm:gap-2 min-h-20">
              <AnimatePresence mode="popLayout">
                {visible.map((spot) => {
                  const s = STATUS[spot.status]
                  const isSel = spot.id === selectedId
                  return (
                    <motion.button
                      layout
                      key={spot.id}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: isSel ? 1.04 : 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      onClick={() => onSelect(spot.id)}
                      className={`p-1.5 sm:p-2 rounded-xl border transition-colors flex flex-col justify-between text-left h-14 sm:h-16 ${s.tile} ${
                        isSel ? 'ring-2 ring-apple-text shadow-md' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[11px] sm:text-xs font-extrabold tracking-tight whitespace-nowrap">{spot.id}</span>
                        <span className={`w-2 h-2 rounded-full shrink-0 ${s.dot}`} />
                      </div>
                      <div className="mt-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider opacity-85">{s.label}</div>
                        <div className="text-[9px] truncate opacity-70 hidden sm:block">{tileNote(spot)}</div>
                      </div>
                    </motion.button>
                  )
                })}
              </AnimatePresence>
            </motion.div>
            {visible.length === 0 && (
              <p className="text-xs text-apple-subtext text-center py-6">Bu filtreye uyan peron yok.</p>
            )}
          </div>

          {/* Seçili peron paneli */}
          <div className="lg:col-span-4 bg-white p-4 sm:p-6 rounded-3xl border border-black/5 shadow-apple flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id + selected.status}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-apple-subtext">
                    Seçili Peron Detayı
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${st.badge}`}>{st.badgeText}</span>
                </div>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-16 h-16 rounded-2xl bg-apple-bg flex items-center justify-center text-xl font-extrabold border border-black/5 shrink-0">
                    {selected.id}
                  </div>
                  <div>
                    <h4 className="text-base font-bold">{selected.zoneName}</h4>
                    <p className="text-xs text-apple-subtext">Blok Girişine Mesafe: {selected.distance} metre</p>
                    <p className="text-[11px] text-apple-subtext mt-0.5">
                      Sensör ID: #IOT-{selected.id.replace('-', '')} • 99.8% Sinyal
                    </p>
                  </div>
                </div>
                <div className="space-y-2.5 bg-apple-bg p-4 rounded-2xl text-xs mb-5">
                  <div className="flex justify-between gap-3">
                    <span className="text-apple-subtext">Durum / Plaka:</span>
                    <span className="font-semibold text-right">{plateText(selected)}</span>
                  </div>
                  {reservedFlat && (
                    <>
                      <div className="flex justify-between gap-3">
                        <span className="text-apple-subtext">Rezerve Eden:</span>
                        <span className="font-semibold text-right text-violet-700">{flatLabel(reservedFlat)}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-apple-subtext">Kayıtlı Telefon:</span>
                        <span className="font-semibold tabular-nums">{maskedPhone(reservedFlat)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between gap-3">
                    <span className="text-apple-subtext">Tahmini Emisyon Kazancı:</span>
                    <span className="font-semibold text-apple-green">-0.45 kg CO₂ / araç</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-apple-subtext">Peron Tipi:</span>
                    <span className="font-semibold">{selected.type}</span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="space-y-2.5">
              {reserving ? (
                <ReservationForm
                  key={selected.id}
                  spotId={selected.id}
                  reservedFlats={reservedFlats}
                  onReserve={(flatId) => {
                    setReservingId(null)
                    onReserve(flatId)
                  }}
                  onClose={() => setReservingId(null)}
                />
              ) : (
                <>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={onToggle}
                    className={`w-full py-3 rounded-2xl text-xs font-semibold transition-opacity flex items-center justify-center gap-2 hover:opacity-90 ${
                      reservedFlat ? 'bg-violet-600 text-white' : 'bg-apple-text text-white'
                    }`}
                  >
                    {reservedFlat ? <XCircle className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    <span>
                      {reservedFlat
                        ? 'Rezervasyonu İptal Et'
                        : isEv
                          ? 'Durumu Değiştir (Şarjda / Boş Simüle Et)'
                          : 'Durumu Değiştir (Dolu / Boş Simüle Et)'}
                    </span>
                  </motion.button>
                  {isEv ? (
                    <p className="flex items-start gap-1.5 text-[11px] text-apple-blue bg-blue-500/10 rounded-2xl px-3 py-2.5">
                      <BatteryCharging className="w-3.5 h-3.5 shrink-0 mt-px" />
                      Şarj istasyonu peronları rezerve edilemez; araç bağlandığında otomatik olarak "Şarjda" görünür.
                    </p>
                  ) : reservedFlat ? null : (
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setReservingId(selected.id)}
                      disabled={selected.status !== 'free'}
                      className="w-full py-2.5 rounded-2xl bg-violet-500/10 text-violet-700 text-xs font-semibold hover:bg-violet-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      15 Dakikalığına Rezerve Et
                    </motion.button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
