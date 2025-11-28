"use client"

import { useState, useEffect, useMemo } from "react"
import { useGameStore } from "@/lib/game-store"
import { PlayerChip } from "@/components/player-chip"
import { CardDeck } from "@/components/card-deck"
import { QuickActionBar } from "@/components/quick-action-bar"
import { ActionTimeline } from "@/components/action-timeline"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, History, ChevronDown, ChevronUp, Sparkles, BarChart3, Ban, Eye, EyeOff } from "lucide-react"
import type { Card as CardType } from "@/lib/types"
import { getCardKey } from "@/lib/types"
import type { TabType } from "@/components/bottom-navigation"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface TrackScreenProps {
  onNavigate?: (tab: TabType) => void
}

export function TrackScreen({ onNavigate }: TrackScreenProps) {
  const {
    currentSession,
    cardAnalysis,
    selectedPlayerId,
    selectedCard,
    setSelectedPlayer,
    setSelectedCard,
    recordAction,
    recordGlobalOverride,
    undoLastAction,
    createNewGame,
    hapticEnabled,
  } = useGameStore()

  const [showHistory, setShowHistory] = useState(false)
  const [trackingMode, setTrackingMode] = useState<"maalKnowers" | "nonMaalKnowers" | "globalOverride">("maalKnowers")
  const [showGlobalOverrideConfirm, setShowGlobalOverrideConfirm] = useState(false)
  const [pendingOverrideCard, setPendingOverrideCard] = useState<CardType | null>(null)

  // Auto-select first player if none selected
  useEffect(() => {
    if (!selectedPlayerId && currentSession && currentSession.players.length > 0) {
      if (trackingMode === "maalKnowers") {
        const maalKnowers = currentSession.players.filter((p) => p.hasSeenMaal)
        if (maalKnowers.length > 0) {
          setSelectedPlayer(maalKnowers[0].id)
        }
      } else if (trackingMode === "nonMaalKnowers") {
        const nonMaalKnowers = currentSession.players.filter((p) => !p.hasSeenMaal)
        if (nonMaalKnowers.length > 0) {
          setSelectedPlayer(nonMaalKnowers[0].id)
        }
      }
    }
  }, [selectedPlayerId, currentSession, setSelectedPlayer, trackingMode])

  // Haptic feedback helper
  const triggerHaptic = () => {
    if (hapticEnabled && navigator.vibrate) {
      navigator.vibrate(10)
    }
  }

  const playerActionedCards = useMemo(() => {
    if (!currentSession || !selectedPlayerId) return new Set<string>()
    const playerActions = currentSession.actions.filter((a) => a.playerId === selectedPlayerId)
    return new Set(playerActions.map((a) => getCardKey(a.card)))
  }, [currentSession, selectedPlayerId])

  const globalOverrideCards = useMemo(() => {
    if (!currentSession) return new Set<string>()
    const overrides = currentSession.actions.filter((a) => a.isGlobalOverride || a.actionType === "GLOBAL_OVERRIDE")
    return new Set(overrides.map((a) => getCardKey(a.card)))
  }, [currentSession])

  if (!currentSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <AlertCircle size={48} className="text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold mb-2">No Active Game</h2>
        <p className="text-muted-foreground mb-6">Start a new game to track actions</p>
        <Button onClick={createNewGame}>Start New Game</Button>
      </div>
    )
  }

  const maalKnowers = currentSession.players.filter((p) => p.hasSeenMaal)
  const nonMaalKnowers = currentSession.players.filter((p) => !p.hasSeenMaal)
  const selectedPlayer = currentSession.players.find((p) => p.id === selectedPlayerId)

  const handleCardSelect = (card: CardType) => {
    if (trackingMode === "globalOverride") {
      triggerHaptic()
      setPendingOverrideCard(card)
      setShowGlobalOverrideConfirm(true)
    } else if (selectedPlayerId) {
      triggerHaptic()
      setSelectedCard(card)
    }
  }

  const handleAction = (actionType: "DISCARD" | "PICK") => {
    if (selectedPlayerId && selectedCard) {
      triggerHaptic()
      recordAction(selectedPlayerId, selectedCard, actionType)
    }
  }

  const handleGlobalOverrideConfirm = () => {
    if (pendingOverrideCard) {
      triggerHaptic()
      recordGlobalOverride(pendingOverrideCard)
      setPendingOverrideCard(null)
    }
    setShowGlobalOverrideConfirm(false)
  }

  const handleModeChange = (mode: "maalKnowers" | "nonMaalKnowers" | "globalOverride") => {
    setTrackingMode(mode)
    setSelectedPlayer(null)
    setSelectedCard(null)

    // Auto-select first player for the new mode
    if (mode === "maalKnowers" && maalKnowers.length > 0) {
      setSelectedPlayer(maalKnowers[0].id)
    } else if (mode === "nonMaalKnowers" && nonMaalKnowers.length > 0) {
      setSelectedPlayer(nonMaalKnowers[0].id)
    }
  }

  return (
    <div className="px-4 pb-36 space-y-4">
      <div className="flex gap-2 p-1 bg-muted rounded-xl">
        <button
          onClick={() => handleModeChange("maalKnowers")}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-sm font-medium transition-all",
            trackingMode === "maalKnowers"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Eye size={16} />
          <span>Seen Maal</span>
        </button>
        <button
          onClick={() => handleModeChange("nonMaalKnowers")}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-sm font-medium transition-all",
            trackingMode === "nonMaalKnowers"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <EyeOff size={16} />
          <span>Not Seen</span>
        </button>
        <button
          onClick={() => handleModeChange("globalOverride")}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-sm font-medium transition-all",
            trackingMode === "globalOverride"
              ? "bg-destructive text-destructive-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Ban size={16} />
          <span>Tunnela</span>
        </button>
      </div>

      {/* Player selection - show for maalKnowers and nonMaalKnowers modes */}
      {trackingMode !== "globalOverride" && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              {trackingMode === "maalKnowers" ? (
                <>
                  <Eye size={14} className="text-primary" />
                  Select Player (Seen Maal)
                </>
              ) : (
                <>
                  <EyeOff size={14} className="text-orange-500" />
                  Select Player (Not Seen Maal)
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trackingMode === "maalKnowers" ? (
              maalKnowers.length > 0 ? (
                <div className="flex overflow-x-auto gap-2 pb-1 -mx-1 px-1 scrollbar-none">
                  {maalKnowers.map((player) => (
                    <PlayerChip
                      key={player.id}
                      player={player}
                      isSelected={selectedPlayerId === player.id}
                      onSelect={(id) => {
                        triggerHaptic()
                        setSelectedPlayer(id)
                        setSelectedCard(null)
                      }}
                      compact
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-3">No players have seen Maal yet</p>
                  <p className="text-xs text-muted-foreground">Go to Players tab to mark who knows Maal</p>
                </div>
              )
            ) : nonMaalKnowers.length > 0 ? (
              <div className="flex overflow-x-auto gap-2 pb-1 -mx-1 px-1 scrollbar-none">
                {nonMaalKnowers.map((player) => (
                  <PlayerChip
                    key={player.id}
                    player={player}
                    isSelected={selectedPlayerId === player.id}
                    onSelect={(id) => {
                      triggerHaptic()
                      setSelectedPlayer(id)
                      setSelectedCard(null)
                    }}
                    compact
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-3">All players have seen Maal</p>
                <p className="text-xs text-muted-foreground">Switch to "Seen Maal" tab to track their actions</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Global override info */}
      {trackingMode === "globalOverride" && (
        <Card className="bg-destructive/10 border-destructive/30">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Ban size={20} className="text-destructive mt-0.5" />
              <div>
                <h3 className="font-semibold text-destructive mb-1">Tunnela Override Mode</h3>
                <p className="text-sm text-muted-foreground">
                  Tap any card that was shown in a Tunnela (3 of same card). This will eliminate ONLY that specific card
                  - not adjacent cards or same value in other suits.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {currentSession.actions.length > 0 && onNavigate && (
        <Button onClick={() => onNavigate("analysis")} className="w-full gap-2" variant="outline">
          <BarChart3 size={18} />
          View Analysis
        </Button>
      )}

      {/* Action history toggle */}
      {currentSession.actions.length > 0 && (
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full flex items-center justify-between p-3 bg-card border border-border rounded-xl transition-colors hover:bg-secondary/50"
        >
          <div className="flex items-center gap-2">
            <History size={16} className="text-muted-foreground" />
            <span className="text-sm font-medium">Action History ({currentSession.actions.length})</span>
          </div>
          {showHistory ? (
            <ChevronUp size={16} className="text-muted-foreground" />
          ) : (
            <ChevronDown size={16} className="text-muted-foreground" />
          )}
        </button>
      )}

      {/* Action timeline */}
      {showHistory && (
        <Card className="bg-card border-border">
          <CardContent className="p-3">
            <ActionTimeline actions={currentSession.actions} players={currentSession.players} onUndo={undoLastAction} />
          </CardContent>
        </Card>
      )}

      {/* Card deck */}
      {trackingMode === "globalOverride" ? (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Select card shown in Tunnela</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-3">Tap the card to eliminate it from Maal possibilities</p>
            <CardDeck
              cardAnalysis={cardAnalysis}
              selectedCard={selectedCard}
              onCardSelect={handleCardSelect}
              showProbability
              disabledCards={globalOverrideCards}
            />
          </CardContent>
        </Card>
      ) : selectedPlayer ? (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              <span className="text-muted-foreground">Recording for: </span>
              <span style={{ color: selectedPlayer.color }}>{selectedPlayer.name}</span>
              {!selectedPlayer.hasSeenMaal && (
                <span className="text-xs text-orange-500 ml-2">(3x discard = eliminated)</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-3">
              {selectedPlayer.hasSeenMaal
                ? `Tap a card that ${selectedPlayer.name} played, then choose the action`
                : `Track ${selectedPlayer.name}'s discards - if same card discarded 3 times total, it's eliminated`}
            </p>
            <CardDeck
              cardAnalysis={cardAnalysis}
              selectedCard={selectedCard}
              onCardSelect={handleCardSelect}
              showProbability
              disabledCards={playerActionedCards}
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-card border-border border-dashed">
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Sparkles size={32} className="text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">Ready to Track</h3>
            <p className="text-sm text-muted-foreground">
              {trackingMode === "maalKnowers"
                ? maalKnowers.length > 0
                  ? "Select a player above to start tracking their card actions"
                  : "First, go to Players tab and mark who has seen the Maal card"
                : nonMaalKnowers.length > 0
                  ? "Select a player above to track their discards"
                  : "All players have seen Maal - switch to 'Seen Maal' tab"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Quick action bar - only show for non-global-override mode */}
      {trackingMode !== "globalOverride" && (
        <QuickActionBar
          selectedCard={selectedCard}
          onDiscard={() => handleAction("DISCARD")}
          onPick={() => handleAction("PICK")}
          playerName={selectedPlayer?.name}
          visible={!!selectedCard && !!selectedPlayer}
          showPickOption={selectedPlayer?.hasSeenMaal}
        />
      )}

      {/* Global override confirmation dialog */}
      <AlertDialog open={showGlobalOverrideConfirm} onOpenChange={setShowGlobalOverrideConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Tunnela Override</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingOverrideCard && (
                <>
                  Are you sure you want to eliminate{" "}
                  <strong>
                    {pendingOverrideCard.value} of {pendingOverrideCard.suit}
                  </strong>
                  ?
                  <br />
                  <br />
                  This will mark this specific card as NOT Maal. Adjacent cards and same value in other suits will NOT
                  be affected.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleGlobalOverrideConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminate Card
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}
