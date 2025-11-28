"use client"

import { useState, useEffect, useMemo } from "react"
import { useGameStore } from "@/lib/game-store"
import { PlayerChip } from "@/components/player-chip"
import { CardDeck } from "@/components/card-deck"
import { QuickActionBar } from "@/components/quick-action-bar"
import { ActionTimeline } from "@/components/action-timeline"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, History, ChevronDown, ChevronUp, Sparkles, BarChart3 } from "lucide-react"
import type { Card as CardType } from "@/lib/types"
import { getCardKey } from "@/lib/types"
import type { TabType } from "@/components/bottom-navigation"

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
    undoLastAction,
    createNewGame,
    hapticEnabled,
  } = useGameStore()

  const [showHistory, setShowHistory] = useState(false)

  // Auto-select first player if none selected
  useEffect(() => {
    if (!selectedPlayerId && currentSession && currentSession.players.length > 0) {
      const maalKnowers = currentSession.players.filter((p) => p.hasSeenMaal)
      if (maalKnowers.length > 0) {
        setSelectedPlayer(maalKnowers[0].id)
      }
    }
  }, [selectedPlayerId, currentSession, setSelectedPlayer])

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
  const selectedPlayer = currentSession.players.find((p) => p.id === selectedPlayerId)

  const handleCardSelect = (card: CardType) => {
    if (selectedPlayerId && selectedPlayer?.hasSeenMaal) {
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

  return (
    <div className="px-4 pb-36 space-y-4">
      {/* Player selection */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Sparkles size={14} className="text-primary" />
            Select Maal Knower
          </CardTitle>
        </CardHeader>
        <CardContent>
          {maalKnowers.length > 0 ? (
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
          )}
        </CardContent>
      </Card>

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
      {selectedPlayer?.hasSeenMaal ? (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              <span className="text-muted-foreground">Recording for: </span>
              <span style={{ color: selectedPlayer.color }}>{selectedPlayer.name}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-3">
              Tap a card that {selectedPlayer.name} played, then choose the action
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
              {maalKnowers.length > 0
                ? "Select a player above to start tracking their card actions"
                : "First, go to Players tab and mark who has seen the Maal card"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Quick action bar */}
      <QuickActionBar
        selectedCard={selectedCard}
        onDiscard={() => handleAction("DISCARD")}
        onPick={() => handleAction("PICK")}
        playerName={selectedPlayer?.name}
        visible={!!selectedCard && !!selectedPlayer?.hasSeenMaal}
      />
    </div>
  )
}
