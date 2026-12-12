import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Building2, CheckCircle2, Phone, XCircle } from 'lucide-react'
import { FLATS, SITE } from '../lib/simulation'
import { FLAT_BY_ID, PHONE_DIGITS, findFlatByPhone, flatLabel, formatPhone } from '../lib/parking'

// Peron rezervasyonu: 1) daire numarası  2) daireye kayıtlı telefon numarası (+90 sabit) ile doğrulama
// Her dairenin 1 rezervasyon hakkı vardır: reservedFlats = Map(daireId → rezerve ettiği peron)
export default function ReservationForm({ spotId, reservedFlats, onReserve, onClose }) {
  const [step, setStep] = useState('flat')
  const [flatId, setFlatId] = useState('')
  const [digits, setDigits] = useState('')

  const flat = flatId ? FLAT_BY_ID.get(flatId) : null
  const complete = digits.length === PHONE_DIGITS
  const owner = complete ? findFlatByPhone(digits) : null
  const matches = owner && owner.id === flatId
  const flatTaken = flat ? reservedFlats.get(flat.id) : null
  const freeFlatCount = FLATS.length - reservedFlats.size

  const submit = (e) => {
    e.preventDefault()
    if (step === 'flat' && flat && !flatTaken) setStep('phone')
    else if (step === 'phone' && matches && !flatTaken) onReserve(flatId)
  }

  return (
    <form onSubmit={submit} className="bg-apple-bg rounded-2xl p-4 text-xs space-y-3" aria-label={`${spotId} peronunu rezerve et`}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">{spotId} • Peron Rezervasyonu</span>
        <span className="text-[10px] text-apple-subtext tabular-nums">Adım {step === 'flat' ? 1 : 2}/2</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === 'flat' ? (
          <motion.div key="flat" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.15 }}>
            <label htmlFor="resFlat" className="flex items-center gap-1.5 font-medium mb-1.5">
              <Building2 className="w-3.5 h-3.5 text-apple-blue" /> Daire Numarası
            </label>
            <select
              id="resFlat"
              value={flatId}
              onChange={(e) => setFlatId(e.target.value)}
              className="w-full h-11 rounded-xl border border-black/10 bg-white px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-apple-blue/40"
              autoFocus
            >
              <option value="">Daire seçin…</option>
              {SITE.blocks.map((b) => (
                <optgroup key={b} label={`${b} Blok`}>
                  {FLATS.filter((f) => f.block === b).map((f) => {
                    const taken = reservedFlats.get(f.id)
                    return (
                      <option key={f.id} value={f.id} disabled={!!taken}>
                        {f.id} • {flatLabel(f).split(' • ')[1]}
                        {taken ? ` — hak kullanıldı (${taken})` : ''}
                      </option>
                    )
                  })}
                </optgroup>
              ))}
            </select>
            <p className="mt-1.5 text-[10px] text-apple-subtext">
              Her dairenin 1 rezervasyon hakkı vardır • Hakkı kalan daire: {freeFlatCount}/{FLATS.length}
            </p>
          </motion.div>
        ) : (
          <motion.div key="phone" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.15 }}>
            <div className="mb-2 text-apple-subtext">
              Daire: <span className="font-semibold text-apple-text">{flatLabel(flat)}</span>
            </div>
            <label htmlFor="resPhone" className="flex items-center gap-1.5 font-medium mb-1.5">
              <Phone className="w-3.5 h-3.5 text-apple-blue" /> Daireye Kayıtlı Telefon Numarası (Şifre)
            </label>
            <div className="flex h-11 rounded-xl border border-black/10 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-apple-blue/40">
              <span className="px-3 flex items-center bg-black/[0.04] border-r border-black/10 text-sm font-bold tabular-nums select-none">
                +90
              </span>
              <input
                id="resPhone"
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                placeholder="530 010 1010"
                value={formatPhone(digits)}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, '').slice(0, PHONE_DIGITS))}
                className="flex-1 min-w-0 px-3 text-sm font-semibold tabular-nums tracking-wide focus:outline-none"
                autoFocus
              />
            </div>

            {complete && (
              <div
                className={`mt-2 flex items-start gap-1.5 rounded-xl px-3 py-2 font-medium ${
                  matches ? 'bg-emerald-500/10 text-emerald-700' : 'bg-red-500/10 text-apple-red'
                }`}
                role="status"
              >
                {matches ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-px" /> : <XCircle className="w-3.5 h-3.5 shrink-0 mt-px" />}
                <span>
                  {owner ? `Bu numara ${flatLabel(owner)} dairesine kayıtlı.` : 'Bu numara hiçbir daireye kayıtlı değil.'}
                  {owner && !matches && ' Seçtiğiniz daire ile eşleşmiyor.'}
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => (step === 'phone' ? (setStep('flat'), setDigits('')) : onClose())}
          className="px-3.5 py-2.5 rounded-xl bg-white border border-black/10 font-semibold hover:bg-black/[0.03] transition-colors inline-flex items-center gap-1"
        >
          {step === 'phone' && <ArrowLeft className="w-3.5 h-3.5" />}
          {step === 'phone' ? 'Geri' : 'Vazgeç'}
        </button>
        <button
          type="submit"
          disabled={step === 'flat' ? !flat || !!flatTaken : !matches || !!flatTaken}
          className="flex-1 py-2.5 rounded-xl bg-apple-blue text-white font-semibold hover:bg-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {step === 'flat' ? 'Devam' : 'Rezerve Et'}
        </button>
      </div>
    </form>
  )
}
