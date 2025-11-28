"use client"

import { useState } from "react"
import { useGameStore } from "@/lib/game-store"
import { PlayingCard } from "@/components/playing-card"
import { CandidateCard } from "@/components/candidate-card"
import { SuitAnalysisGrid } from "@/components/suit-analysis-grid"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, TrendingUp, LayoutGrid, List, Target, XCircle, Filter } from "lucide-react"
import { getCardKey, PROBABILITY_CONFIG, type CardProbability, type Suit } from "@/lib/types"
import { cn } from "@/lib/utils"

type ViewMode = "candidates" | "grid"
type FilterMode = "all" | "likely" | "eliminated"

export function AnalysisScreen() {
  const { currentSession, cardAnalysis, createNewGame } = useGameStore()
  const [viewMode, setViewMode] = useState<ViewMode>("candidates")
  const [filterMode, setFilterMode] = useState<FilterMode>("all")

  if (!currentSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <AlertCircle size={48} className="text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold mb-2">No Active Game</h2>
        <p className="text-muted-foreground mb-6">Start a new game to see analysis</p>
        <Button onClick={createNewGame}>Start New Game</Button>
      </div>
    )
  }

  // Sort cards by probability score
  const sortedAnalysis = Array.from(cardAnalysis.values()).sort((a, b) => b.score - a.score)

  // Filter by mode
  const filteredAnalysis = sortedAnalysis.filter((a) => {
    if (filterMode === "likely") {
      return a.probability === "LIKELY" || a.probability === "VERY_LIKELY"
    }
    if (filterMode === "eliminated") {
      return a.probability === "IMPOSSIBLE"
    }
    return true
  })

  // Get top candidates (score > 50 and not eliminated)
  const topCandidates = sortedAnalysis.filter((a) => a.probability !== "IMPOSSIBLE" && a.score >= 50).slice(0, 5)

  // Get eliminated cards
  const eliminatedCards = sortedAnalysis.filter((a) => a.probability === "IMPOSSIBLE")

  // Get likely cards
  const likelyCards = sortedAnalysis.filter((a) => a.probability === "LIKELY" || a.probability === "VERY_LIKELY")

  // Group by suit for grid view
  const suits: Suit[] = ["HEARTS", "DIAMONDS", "CLUBS", "SPADES"]

  // Calculate overall progress
  const totalCards = 52
  const eliminatedPercentage = Math.round((eliminatedCards.length / totalCards) * 100)

  return (
    <div className="px-4 pb-24 space-y-4">
      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-2">
        <Card
          className={cn(
            "border-none cursor-pointer transition-all",
            filterMode === "likely" ? "bg-accent/20 ring-1 ring-accent" : "bg-accent/10",
          )}
          onClick={() => setFilterMode(filterMode === "likely" ? "all" : "likely")}
        >
          <CardContent className="p-3 text-center">
            <Target size={18} className="mx-auto mb-1 text-accent" />
            <p className="text-xl font-bold">{likelyCards.length}</p>
            <p className="text-[10px] text-muted-foreground">Likely</p>
          </CardContent>
        </Card>
        <Card className="bg-secondary border-none">
          <CardContent className="p-3 text-center">
            <TrendingUp size={18} className="mx-auto mb-1 text-primary" />
            <p className="text-xl font-bold">{52 - eliminatedCards.length}</p>
            <p className="text-[10px] text-muted-foreground">Possible</p>
          </CardContent>
        </Card>
        <Card
          className={cn(
            "border-none cursor-pointer transition-all",
            filterMode === "eliminated" ? "bg-destructive/20 ring-1 ring-destructive" : "bg-destructive/10",
          )}
          onClick={() => setFilterMode(filterMode === "eliminated" ? "all" : "eliminated")}
        >
          <CardContent className="p-3 text-center">
            <XCircle size={18} className="mx-auto mb-1 text-destructive" />
            <p className="text-xl font-bold">{eliminatedCards.length}</p>
            <p className="text-[10px] text-muted-foreground">Eliminated</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress bar */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Deduction Progress</span>
            <span className="text-sm text-muted-foreground">{eliminatedPercentage}% eliminated</span>
          </div>
          <div className="h-3 bg-secondary rounded-full overflow-hidden flex">
            <div
              className="h-full bg-destructive transition-all duration-500"
              style={{ width: `${eliminatedPercentage}%` }}
            />
            <div
              className="h-full bg-accent transition-all duration-500"
              style={{ width: `${(likelyCards.length / totalCards) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-destructive" />
              Eliminated
            </span>
            <span className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-accent" />
              Likely
            </span>
            <span className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-secondary" />
              Possible
            </span>
          </div>
        </CardContent>
      </Card>

      {/* View toggle */}
      <div className="flex items-center gap-2">
        <div className="flex-1 flex bg-secondary rounded-lg p-1">
          <button
            onClick={() => setViewMode("candidates")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              viewMode === "candidates" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            <List size={16} />
            Candidates
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              viewMode === "grid" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            <LayoutGrid size={16} />
            Grid
          </button>
        </div>

        {filterMode !== "all" && (
          <Button variant="outline" size="sm" onClick={() => setFilterMode("all")} className="gap-1">
            <Filter size={14} />
            Clear
          </Button>
        )}
      </div>

      {/* Candidates view */}
      {viewMode === "candidates" && (
        <div className="space-y-4">
          {/* Top candidates */}
          {filterMode !== "eliminated" && topCandidates.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-accent flex items-center gap-2">
                <Target size={14} />
                Top Maal Candidates
              </h3>
              <div className="space-y-2">
                {topCandidates.map((analysis, index) => (
                  <CandidateCard key={getCardKey(analysis.card)} analysis={analysis} rank={index + 1} />
                ))}
              </div>
            </div>
          )}

          {/* No candidates message */}
          {filterMode !== "eliminated" && topCandidates.length === 0 && (
            <Card className="bg-card border-border border-dashed">
              <CardContent className="p-6 text-center">
                <Target size={32} className="mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">
                  No strong candidates yet. Track more player actions to narrow down possibilities.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Eliminated cards */}
          {filterMode !== "likely" && eliminatedCards.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-destructive flex items-center gap-2">
                <XCircle size={14} />
                Eliminated Cards ({eliminatedCards.length})
              </h3>
              <Card className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {eliminatedCards.slice(0, 20).map((analysis) => (
                      <PlayingCard
                        key={getCardKey(analysis.card)}
                        card={analysis.card}
                        probability="IMPOSSIBLE"
                        size="small"
                        showProbability={false}
                      />
                    ))}
                    {eliminatedCards.length > 20 && (
                      <div className="h-12 w-9 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                        <span className="text-xs text-destructive font-medium">+{eliminatedCards.length - 20}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Grid view */}
      {viewMode === "grid" && (
        <div className="space-y-3">
          {suits.map((suit) => {
            const suitCards = filteredAnalysis.filter((a) => a.card.suit === suit)
            if (suitCards.length === 0) return null
            return <SuitAnalysisGrid key={suit} suitAnalysis={suitCards} suit={suit} />
          })}
        </div>
      )}

      {/* Legend */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Probability Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {(
              Object.entries(PROBABILITY_CONFIG) as [CardProbability, (typeof PROBABILITY_CONFIG)[CardProbability]][]
            ).map(([prob, config]) => (
              <div key={prob} className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: config.color }} />
                <span className="text-xs text-muted-foreground">{config.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
