"use client"

import { cn } from "@/lib/utils"
import type { Card, CardProbability } from "@/lib/types"
import { SUIT_CONFIG, VALUE_NAMES, PROBABILITY_CONFIG } from "@/lib/types"

interface PlayingCardProps {
  card: Card
  probability?: CardProbability
  isSelected?: boolean
  onPress?: (card: Card) => void
  showProbability?: boolean
  size?: "small" | "medium" | "large"
  disabled?: boolean
}

const sizeClasses = {
  small: "h-12 w-9 text-xs",
  medium: "h-16 w-12 text-sm",
  large: "h-20 w-14 text-base",
}

export function PlayingCard({
  card,
  probability = "POSSIBLE",
  isSelected = false,
  onPress,
  showProbability = true,
  size = "medium",
  disabled = false,
}: PlayingCardProps) {
  const suitConfig = SUIT_CONFIG[card.suit]
  const valueName = VALUE_NAMES[card.value]
  const probConfig = PROBABILITY_CONFIG[probability]
  const isRed = card.suit === "HEARTS" || card.suit === "DIAMONDS"

  return (
    <button
      onClick={() => onPress?.(card)}
      disabled={disabled || probability === "IMPOSSIBLE"}
      className={cn(
        "relative rounded-lg border-2 transition-all duration-200",
        "flex flex-col items-center justify-center gap-0.5",
        "touch-manipulation select-none",
        "bg-card hover:bg-card/80",
        sizeClasses[size],
        probability === "IMPOSSIBLE" && "opacity-30 cursor-not-allowed border-destructive/50 bg-destructive/10",
        disabled && probability !== "IMPOSSIBLE" && "opacity-50 cursor-not-allowed border-muted bg-muted/20",
        probability === "VERY_LIKELY" && !disabled && "pulse-likely",
        isSelected
          ? "ring-2 ring-primary ring-offset-2 ring-offset-background border-primary scale-105"
          : "border-border hover:border-muted-foreground",
        !disabled && probability !== "IMPOSSIBLE" && "active:scale-95",
      )}
      style={{
        boxShadow:
          showProbability && probability !== "IMPOSSIBLE" && probability !== "POSSIBLE" && !disabled
            ? `0 0 8px ${probConfig.color}40`
            : undefined,
      }}
    >
      {/* Card value and suit */}
      <span className="font-bold leading-none" style={{ color: isRed ? "#ef4444" : "#fafafa" }}>
        {valueName}
      </span>
      <span className="leading-none" style={{ color: isRed ? "#ef4444" : "#fafafa" }}>
        {suitConfig.symbol}
      </span>

      {/* Probability indicator dot */}
      {showProbability && probability !== "POSSIBLE" && !disabled && (
        <div
          className={cn("absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-background")}
          style={{ backgroundColor: probConfig.color }}
        />
      )}

      {disabled && probability !== "IMPOSSIBLE" && (
        <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary flex items-center justify-center">
          <svg
            className="h-2 w-2 text-primary-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </button>
  )
}
