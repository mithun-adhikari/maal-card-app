"use client"

import { useState, useEffect } from "react"
import { useGameStore } from "@/lib/game-store"
import { BottomNavigation, type TabType } from "@/components/bottom-navigation"
import { AppHeader } from "@/components/app-header"
import { DashboardScreen } from "@/components/screens/dashboard-screen"
import { PlayersScreen } from "@/components/screens/players-screen"
import { TrackScreen } from "@/components/screens/track-screen"
import { AnalysisScreen } from "@/components/screens/analysis-screen"
import { SettingsScreen } from "@/components/screens/settings-screen"

export default function MaalGuessApp() {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard")
  const {
    currentSession,
    createNewGame,
    resetGameKeepPlayers,
    undoLastAction,
    resetGame,
    runAnalysis,
    isGameInProgress,
  } = useGameStore()

  // Run analysis on mount
  useEffect(() => {
    runAnalysis()
  }, [runAnalysis])

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Maal Guess Analysis",
          text: "Check out my Maal card analysis!",
          url: window.location.href,
        })
      } catch {
        // User cancelled or share failed
      }
    }
  }

  const renderScreen = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardScreen onNavigate={setActiveTab} />
      case "players":
        return <PlayersScreen onNavigate={setActiveTab} />
      case "track":
        return <TrackScreen onNavigate={setActiveTab} />
      case "analysis":
        return <AnalysisScreen />
      case "settings":
        return <SettingsScreen />
      default:
        return <DashboardScreen onNavigate={setActiveTab} />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        activeTab={activeTab}
        onNewGame={createNewGame}
        onNewRound={resetGameKeepPlayers}
        onUndo={undoLastAction}
        onShare={handleShare}
        onReset={resetGame}
        hasActions={(currentSession?.actions.length ?? 0) > 0}
        isGameInProgress={isGameInProgress()}
      />

      <main className="pt-2">{renderScreen()}</main>

      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
