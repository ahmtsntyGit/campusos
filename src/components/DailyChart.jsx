import { useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { Reveal } from './ui'

// Kategorik sıra sabit: 1 Klima, 2 Aydınlatma, 3 Cihaz (doğrulanmış palet)
const SERIES = [
  { key: 'acElectricKw', label: 'Klima', color: '#2a78d6' },
  { key: 'lightingKw', label: 'Aydınlatma', color: '#eb6834' },
  { key: 'deviceKw', label: 'Ev Cihazları', color: '#1baf7a' },
]

const W = 720
const H = 260
const M = { top: 12, right: 8, bottom: 26, left: 34 }
const PW = W - M.left - M.right
const PH = H - M.top - M.bottom
const GAP = 2

// Üst köşeleri yuvarlatılmış, tabana oturan segment
function topRoundedRect(x, y, w, h, r) {
  const rr = Math.min(r, h, w / 2)
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`
}

export default function DailyChart({ profile, season, currentHour }) {
  const [hover, setHover] = useState(null)
  const max = Math.max(...profile.map((p) => p.electricKw))
  const yMax = Math.ceil(max / 10) * 10
  const ticks = Array.from({ length: yMax / 10 + 1 }, (_, i) => i * 10)
  const band = PW / 24
  const barW = band * 0.62
  const y = (v) => M.top + PH - (v / yMax) * PH
  const peak = profile.reduce((a, b) => (b.electricKw > a.electricKw ? b : a))
  const hp = hover != null ? profile[hover] : null

  return (
    <section id="grafik" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 scroll-mt-20">
      <Reveal className="apple-card p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue mb-1">
              <BarChart3 className="w-4 h-4" />
              <span>ŞBP Saatlik Doluluk Veri Seti → Makine Müh. Formülleri</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              24 Saatlik Toplam Elektrik Yükü ({season === 'summer' ? 'Yaz' : 'Kış'})
            </h2>
            <p className="text-xs text-apple-subtext mt-1">
              60 daire, kW. Pik: {String(peak.hour).padStart(2, '0')}:00 → {peak.electricKw.toLocaleString('tr-TR')} kW.
              {season === 'winter' && ' Kışın ısıtma kombi/doğalgaz ile yapıldığı için klima elektriği 0.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-apple-text">
            {SERIES.map((s) => (
              <span key={s.key} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>
        </div>

        <div className="-mx-1 px-1 overflow-x-auto sm:overflow-visible">
        <div className="relative min-w-[600px] sm:min-w-0">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" role="img" aria-label="Saatlik toplam elektrik yükü grafiği">
            {ticks.map((t) => (
              <g key={t}>
                <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke="rgba(0,0,0,0.06)" />
                <text x={M.left - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#86868B">
                  {t}
                </text>
              </g>
            ))}

            {/* Seçili senaryo saati */}
            <line
              x1={M.left + currentHour * band + band / 2}
              x2={M.left + currentHour * band + band / 2}
              y1={M.top}
              y2={M.top + PH}
              stroke="#1D1D1F"
              strokeDasharray="3 3"
              strokeWidth="1"
            />

            {profile.map((p, i) => {
              const x = M.left + i * band + (band - barW) / 2
              let base = y(0)
              const segs = SERIES.map((s) => ({ ...s, v: p[s.key] })).filter((s) => s.v > 0)
              return (
                <g key={p.hour} opacity={hover == null || hover === i ? 1 : 0.45}>
                  {segs.map((s, j) => {
                    const h = (s.v / yMax) * PH
                    const top = base - h
                    const isTop = j === segs.length - 1
                    const drawH = Math.max(0, h - (j > 0 ? GAP : 0))
                    const el = isTop ? (
                      <path key={s.key} d={topRoundedRect(x, top, barW, drawH, 4)} fill={s.color} />
                    ) : (
                      <rect key={s.key} x={x} y={top} width={barW} height={drawH} fill={s.color} />
                    )
                    base = top
                    return el
                  })}
                  {i % 3 === 0 && (
                    <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#86868B">
                      {String(p.hour).padStart(2, '0')}
                    </text>
                  )}
                  <rect
                    x={M.left + i * band}
                    y={M.top}
                    width={band}
                    height={PH}
                    fill="transparent"
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => setHover(i)}
                  />
                </g>
              )
            })}
          </svg>

          {hp && (
            <div
              className="pointer-events-none absolute top-2 z-10 bg-white/95 backdrop-blur rounded-xl shadow-lg border border-black/5 p-3 text-xs w-48"
              style={{
                left: `${((M.left + hover * band + band / 2) / W) * 100}%`,
                transform: hover > 16 ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)',
              }}
            >
              <div className="font-bold mb-1">
                {String(hp.hour).padStart(2, '0')}:00 • {hp.residents} sakin • {hp.tOut}°C
              </div>
              {SERIES.map((s) => (
                <div key={s.key} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-apple-subtext">
                    <span className="w-2 h-2 rounded-sm" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <span className="tabular-nums font-semibold">{hp[s.key].toFixed(1)} kW</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-black/5 mt-1 pt-1 font-bold">
                <span>Toplam</span>
                <span className="tabular-nums">{hp.electricKw.toFixed(1)} kW</span>
              </div>
            </div>
          )}
        </div>
        </div>
        <p className="sm:hidden mt-2 text-[11px] text-apple-subtext text-center">← Grafiği yana kaydırın →</p>

        <details className="mt-3 text-xs">
          <summary className="cursor-pointer text-apple-blue font-semibold">Tablo olarak göster</summary>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left tabular-nums">
              <thead className="text-apple-subtext">
                <tr>
                  <th className="py-1 pr-3">Saat</th>
                  <th className="py-1 pr-3">Sakin</th>
                  <th className="py-1 pr-3">Dış °C</th>
                  {SERIES.map((s) => (
                    <th key={s.key} className="py-1 pr-3">{s.label} kW</th>
                  ))}
                  <th className="py-1 pr-3">Toplam kW</th>
                  <th className="py-1">Isıtma kW</th>
                </tr>
              </thead>
              <tbody>
                {profile.map((p) => (
                  <tr key={p.hour} className="border-t border-black/5">
                    <td className="py-1 pr-3">{String(p.hour).padStart(2, '0')}:00</td>
                    <td className="py-1 pr-3">{p.residents}</td>
                    <td className="py-1 pr-3">{p.tOut}</td>
                    {SERIES.map((s) => (
                      <td key={s.key} className="py-1 pr-3">{p[s.key].toFixed(1)}</td>
                    ))}
                    <td className="py-1 pr-3 font-semibold">{p.electricKw.toFixed(1)}</td>
                    <td className="py-1">{p.heatingNetKw.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Reveal>
    </section>
  )
}
