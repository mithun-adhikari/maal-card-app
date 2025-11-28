"use client"

import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Card } from "@/lib/types"
import { VALUE_NAMES, SUIT_CONFIG } from "@/lib/types"

interface QuickActionBarProps {
  selectedCard: Card | null
  onDiscard: () => void
  onPick: () => void
  playerName?: string
  visible: boolean
  showPickOption?: boolean
}

export function QuickActionBar({
  selectedCard,
  onDiscard,
  onPick,
  playerName,
  visible,
  showPickOption = true,
}: QuickActionBarProps) {
  if (!visible || !selectedCard) return null

  const suitConfig = SUIT_CONFIG[selectedCard.suit]
  const isRed = selectedCard.suit === "HEARTS" || selectedCard.suit === "DIAMONDS"

  return (
    <div className="fixed bottom-20 left-0 right-0 z-40 px-4 slide-up">
      <div className="max-w-lg mx-auto bg-card border border-border rounded-2xl p-4 shadow-xl">
        {/* Selected card info */}
        <div className="flex items-center justify-center gap-2 mb-3 pb-3 border-b border-border">
          <span className="text-sm text-muted-foreground">{playerName}&apos;s action for</span>
          <span className="font-bold text-lg" style={{ color: isRed ? "#ef4444" : "#fafafa" }}>
            {VALUE_NAMES[selectedCard.value]}
            {suitConfig.symbol}
          </span>
        </div>

        {/* Action buttons - conditionally show pick option */}
        <div className={cn("grid gap-3", showPickOption ? "grid-cols-2" : "grid-cols-1")}>
          <button
            onClick={onDiscard}
            className={cn(
              "flex flex-col items-center justify-center gap-2 p-4 rounded-xl",
              "bg-destructive/10 text-destructive border-2 border-destructive/30",
              "transition-all active:scale-95 hover:bg-destructive/20",
              "touch-manipulation",
            )}
          >
            <ArrowDownToLine size={24} />
            <span className="font-semibold text-sm">Discarded</span>
            <span className="text-xs opacity-70">{showPickOption ? "Eliminates this card" : "Track for 3x rule"}</span>
          </button>

          {showPickOption && (
            <button
              onClick={onPick}
              className={cn(
                "flex flex-col items-center justify-center gap-2 p-4 rounded-xl",
                "bg-accent/10 text-accent border-2 border-accent/30",
                "transition-all active:scale-95 hover:bg-accent/20",
                "touch-manipulation",
              )}
            >
              <ArrowUpFromLine size={24} />
              <span className="font-semibold text-sm">Picked</span>
              <span className="text-xs opacity-70">Boosts probability</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
