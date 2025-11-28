"use client"

import { useGameStore } from "@/lib/game-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Volume2, Vibrate, Moon, Sun, Trash2, HelpCircle, Info, ExternalLink } from "lucide-react"
import { useState, useEffect } from "react"
import { useTheme } from "next-themes"

export function SettingsScreen() {
  const { soundEnabled, hapticEnabled, setSoundEnabled, setHapticEnabled, resetGame, currentSession } = useGameStore()

  const [showTutorial, setShowTutorial] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted ? resolvedTheme === "dark" : true

  return (
    <div className="px-4 pb-24 space-y-4">
      {/* Preferences */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Volume2 size={20} className="text-muted-foreground" />
              <div>
                <p className="font-medium text-sm">Sound Effects</p>
                <p className="text-xs text-muted-foreground">Play sounds on actions</p>
              </div>
            </div>
            <Switch checked={soundEnabled} onCheckedChange={setSoundEnabled} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Vibrate size={20} className="text-muted-foreground" />
              <div>
                <p className="font-medium text-sm">Haptic Feedback</p>
                <p className="text-xs text-muted-foreground">Vibrate on interactions</p>
              </div>
            </div>
            <Switch checked={hapticEnabled} onCheckedChange={setHapticEnabled} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isDark ? (
                <Moon size={20} className="text-muted-foreground" />
              ) : (
                <Sun size={20} className="text-muted-foreground" />
              )}
              <div>
                <p className="font-medium text-sm">Dark Theme</p>
                <p className="text-xs text-muted-foreground">Use dark appearance</p>
              </div>
            </div>
            <Switch checked={isDark} onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")} />
          </div>
        </CardContent>
      </Card>

      {/* Game Data */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Game Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentSession && (
            <div className="p-3 rounded-lg bg-secondary">
              <p className="text-sm font-medium">Current Session</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <p>Players: {currentSession.players.length}</p>
                <p>Actions: {currentSession.actions.length}</p>
                <p>Started: {new Date(currentSession.startTime).toLocaleDateString()}</p>
                <p>Status: {currentSession.isActive ? "Active" : "Ended"}</p>
              </div>
            </div>
          )}

          <Button variant="destructive" className="w-full" onClick={() => setShowResetConfirm(true)}>
            <Trash2 size={16} className="mr-2" />
            Reset All Data
          </Button>
        </CardContent>
      </Card>

      {/* Help */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Help & Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <button
            onClick={() => setShowTutorial(true)}
            className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-secondary transition-colors"
          >
            <div className="flex items-center gap-3">
              <HelpCircle size={20} className="text-muted-foreground" />
              <span className="text-sm">How to Use</span>
            </div>
            <ExternalLink size={16} className="text-muted-foreground" />
          </button>

          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
            <div className="flex items-center gap-3">
              <Info size={20} className="text-muted-foreground" />
              <span className="text-sm">Version 1.0.0</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reset confirmation modal */}
      {showResetConfirm && (
        <>
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setShowResetConfirm(false)} />
          <div className="fixed bottom-0 left-0 right-0 z-50 slide-up safe-bottom">
            <div className="bg-card rounded-t-3xl border-t border-border max-w-lg mx-auto">
              <div className="flex justify-center pt-3 pb-2">
                <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
              </div>
              <div className="px-4 pb-6 text-center">
                <Trash2 size={48} className="mx-auto mb-4 text-destructive" />
                <h3 className="text-lg font-semibold mb-2">Reset All Data?</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  This will delete your current game session and all saved data. This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => setShowResetConfirm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => {
                      resetGame()
                      setShowResetConfirm(false)
                    }}
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Tutorial modal */}
      {showTutorial && (
        <>
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setShowTutorial(false)} />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-lg mx-auto">
            <div className="bg-card rounded-2xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">How to Use Maal Guess</h3>
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="font-medium text-primary mb-1">1. Add Players</h4>
                  <p className="text-muted-foreground">Go to Players tab and add 2-6 players in your game.</p>
                </div>
                <div>
                  <h4 className="font-medium text-primary mb-1">2. Mark Maal Knowers</h4>
                  <p className="text-muted-foreground">Tap the eye icon on players who have seen the Maal card.</p>
                </div>
                <div>
                  <h4 className="font-medium text-primary mb-1">3. Track Actions</h4>
                  <p className="text-muted-foreground">
                    When a Maal-knowing player discards or picks a card, record it in the Track tab.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-primary mb-1">4. View Analysis</h4>
                  <p className="text-muted-foreground">
                    Check the Analysis tab to see which cards are likely to be Maal and which are eliminated.
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  <h4 className="font-medium text-accent mb-1">Deduction Rules</h4>
                  <ul className="text-muted-foreground list-disc list-inside space-y-1">
                    <li>Discarded card value eliminates all suits of that value</li>
                    <li>Adjacent cards in same suit are also eliminated</li>
                    <li>Picked cards boost probability for that card family</li>
                  </ul>
                </div>
              </div>
              <Button className="w-full mt-6" onClick={() => setShowTutorial(false)}>
                Got it!
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
