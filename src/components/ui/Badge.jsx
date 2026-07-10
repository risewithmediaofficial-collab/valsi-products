import * as React from "react"
import { cn } from "../../lib/utils"

function Badge({ className, variant = "default", ...props }) {
  const baseStyles = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
  
  const variants = {
    default: "border-transparent bg-brand-forest text-brand-cream hover:bg-brand-emerald/90",
    secondary: "border-transparent bg-brand-amber text-white hover:bg-brand-amber/90",
    success: "border-transparent bg-brand-mint text-brand-forest hover:bg-brand-mint/90",
    outline: "border-gray-200 text-brand-charcoal hover:bg-gray-50",
  }

  return (
    <div className={cn(baseStyles, variants[variant], className)} {...props} />
  )
}

export { Badge }
