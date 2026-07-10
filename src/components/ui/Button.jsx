import * as React from "react"
import { cn } from "../../lib/utils"

const Button = React.forwardRef(({ className, variant = "default", size = "default", ...props }, ref) => {
  const baseStyles = "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sage focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-95 duration-100"
  
  const variants = {
    default: "bg-brand-forest text-brand-cream hover:bg-brand-emerald shadow-sm",
    secondary: "bg-brand-amber text-white hover:bg-amber-700 shadow-sm",
    outline: "border border-gray-200 bg-transparent text-brand-charcoal hover:bg-gray-50 hover:text-brand-charcoal",
    ghost: "bg-transparent text-brand-charcoal hover:bg-gray-100 hover:text-brand-charcoal",
    link: "text-brand-forest underline-offset-4 hover:underline",
  }

  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-md px-3 text-xs",
    lg: "h-11 rounded-lg px-8",
    icon: "h-10 w-10",
  }

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button }
