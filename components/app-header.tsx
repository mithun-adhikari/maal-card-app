"use client"

import { Plus, Undo2, Share2, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TabType } from "./bottom-navigation"

interface AppHeaderProps {
  activeTab: TabType
  onNewGame?: () => void
  onUndo?: () => void
  onShare?: () => void
  onReset?: () => void
  hasActions?: boolean
}

const tabTitles: Record<TabType, string> = {
  dashboard: "Maal Guess",
  players: "Players",
  track: "Track Actions",
  analysis: "Analysis",
  settings: "Settings",
}

export function AppHeader({ activeTab, onNewGame, onUndo, onShare, onReset, hasActions = false }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-lg border-b border-border safe-top">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        <h1 className="text-lg font-bold text-foreground">{tabTitles[activeTab]}</h1>

        <div className="flex items-center gap-1">
          {activeTab === "dashboard" && onNewGame && (
            <Button variant="ghost" size="icon" onClick={onNewGame} className="h-10 w-10">
              <Plus size={20} />
            </Button>
          )}

          {activeTab === "track" && onUndo && hasActions && (
            <Button variant="ghost" size="icon" onClick={onUndo} className="h-10 w-10">
              <Undo2 size={20} />
            </Button>
          )}

          {activeTab === "analysis" && onShare && (
            <Button variant="ghost" size="icon" onClick={onShare} className="h-10 w-10">
              <Share2 size={20} />
            </Button>
          )}

          {activeTab === "settings" && onReset && (
            <Button variant="ghost" size="icon" onClick={onReset} className="h-10 w-10 text-destructive">
              <RotateCcw size={20} />
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
