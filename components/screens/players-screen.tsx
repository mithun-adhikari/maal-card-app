"use client"

import { useState } from "react"
import { useGameStore } from "@/lib/game-store"
import { PlayerCard } from "@/components/player-card"
import { FloatingActionButton } from "@/components/floating-action-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { UserPlus, X, Check, AlertCircle, Users, Eye, EyeOff } from "lucide-react"

export function PlayersScreen() {
  const { currentSession, addPlayer, removePlayer, toggleMaalStatus, updatePlayer, createNewGame } = useGameStore()
  const [isAddingPlayer, setIsAddingPlayer] = useState(false)
  const [newPlayerName, setNewPlayerName] = useState("")

  const handleAddPlayer = () => {
    if (newPlayerName.trim()) {
      addPlayer(newPlayerName.trim())
      setNewPlayerName("")
      setIsAddingPlayer(false)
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

      {/* Empty state */}
      {currentSession.players.length === 0 && (
        <Card className="bg-card border-border border-dashed">
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <UserPlus size={32} className="text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No Players Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add 2-6 players to start tracking the game. Tap the + button below.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Add player modal */}
      {isAddingPlayer && (
        <>
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setIsAddingPlayer(false)} />
          <div className="fixed bottom-0 left-0 right-0 z-50 slide-up safe-bottom">
            <div className="bg-card rounded-t-3xl border-t border-border max-w-lg mx-auto">
              <div className="flex justify-center pt-3 pb-2">
                <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
              </div>
              <div className="px-4 pb-6">
                <h3 className="text-lg font-semibold mb-1">Add New Player</h3>
                <p className="text-sm text-muted-foreground mb-4">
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
                  <Button size="icon" variant="ghost" onClick={() => setIsAddingPlayer(false)} className="h-12 w-12">
                    <X size={20} />
                  </Button>
                  <Button size="icon" onClick={handleAddPlayer} disabled={!newPlayerName.trim()} className="h-12 w-12">
                    <Check size={20} />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-3 text-center">
                  {currentSession.players.length}/6 players added
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* FAB */}
      {currentSession.players.length < 6 && (
        <FloatingActionButton
          onClick={() => setIsAddingPlayer(true)}
          icon={<UserPlus size={24} />}
          extended={currentSession.players.length === 0}
          label={currentSession.players.length === 0 ? "Add Player" : undefined}
        />
      )}
    </div>
  )
}
