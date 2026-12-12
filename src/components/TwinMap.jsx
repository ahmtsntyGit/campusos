import { useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { SITE, trafficLevel } from '../lib/simulation'
import { Reveal } from './ui'

const Legend = ({ color, label }) => (
  <span className="flex items-center gap-1.5">
    <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} /> {label}
  </span>
)

// SVG yol rengi trafik seviyesine göre yumuşak geçişle değişir
function Road({ d, color, width }) {
  return (
    <motion.path
      d={d}
      strokeWidth={width}
      strokeLinecap="round"
      fill="none"
      className="traffic-flow-anim"
      initial={false}
      animate={{ stroke: color }}
      transition={{ duration: 0.8 }}
    />
  )
}

const MODE_FILL = {
  standby: '#E5E5EA',
  heating: '#FFB15C',
  'ac-eco': '#6AA8F0',
  natural: '#6FD98C',
  free: '#5CCFC4',
  recirc: '#FF6B61',
}

export default function TwinMap({ sim, counts, onParkingClick }) {
  const gate = trafficLevel(sim.queueCars)
  const link = trafficLevel(sim.queueCars * 0.8)
  const ramp = trafficLevel(sim.queueCars * 0.6)
  // Harita ekranda değilken nabız animasyonu durur (kaydırma performansı)
  const mapRef = useRef(null)
  const inView = useInView(mapRef)

  return (
    <Reveal className="lg:col-span-7 apple-card p-5 sm:p-8 flex flex-col justify-between">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-semibold text-apple-blue uppercase tracking-wider">
              Şehir ve Bölge Planlama (ŞBP)
            </span>
            <h3 className="text-xl font-bold">Site İçi Ulaşım, Nizamiye Darboğazı ve Emisyon</h3>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Legend color="#34C759" label="Yeşil" />
            <Legend color="#FFCC00" label="Sarı" />
            <Legend color="#FF3B30" label="Kırmızı" />
          </div>
        </div>

        <div
          ref={mapRef}
          className="relative bg-[#F2F2F7] rounded-3xl p-2 sm:p-4 border border-black/5 overflow-x-auto sm:overflow-hidden"
        >
          <svg viewBox="0 0 700 380" className="w-full min-w-[620px] sm:min-w-0 h-auto select-none" role="img" aria-label="Site ulaşım ve nizamiye darboğaz haritası">
            <defs>
              <pattern id="twinGrid" width="35" height="35" patternUnits="userSpaceOnUse">
                <path d="M 35 0 L 0 0 0 35" fill="none" stroke="rgba(0,0,0,0.04)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="700" height="380" fill="url(#twinGrid)" />

            {/* Site parseli */}
            <rect x="200" y="20" width="480" height="340" rx="26" fill="#FFFFFF" fillOpacity="0.55" stroke="rgba(0,0,0,0.08)" strokeDasharray="6 5" />
            <rect x="30" y="30" width="140" height="110" rx="22" fill="#E3F5E8" />
            <rect x="40" y="240" width="130" height="110" rx="22" fill="#E3F5E8" />
            <rect x="560" y="40" width="105" height="100" rx="20" fill="#E3F5E8" />

            {/* Ana cadde → Nizamiye (Darboğaz) */}
            <path d="M 0 200 L 250 200" stroke="#D1D1D6" strokeWidth="34" strokeLinecap="round" />
            <Road d="M 10 200 L 245 200" color={gate.color} width={14} />

            {/* Site içi bağlantı yolu */}
            <path d="M 250 200 L 520 200" stroke="#D1D1D6" strokeWidth="24" strokeLinecap="round" />
            <Road d="M 255 200 L 515 200" color={link.color} width={9} />

            {/* Kapalı otopark rampası */}
            <path d="M 520 200 L 520 300" stroke="#D1D1D6" strokeWidth="24" strokeLinecap="round" />
            <Road d="M 520 205 L 520 295" color={ramp.color} width={9} />

            {/* Nizamiye kapısı */}
            <g transform="translate(212, 168)">
              <rect width="36" height="64" rx="8" fill="#1D1D1F" />
              <text x="18" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">
                KAPI
              </text>
            </g>
            <motion.circle
              cx="190"
              cy="200"
              r="24"
              initial={false}
              animate={
                inView
                  ? { fill: gate.color, scale: [1, 1.18, 1], opacity: [0.22, 0.12, 0.22] }
                  : { fill: gate.color, scale: 1, opacity: 0.22 }
              }
              transition={
                inView
                  ? { scale: { duration: 2.5, repeat: Infinity }, opacity: { duration: 2.5, repeat: Infinity } }
                  : { duration: 0.3 }
              }
              style={{ transformOrigin: '190px 200px' }}
            />
            <motion.circle cx="190" cy="200" r="9" initial={false} animate={{ fill: gate.color }} />

            {/* 3 blok (A blok giriş yoluna en yakın) — kat kat daire durumu */}
            {SITE.blocks.map((b, bi) => {
              const x = 268 + bi * 92
              const flats = sim.flats.filter((f) => f.block === b)
              return (
                <g key={b} transform={`translate(${x}, 42)`}>
                  <rect width="80" height="132" rx="12" fill="#FFFFFF" stroke="#0071E3" strokeWidth="2.5" />
                  <text x="40" y="18" textAnchor="middle" fill="#1D1D1F" fontSize="11" fontWeight="800">
                    {b} BLOK
                  </text>
                  {[5, 4, 3, 2, 1].map((floor, fi) =>
                    flats
                      .filter((f) => f.floor === floor)
                      .map((f, k) => (
                        <motion.rect
                          key={f.id}
                          x={8 + k * 16.5}
                          y={26 + fi * 20}
                          width="14"
                          height="15"
                          rx="3"
                          initial={false}
                          animate={{ fill: MODE_FILL[f.mode] }}
                          transition={{ duration: 0.5 }}
                        />
                      )),
                  )}
                </g>
              )
            })}

            {sim.recircFlats > 0 && (
              <g transform="translate(160, 136)">
                <rect width="100" height="22" rx="11" fill="#FF3B30" />
                <text x="50" y="15" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
                  Pencere Açmayın!
                </text>
              </g>
            )}

            <g transform="translate(268, 222)">
              <rect width="252" height="24" rx="12" fill="#FFF3E0" />
              <text x="126" y="16" textAnchor="middle" fill="#E65100" fontSize="11" fontWeight="700">
                Egzoz: {sim.exhaustGPerMin} g CO₂/dk • İç Isı: {sim.internalGainKw.toFixed(1)} kW
              </text>
            </g>

            {/* Akıllı otopark kutusu */}
            <g
              transform="translate(548, 240)"
              className="cursor-pointer"
              onClick={onParkingClick}
              role="button"
              aria-label="Otopark bölümüne git"
            >
              <rect width="125" height="100" rx="18" fill="#FFFFFF" stroke="rgba(0,0,0,0.1)" strokeWidth="2" />
              <text x="62" y="28" textAnchor="middle" fill="#0071E3" fontSize="10.5" fontWeight="700">
                SİTE OTOPARKI
              </text>
              <text x="62" y="54" textAnchor="middle" fill="#1D1D1F" fontSize="15" fontWeight="800">
                {counts.free} Boş / {counts.total}
              </text>
              <text x="62" y="76" textAnchor="middle" fill="#34C759" fontSize="9.5" fontWeight="600">
                Sensör Yönlendirmesi
              </text>
            </g>

            <text x="20" y="172" fill="#1D1D1F" fontSize="11" fontWeight="700">
              Ana Cadde → Nizamiye
            </text>
            <text x="300" y="275" fill="#1D1D1F" fontSize="11" fontWeight="700">
              Bağlantı Yolu → Otopark Rampası
            </text>
          </svg>
        </div>
        <p className="sm:hidden mt-2 text-[11px] text-apple-subtext text-center">← Haritayı yana kaydırın →</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-black/5 text-xs">
        <div>
          <span className="text-apple-subtext block">Nizamiye Kuyruğu</span>
          <span className="font-bold">
            {sim.queueCars} araç • {sim.queueMeters} m
          </span>
        </div>
        <div>
          <span className="text-apple-subtext block">Ortalama Bekleme</span>
          <span className="font-bold">{sim.waitMinutes.toLocaleString('tr-TR')} dk / araç</span>
        </div>
        <div>
          <span className="text-apple-subtext block">Rölanti Yakıt Kaybı</span>
          <span className="font-bold text-apple-red">{sim.idleFuelL.toLocaleString('tr-TR')} L / saat</span>
        </div>
      </div>
    </Reveal>
  )
}
