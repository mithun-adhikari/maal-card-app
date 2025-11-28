"use client"

import { PlayingCard } from "./playing-card"
import type { CardAnalysis, Suit } from "@/lib/types"
import { SUIT_CONFIG, getCardKey } from "@/lib/types"
import { cn } from "@/lib/utils"

interface SuitAnalysisGridProps {
  suitAnalysis: CardAnalysis[]
  suit: Suit
  compact?: boolean
}

export function SuitAnalysisGrid({ suitAnalysis, suit, compact = false }: SuitAnalysisGridProps) {
  const suitConfig = SUIT_CONFIG[suit]
  const isRed = suit === "HEARTS" || suit === "DIAMONDS"

  // Calculate stats for this suit
  const eliminated = suitAnalysis.filter((a) => a.probability === "IMPOSSIBLE").length
  const likely = suitAnalysis.filter((a) => a.probability === "LIKELY" || a.probability === "VERY_LIKELY").length

  return (
    <div className={cn("bg-card border border-border rounded-xl", compact ? "p-3" : "p-4")}>
      {/* Suit header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl" style={{ color: isRed ? "#ef4444" : "#fafafa" }}>
            {suitConfig.symbol}
          </span>
          <span className="font-semibold">{suitConfig.name}</span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          {likely > 0 && <span className="text-accent">{likely} likely</span>}
          {eliminated > 0 && <span className="text-destructive">{eliminated} out</span>}
        </div>
      </div>

      {/* Cards grid */}
      <div className="flex flex-wrap gap-1.5">
        {suitAnalysis
          .sort((a, b) => a.card.value - b.card.value)
          .map((analysis) => (
            <PlayingCard
              key={getCardKey(analysis.card)}
              card={analysis.card}
              probability={analysis.probability}
              size={compact ? "small" : "medium"}
              showProbability
            />
          ))}
      </div>
    </div>
  )
}
