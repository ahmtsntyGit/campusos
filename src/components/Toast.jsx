import { AnimatePresence, motion } from 'motion/react'
import { Bell } from 'lucide-react'

export default function Toast({ toast }) {
  return (
    <div className="fixed bottom-6 right-6 left-6 sm:left-auto z-50 pointer-events-none" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="apple-glass px-5 py-3.5 rounded-2xl shadow-apple-hover border border-black/10 flex items-center gap-3"
          >
            <div className="w-7 h-7 rounded-full bg-apple-blue text-white flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold">{toast.title}</p>
              <p className="text-[11px] text-apple-subtext">{toast.msg}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
