"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Eye, EyeOff, Trash2, GripVertical } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Player } from "@/lib/types"
import { PLAYER_COLORS } from "@/lib/types"

interface PlayerCardProps {
  player: Player
  onToggleMaal: (playerId: string) => void
  onRemove: (playerId: string) => void
  onColorChange: (playerId: string, color: string) => void
  actionsCount?: number
}

export function PlayerCard({ player, onToggleMaal, onRemove, onColorChange, actionsCount = 0 }: PlayerCardProps) {
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [swipeOffset, setSwipeOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const startXRef = useRef(0)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleTouchStart = (e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    const currentX = e.touches[0].clientX
    const diff = currentX - startXRef.current
    // Only allow left swipe (negative values), max -100px
    if (diff < 0) {
      setSwipeOffset(Math.max(diff, -100))
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    if (swipeOffset < -60) {
      // Trigger delete if swiped past threshold
      setSwipeOffset(-100)
    } else {
      setSwipeOffset(0)
    }
  }

  const handleDelete = () => {
    // Animate out then remove
    if (cardRef.current) {
      cardRef.current.style.transform = "translateX(-100%)"
      cardRef.current.style.opacity = "0"
      setTimeout(() => onRemove(player.id), 200)
    }
  }

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Delete background */}
      <div
        className={cn(
          "absolute inset-y-0 right-0 flex items-center justify-end px-4 bg-destructive",
          "transition-opacity",
          swipeOffset < -20 ? "opacity-100" : "opacity-0",
        )}
        style={{ width: "100px" }}
      >
        <button onClick={handleDelete} className="flex flex-col items-center gap-1 text-destructive-foreground">
          <Trash2 size={20} />
          <span className="text-xs font-medium">Delete</span>
        </button>
      </div>

      {/* Main card */}
      <div
        ref={cardRef}
        className={cn(
          "relative bg-card border border-border rounded-xl p-4 transition-transform",
          isDragging ? "" : "duration-200",
        )}
        style={{ transform: `translateX(${swipeOffset}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex items-center gap-3">
          {/* Color indicator / avatar */}
          <button
            onClick={() => setShowColorPicker(!showColorPicker)}
            className="relative h-12 w-12 rounded-full flex items-center justify-center text-white font-bold text-lg transition-transform active:scale-95"
            style={{ backgroundColor: player.color }}
          >
            {player.name.charAt(0).toUpperCase()}
            <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-card border-2 border-border flex items-center justify-center">
              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: player.color }} />
            </div>
          </button>

          {/* Player info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{player.name}</h3>
            <p className="text-xs text-muted-foreground">
              {actionsCount} action{actionsCount !== 1 ? "s" : ""} tracked
            </p>
          </div>

          {/* Maal status toggle */}
          <button
            onClick={() => onToggleMaal(player.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg transition-all",
              "touch-manipulation active:scale-95",
              player.hasSeenMaal ? "bg-accent/20 text-accent" : "bg-muted text-muted-foreground",
            )}
          >
            {player.hasSeenMaal ? <Eye size={18} /> : <EyeOff size={18} />}
            <span className="text-xs font-medium">{player.hasSeenMaal ? "Knows" : "Doesn't know"}</span>
          </button>

          {/* Swipe hint on mobile */}
          <GripVertical size={16} className="text-muted-foreground/50 md:hidden" />
        </div>

        {/* Color picker dropdown */}
        {showColorPicker && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">Choose color</p>
            <div className="flex flex-wrap gap-2">
              {PLAYER_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    onColorChange(player.id, color)
                    setShowColorPicker(false)
                  }}
                  className={cn(
                    "h-8 w-8 rounded-full transition-transform active:scale-90",
                    player.color === color && "ring-2 ring-offset-2 ring-offset-background ring-primary",
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
