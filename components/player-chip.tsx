"use client"

import { Eye, EyeOff, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Player } from "@/lib/types"

interface PlayerChipProps {
  player: Player
  isSelected?: boolean
  onSelect?: (playerId: string) => void
  onToggleMaal?: (playerId: string) => void
  onRemove?: (playerId: string) => void
  compact?: boolean
  showMaalToggle?: boolean
}

export function PlayerChip({
  player,
  isSelected = false,
  onSelect,
  onToggleMaal,
  onRemove,
  compact = false,
  showMaalToggle = false,
}: PlayerChipProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full transition-all duration-200",
        "touch-manipulation select-none",
        compact ? "px-3 py-1.5" : "px-4 py-2",
        isSelected ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "hover:bg-secondary/50",
        "bg-secondary",
      )}
      style={{
        borderLeft: `4px solid ${player.color}`,
      }}
    >
      {/* Avatar */}
      <div
        className={cn(
          "rounded-full flex items-center justify-center font-bold text-white",
          compact ? "h-6 w-6 text-xs" : "h-8 w-8 text-sm",
        )}
        style={{ backgroundColor: player.color }}
      >
        {player.name.charAt(0).toUpperCase()}
      </div>

      {/* Name */}
      <button
        onClick={() => onSelect?.(player.id)}
        className={cn("font-medium truncate max-w-[80px]", compact ? "text-xs" : "text-sm")}
      >
        {player.name}
      </button>

      {/* Maal indicator/toggle */}
      {showMaalToggle ? (
        <button
          onClick={() => onToggleMaal?.(player.id)}
          className={cn(
            "p-1 rounded-full transition-colors",
            player.hasSeenMaal ? "bg-accent/20 text-accent" : "bg-muted text-muted-foreground",
          )}
        >
          {player.hasSeenMaal ? <Eye size={compact ? 14 : 16} /> : <EyeOff size={compact ? 14 : 16} />}
        </button>
      ) : (
        player.hasSeenMaal && (
          <div className="p-1 rounded-full bg-accent/20">
            <Eye size={compact ? 12 : 14} className="text-accent" />
          </div>
        )
      )}

      {/* Remove button */}
      {onRemove && (
        <button
          onClick={() => onRemove(player.id)}
          className="p-1 rounded-full hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
        >
          <X size={compact ? 12 : 14} />
        </button>
      )}
    </div>
  )
}
