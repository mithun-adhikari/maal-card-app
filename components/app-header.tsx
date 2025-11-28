"use client"

import { useState } from "react"
import { Plus, Undo2, Share2, RotateCcw, AlertTriangle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TabType } from "./bottom-navigation"

interface AppHeaderProps {
  activeTab: TabType
  onNewGame?: () => void
  onNewRound?: () => void
  onUndo?: () => void
  onShare?: () => void
  onReset?: () => void
  hasActions?: boolean
  isGameInProgress?: boolean
}

const tabTitles: Record<TabType, string> = {
  dashboard: "Maal Guess",
  players: "Players",
  track: "Track Actions",
  analysis: "Analysis",
  settings: "Settings",
}

export function AppHeader({
  activeTab,
  onNewGame,
  onNewRound,
  onUndo,
  onShare,
  onReset,
  hasActions = false,
  isGameInProgress = false,
}: AppHeaderProps) {
  const [showNewGameWarning, setShowNewGameWarning] = useState(false)
  const [warningAction, setWarningAction] = useState<"newGame" | "newRound">("newGame")

  const handleNewGameClick = () => {
    if (isGameInProgress) {
      setWarningAction("newGame")
      setShowNewGameWarning(true)
    } else {
      onNewGame?.()
    }
  }

  const handleNewRoundClick = () => {
    if (isGameInProgress) {
      setWarningAction("newRound")
      setShowNewGameWarning(true)
    } else {
      onNewRound?.()
    }
  }

  const confirmAction = () => {
    setShowNewGameWarning(false)
    if (warningAction === "newGame") {
      onNewGame?.()
    } else {
      onNewRound?.()
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-lg border-b border-border safe-top">
        <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
          <h1 className="text-lg font-bold text-foreground">{tabTitles[activeTab]}</h1>

          <div className="flex items-center gap-1">
            {activeTab === "dashboard" && onNewGame && (
              <>
                {isGameInProgress && onNewRound && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleNewRoundClick}
                    className="h-10 w-10"
                    title="New round with same players"
                  >
                    <RefreshCw size={20} />
                  </Button>
                )}
                <Button variant="ghost" size="icon" onClick={handleNewGameClick} className="h-10 w-10" title="New game">
                  <Plus size={20} />
                </Button>
              </>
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

      {showNewGameWarning && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowNewGameWarning(false)}
          />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-sm mx-auto">
            <div className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <AlertTriangle size={24} className="text-amber-500" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">
                    {warningAction === "newGame" ? "Start New Game?" : "Start New Round?"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {warningAction === "newGame" ? "Current progress will be lost" : "Actions will be reset"}
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                {warningAction === "newGame"
                  ? "You have an active game session. Starting a new game will erase all players, actions, and analysis data."
                  : "Starting a new round will keep all current players but reset their Maal status and clear all tracked actions."}
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setShowNewGameWarning(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant={warningAction === "newGame" ? "destructive" : "default"}
                  className="flex-1"
                  onClick={confirmAction}
                >
                  {warningAction === "newGame" ? "Start New" : "New Round"}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
