"use client"

import { useState } from "react"
import { useGameStore } from "@/lib/game-store"
import { PlayerCard } from "@/components/player-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { UserPlus, X, Check, AlertCircle, Users, Eye, EyeOff, BarChart3 } from "lucide-react"
import type { TabType } from "@/components/bottom-navigation"

interface PlayersScreenProps {
  onNavigate?: (tab: TabType) => void
}

export function PlayersScreen({ onNavigate }: PlayersScreenProps) {
  const { currentSession, addPlayer, removePlayer, toggleMaalStatus, updatePlayer, createNewGame } = useGameStore()
  const [isAddingPlayer, setIsAddingPlayer] = useState(false)
  const [newPlayerName, setNewPlayerName] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleAddPlayer = () => {
    if (newPlayerName.trim() && !isSubmitting) {
      setIsSubmitting(true)
      addPlayer(newPlayerName.trim())
      setNewPlayerName("")
      setIsAddingPlayer(false)
      setIsSubmitting(false)
    }
  }

  const handleColorChange = (playerId: string, color: string) => {
    updatePlayer(playerId, { color })
  }

  if (!currentSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <AlertCircle size={48} className="text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold mb-2">No Active Game</h2>
        <p className="text-muted-foreground mb-6">Start a new game to add players</p>
        <Button onClick={createNewGame}>Start New Game</Button>
      </div>
    )
  }

  const maalKnowers = currentSession.players.filter((p) => p.hasSeenMaal)
  const regularPlayers = currentSession.players.filter((p) => !p.hasSeenMaal)

  // Calculate actions per player
  const getPlayerActionsCount = (playerId: string) => {
    return currentSession.actions.filter((a) => a.playerId === playerId).length
  }

  return (
    <div className="px-4 pb-24 space-y-4">
      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-secondary border-none">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Users size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{currentSession.players.length}</p>
              <p className="text-xs text-muted-foreground">Total Players</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary border-none">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center">
              <Eye size={20} className="text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{maalKnowers.length}</p>
              <p className="text-xs text-muted-foreground">Know Maal</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {currentSession.actions.length > 0 && onNavigate && (
        <Button onClick={() => onNavigate("analysis")} className="w-full gap-2" variant="outline">
          <BarChart3 size={18} />
          View Analysis
        </Button>
      )}

      {/* Info card */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4 flex items-start gap-3">
          <Eye size={20} className="text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm text-primary font-medium">Track Maal Knowledge</p>
            <p className="text-xs text-primary/70 mt-1">
              Tap the eye button to mark players who have seen the Maal card. Only their actions will affect the
              probability analysis. Swipe left on a player to delete them.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Maal Knowers Section */}
      {maalKnowers.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <Eye size={14} className="text-accent" />
            <h2 className="text-sm font-semibold text-accent">Players Who Know Maal ({maalKnowers.length})</h2>
          </div>
          <div className="space-y-2">
            {maalKnowers.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                onToggleMaal={toggleMaalStatus}
                onRemove={removePlayer}
                onColorChange={handleColorChange}
                actionsCount={getPlayerActionsCount(player.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Regular Players Section */}
      {regularPlayers.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <EyeOff size={14} className="text-muted-foreground" />
            <h2 className="text-sm font-semibold text-muted-foreground">Other Players ({regularPlayers.length})</h2>
          </div>
          <div className="space-y-2">
            {regularPlayers.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                onToggleMaal={toggleMaalStatus}
                onRemove={removePlayer}
                onColorChange={handleColorChange}
                actionsCount={getPlayerActionsCount(player.id)}
              />
            ))}
          </div>
        </div>
      )}

      {currentSession.players.length === 0 && !isAddingPlayer && (
        <Card className="bg-card border-border border-dashed">
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <UserPlus size={32} className="text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No Players Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Add 2-6 players to start tracking the game.</p>
            <Button onClick={() => setIsAddingPlayer(true)} className="gap-2">
              <UserPlus size={18} />
              Add First Player
            </Button>
          </CardContent>
        </Card>
      )}

      {isAddingPlayer && (
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-1 text-center">Add New Player</h3>
            <p className="text-sm text-muted-foreground mb-4 text-center">
              Enter the player&apos;s name to add them to the game.
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="Player name (e.g., John)"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddPlayer()}
                autoFocus
                className="flex-1 h-12"
                maxLength={20}
              />
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  setIsAddingPlayer(false)
                  setNewPlayerName("")
                }}
                className="h-12 w-12"
              >
                <X size={20} />
              </Button>
              <Button
                size="icon"
                onClick={handleAddPlayer}
                disabled={!newPlayerName.trim() || isSubmitting}
                className="h-12 w-12"
              >
                <Check size={20} />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center">
              {currentSession.players.length}/6 players added
            </p>
          </CardContent>
        </Card>
      )}

      {currentSession.players.length > 0 && currentSession.players.length < 6 && !isAddingPlayer && (
        <Button onClick={() => setIsAddingPlayer(true)} className="w-full gap-2" variant="outline">
          <UserPlus size={18} />
          Add Player ({currentSession.players.length}/6)
        </Button>
      )}
    </div>
  )
}
