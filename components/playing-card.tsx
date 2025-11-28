"use client"

import { cn } from "@/lib/utils"
import type { Card, CardProbability } from "@/lib/types"
import { PROBABILITY_CONFIG, getCardImagePath } from "@/lib/types"
import Image from "next/image"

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
  small: "h-14 w-10",
  medium: "h-[72px] w-[52px]",
  large: "h-24 w-[68px]",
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
  const probConfig = PROBABILITY_CONFIG[probability]
  const imagePath = getCardImagePath(card)

  return (
    <button
      onClick={() => onPress?.(card)}
      disabled={disabled || probability === "IMPOSSIBLE"}
      className={cn(
        "relative rounded-lg border-2 transition-all duration-200 overflow-hidden",
        "touch-manipulation select-none",
        sizeClasses[size],
        probability === "IMPOSSIBLE" && "opacity-30 cursor-not-allowed border-destructive/50",
        disabled && probability !== "IMPOSSIBLE" && "opacity-50 cursor-not-allowed border-muted",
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
      {/* Card image */}
      <Image
        src={imagePath || "/placeholder.svg"}
        alt={`${card.value} of ${card.suit}`}
        fill
        className="object-cover"
        sizes="(max-width: 768px) 52px, 68px"
      />

      {/* Probability indicator dot */}
      {showProbability && probability !== "POSSIBLE" && !disabled && (
        <div
          className={cn("absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-background z-10")}
          style={{ backgroundColor: probConfig.color }}
        />
      )}

      {/* Checkmark for disabled/actioned cards */}
      {disabled && probability !== "IMPOSSIBLE" && (
        <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary flex items-center justify-center z-10">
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
