"use client"

import type React from "react"

import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface FloatingActionButtonProps {
  onClick: () => void
  icon?: React.ReactNode
  label?: string
  extended?: boolean
  className?: string
}

export function FloatingActionButton({
  onClick,
  icon = <Plus size={24} />,
  label,
  extended = false,
  className,
}: FloatingActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "fixed z-50 flex items-center justify-center",
        "bg-primary text-primary-foreground shadow-lg shadow-primary/25",
        "rounded-2xl transition-all duration-200",
        "active:scale-95 hover:shadow-xl hover:shadow-primary/30",
        "touch-manipulation",
        extended ? "px-6 h-14 gap-2" : "h-14 w-14",
        "bottom-20 right-4",
        className,
      )}
    >
      {icon}
      {extended && label && <span className="font-semibold text-sm">{label}</span>}
    </button>
  )
}
