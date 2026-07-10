import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { cn } from "../../lib/utils"

export function Sheet({ isOpen, onClose, children }) {
  // Prevent body scroll when drawer is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isOpen])

  // Close on Escape key press
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm cursor-pointer"
          />

          {/* Drawer content */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            className="relative z-50 w-full max-w-2xl h-full bg-brand-cream border-l border-gray-200/80 shadow-2xl flex flex-col focus:outline-none"
          >
            {/* Close button inside the header area */}
            <div className="absolute right-6 top-6 z-10">
              <button
                onClick={onClose}
                className="p-2 rounded-full text-gray-400 hover:text-brand-charcoal hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-sage focus:ring-offset-2 active:scale-95 duration-100"
                aria-label="Close details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Scrollable contents */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 select-text">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
