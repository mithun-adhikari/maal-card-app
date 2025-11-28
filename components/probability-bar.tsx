"use client"
import type { CardProbability } from "@/lib/types"
import { PROBABILITY_CONFIG } from "@/lib/types"

interface ProbabilityBarProps {
  probability: CardProbability
  score: number
  label?: string
  showPercentage?: boolean
}

export function ProbabilityBar({ probability, score, label, showPercentage = true }: ProbabilityBarProps) {
  const config = PROBABILITY_CONFIG[probability]
  const percentage = Math.max(0, Math.min(100, score))

  return (
    <div className="space-y-1">
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs">
          {label && <span className="text-muted-foreground">{label}</span>}
          {showPercentage && (
            <span className="font-mono font-medium" style={{ color: config.color }}>
              {percentage}%
            </span>
          )}
        </div>
      )}
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: config.color,
          }}
        />
      </div>
    </div>
  )
}
