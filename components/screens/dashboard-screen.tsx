"use client"

import { useGameStore } from "@/lib/game-store"
import { PlayingCard } from "@/components/playing-card"
import { PlayerChip } from "@/components/player-chip"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, Users, Layers, TrendingUp, BarChart3 } from "lucide-react"
import { getCardKey, VALUE_NAMES, SUIT_CONFIG } from "@/lib/types"
import type { TabType } from "@/components/bottom-navigation"

interface DashboardScreenProps {
  onNavigate: (tab: TabType) => void
}

export function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  const { currentSession, cardAnalysis, createNewGame } = useGameStore()

  // Get top 3 most likely candidates
  const topCandidates = Array.from(cardAnalysis.values())
    .filter((a) => a.probability !== "IMPOSSIBLE")
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  // Get eliminated count
  const eliminatedCount = Array.from(cardAnalysis.values()).filter((a) => a.probability === "IMPOSSIBLE").length

  // Get recent actions
  const recentActions = currentSession?.actions.slice(-5).reverse() || []

  if (!currentSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="h-20 w-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-6">
          <Layers size={40} className="text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Welcome to Maal Guess</h2>
        <p className="text-muted-foreground mb-8 max-w-xs">
          Track opponent actions and deduce the Maal card in your marriage game
        </p>
        <Button onClick={createNewGame} size="lg" className="gap-2">
          <Play size={20} />
          Start New Game
        </Button>
      </div>
    )
  }

  const maalKnowers = currentSession.players.filter((p) => p.hasSeenMaal)

  return (
    <div className="px-4 pb-24 space-y-4">
      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-secondary border-none">
          <CardContent className="p-3 text-center">
            <Users size={20} className="mx-auto mb-1 text-primary" />
            <p className="text-2xl font-bold">{currentSession.players.length}</p>
            <p className="text-[10px] text-muted-foreground uppercase">Players</p>
          </CardContent>
        </Card>
        <Card className="bg-secondary border-none">
          <CardContent className="p-3 text-center">
            <Layers size={20} className="mx-auto mb-1 text-accent" />
            <p className="text-2xl font-bold">{currentSession.actions.length}</p>
            <p className="text-[10px] text-muted-foreground uppercase">Actions</p>
          </CardContent>
        </Card>
        <Card className="bg-secondary border-none">
          <CardContent className="p-3 text-center">
            <TrendingUp size={20} className="mx-auto mb-1 text-destructive" />
            <p className="text-2xl font-bold">{eliminatedCount}</p>
            <p className="text-[10px] text-muted-foreground uppercase">Eliminated</p>
          </CardContent>
        </Card>
      </div>

      {currentSession.actions.length > 0 && (
        <Button onClick={() => onNavigate("analysis")} className="w-full gap-2" variant="outline">
          <BarChart3 size={18} />
          View Full Analysis
        </Button>
      )}

      {/* Players who know Maal */}
      {currentSession.players.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span>Maal Knowers</span>
              <Button variant="ghost" size="sm" onClick={() => onNavigate("players")}>
                Manage
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {maalKnowers.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {maalKnowers.map((player) => (
                  <PlayerChip key={player.id} player={player} compact />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No players have seen the Maal yet</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Top Candidates */}
      {topCandidates.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span>Top Maal Candidates</span>
              <Button variant="ghost" size="sm" onClick={() => onNavigate("analysis")}>
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 justify-center">
              {topCandidates.map((analysis) => (
                <div key={getCardKey(analysis.card)} className="flex flex-col items-center gap-1">
                  <PlayingCard card={analysis.card} probability={analysis.probability} size="large" showProbability />
                  <span className="text-[10px] text-muted-foreground">{analysis.score}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Actions */}
      {recentActions.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span>Recent Actions</span>
              <Button variant="ghost" size="sm" onClick={() => onNavigate("track")}>
                Track More
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentActions.map((action) => {
                const player = currentSession.players.find((p) => p.id === action.playerId)
                const suitConfig = SUIT_CONFIG[action.card.suit]
                const isRed = action.card.suit === "HEARTS" || action.card.suit === "DIAMONDS"

                return (
                  <div key={action.id} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                    <div
                      className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: player?.color || "#666" }}
                    >
                      {player?.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{player?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {action.actionType === "DISCARD" ? "Discarded" : "Picked"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold" style={{ color: isRed ? "#ef4444" : "var(--foreground)" }}>
                        {VALUE_NAMES[action.card.value]}
                      </span>
                      <span style={{ color: isRed ? "#ef4444" : "var(--foreground)" }}>{suitConfig.symbol}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state hint */}
      {currentSession.players.length === 0 && (
        <Card className="bg-card border-border border-dashed">
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground mb-3">Add players to start tracking the game</p>
            <Button variant="outline" onClick={() => onNavigate("players")}>
              <Users size={16} className="mr-2" />
              Add Players
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
