"use client"

import { Clock, Undo2, Ban } from "lucide-react"
import type { GameAction, Player } from "@/lib/types"
import { VALUE_NAMES, SUIT_CONFIG } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ActionTimelineProps {
  actions: GameAction[]
  players: Player[]
  onUndo?: () => void
  maxItems?: number
}

export function ActionTimeline({ actions, players, onUndo, maxItems = 10 }: ActionTimelineProps) {
  const recentActions = actions.slice(-maxItems).reverse()

  if (recentActions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
        <Clock size={32} className="mb-2 opacity-50" />
        <p className="text-sm">No actions recorded yet</p>
      </div>
    )
  }

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="space-y-2">
      {recentActions.map((action, index) => {
        const player = players.find((p) => p.id === action.playerId)
        const suitConfig = SUIT_CONFIG[action.card.suit]
        const isRed = action.card.suit === "HEARTS" || action.card.suit === "DIAMONDS"
        const isLatest = index === 0
        const isGlobalOverride = action.isGlobalOverride || action.actionType === "GLOBAL_OVERRIDE"

        return (
          <div
            key={action.id}
            className={cn(
              "flex items-center gap-3 p-3 rounded-xl transition-all",
              isGlobalOverride
                ? "bg-destructive/10"
                : action.actionType === "DISCARD"
                  ? "bg-destructive/5"
                  : "bg-accent/5",
              isLatest && "ring-1 ring-primary/30",
            )}
          >
            {/* Player avatar or system icon */}
            {isGlobalOverride ? (
              <div className="h-9 w-9 rounded-full flex items-center justify-center bg-destructive/20 text-destructive flex-shrink-0">
                <Ban size={18} />
              </div>
            ) : (
              <div
                className="h-9 w-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ backgroundColor: player?.color || "#666" }}
              >
                {player?.name.charAt(0).toUpperCase()}
              </div>
            )}

            {/* Action info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm truncate">{isGlobalOverride ? "Tunnela" : player?.name}</span>
                <span
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-medium",
                    isGlobalOverride
                      ? "bg-destructive/20 text-destructive"
                      : action.actionType === "DISCARD"
                        ? "bg-destructive/20 text-destructive"
                        : "bg-accent/20 text-accent",
                  )}
                >
                  {isGlobalOverride ? "Override" : action.actionType === "DISCARD" ? "Discarded" : "Picked"}
                </span>
                {!isGlobalOverride && player && !player.hasSeenMaal && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-500 font-medium">
                    Not seen
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{formatTime(action.timestamp)}</p>
            </div>

            {/* Card */}
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-card border border-border">
              <span className="font-bold text-lg" style={{ color: isRed ? "#ef4444" : "#fafafa" }}>
                {VALUE_NAMES[action.card.value]}
              </span>
              <span style={{ color: isRed ? "#ef4444" : "#fafafa" }}>{suitConfig.symbol}</span>
            </div>

            {/* Undo button for latest action */}
            {isLatest && onUndo && (
              <button
                onClick={onUndo}
                className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                title="Undo"
              >
                <Undo2 size={16} />
              </button>
            )}
          </div>
        )
      })}

      {actions.length > maxItems && (
        <p className="text-xs text-muted-foreground text-center pt-2">
          Showing last {maxItems} of {actions.length} actions
        </p>
      )}
    </div>
  )
}
