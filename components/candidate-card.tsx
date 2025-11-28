"use client"

import { cn } from "@/lib/utils"
import type { CardAnalysis } from "@/lib/types"
import { VALUE_NAMES, SUIT_CONFIG, PROBABILITY_CONFIG } from "@/lib/types"
import { ProbabilityBar } from "./probability-bar"
import { ChevronDown, ChevronUp, CheckCircle2 } from "lucide-react"
import { useState } from "react"

interface CandidateCardProps {
  analysis: CardAnalysis
  rank: number
}

export function CandidateCard({ analysis, rank }: CandidateCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { card, probability, score, reasons } = analysis
  const suitConfig = SUIT_CONFIG[card.suit]
  const isRed = card.suit === "HEARTS" || card.suit === "DIAMONDS"
  const probConfig = PROBABILITY_CONFIG[probability]

  const getRankBadge = () => {
    switch (rank) {
      case 1:
        return "bg-amber-500/20 text-amber-400 border-amber-500/30"
      case 2:
        return "bg-zinc-400/20 text-zinc-300 border-zinc-400/30"
      case 3:
        return "bg-orange-700/20 text-orange-400 border-orange-700/30"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-xl overflow-hidden transition-all",
        probability === "VERY_LIKELY" && "ring-1 ring-accent/50",
      )}
    >
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center gap-3 text-left">
        {/* Rank badge */}
        <div
          className={cn("h-8 w-8 rounded-lg flex items-center justify-center font-bold text-sm border", getRankBadge())}
        >
          #{rank}
        </div>

        {/* Card display */}
        <div
          className={cn(
            "h-14 w-10 rounded-lg border-2 flex flex-col items-center justify-center",
            "bg-gradient-to-br from-card to-secondary",
          )}
          style={{
            borderColor: probConfig.color,
            boxShadow: `0 0 12px ${probConfig.color}30`,
          }}
        >
          <span className="font-bold text-lg leading-none" style={{ color: isRed ? "#ef4444" : "#fafafa" }}>
            {VALUE_NAMES[card.value]}
          </span>
          <span className="text-sm leading-none" style={{ color: isRed ? "#ef4444" : "#fafafa" }}>
            {suitConfig.symbol}
          </span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold">
              {VALUE_NAMES[card.value]} of {suitConfig.name}
            </span>
            <span
              className={cn("text-xs px-2 py-0.5 rounded-full", probConfig.bgColor)}
              style={{ color: probConfig.color }}
            >
              {probConfig.label}
            </span>
          </div>
          <ProbabilityBar probability={probability} score={score} />
        </div>

        {/* Expand icon */}
        {reasons.length > 0 && (
          <div className="text-muted-foreground">{expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}</div>
        )}
      </button>

      {/* Expanded reasons */}
      {expanded && reasons.length > 0 && (
        <div className="px-4 pb-4 pt-0 border-t border-border">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2 pt-3">Evidence</p>
          <div className="space-y-2">
            {reasons.map((reason, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle2 size={14} className="mt-0.5 text-accent flex-shrink-0" />
                <span>{reason}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
