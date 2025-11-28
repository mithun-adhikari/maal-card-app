import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Player, GameAction, GameSession, Card, CardAnalysis, CardProbability, Suit, CardValue } from "./types"
import { generateDeck, getCardKey, PLAYER_COLORS } from "./types"

interface GameState {
  // Current session
  currentSession: GameSession | null

  // UI State
  selectedPlayerId: string | null
  selectedCard: Card | null

  // Analysis results
  cardAnalysis: Map<string, CardAnalysis>

  // Settings
  soundEnabled: boolean
  hapticEnabled: boolean
  theme: "light" | "dark" | "system"

  // Actions
  createNewGame: () => void
  resetGameKeepPlayers: () => void
  endGame: () => void

  // Player management
  addPlayer: (name: string) => void
  removePlayer: (playerId: string) => void
  updatePlayer: (playerId: string, updates: Partial<Player>) => void
  toggleMaalStatus: (playerId: string) => void

  // Card tracking
  recordAction: (playerId: string, card: Card, actionType: "DISCARD" | "PICK") => void
  recordGlobalOverride: (card: Card) => void
  undoLastAction: () => void

  // UI
  setSelectedPlayer: (playerId: string | null) => void
  setSelectedCard: (card: Card | null) => void

  // Analysis
  runAnalysis: () => void

  getPlayerActionedCards: (playerId: string) => Set<string>

  // Settings
  setSoundEnabled: (enabled: boolean) => void
  setHapticEnabled: (enabled: boolean) => void
  setTheme: (theme: "light" | "dark" | "system") => void

  // Reset
  resetGame: () => void

  isGameInProgress: () => boolean
}

const generateId = () => Math.random().toString(36).substring(2, 15)

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      currentSession: null,
      selectedPlayerId: null,
      selectedCard: null,
      cardAnalysis: new Map(),
      soundEnabled: true,
      hapticEnabled: true,
      theme: "dark",

      createNewGame: () => {
        const newSession: GameSession = {
          id: generateId(),
          players: [],
          actions: [],
          startTime: Date.now(),
          isActive: true,
        }
        set({ currentSession: newSession, cardAnalysis: new Map(), selectedPlayerId: null, selectedCard: null })
      },

      resetGameKeepPlayers: () => {
        set((state) => {
          if (!state.currentSession) return state
          // Keep players but reset their maal status
          const resetPlayers = state.currentSession.players.map((p) => ({
            ...p,
            hasSeenMaal: false,
          }))
          return {
            currentSession: {
              id: generateId(),
              players: resetPlayers,
              actions: [],
              startTime: Date.now(),
              isActive: true,
            },
            cardAnalysis: new Map(),
            selectedPlayerId: null,
            selectedCard: null,
          }
        })
      },

      endGame: () => {
        set((state) => ({
          currentSession: state.currentSession ? { ...state.currentSession, isActive: false } : null,
        }))
      },

      addPlayer: (name: string) => {
        set((state) => {
          if (!state.currentSession) return state
          const existingColors = state.currentSession.players.map((p) => p.color)
          // Find first available color that isn't already used
          const availableColor =
            PLAYER_COLORS.find((c) => !existingColors.includes(c)) ||
            PLAYER_COLORS[state.currentSession.players.length % PLAYER_COLORS.length]

          const newPlayer: Player = {
            id: generateId(),
            name,
            hasSeenMaal: false,
            color: availableColor,
            isActive: true,
          }

          return {
            currentSession: {
              ...state.currentSession,
              players: [...state.currentSession.players, newPlayer],
            },
          }
        })
      },

      removePlayer: (playerId: string) => {
        set((state) => {
          if (!state.currentSession) return state
          return {
            currentSession: {
              ...state.currentSession,
              players: state.currentSession.players.filter((p) => p.id !== playerId),
              actions: state.currentSession.actions.filter((a) => a.playerId !== playerId),
            },
            selectedPlayerId: state.selectedPlayerId === playerId ? null : state.selectedPlayerId,
          }
        })
        get().runAnalysis()
      },

      updatePlayer: (playerId: string, updates: Partial<Player>) => {
        set((state) => {
          if (!state.currentSession) return state
          return {
            currentSession: {
              ...state.currentSession,
              players: state.currentSession.players.map((p) => (p.id === playerId ? { ...p, ...updates } : p)),
            },
          }
        })
        get().runAnalysis()
      },

      toggleMaalStatus: (playerId: string) => {
        set((state) => {
          if (!state.currentSession) return state
          return {
            currentSession: {
              ...state.currentSession,
              players: state.currentSession.players.map((p) =>
                p.id === playerId ? { ...p, hasSeenMaal: !p.hasSeenMaal } : p,
              ),
            },
          }
        })
        get().runAnalysis()
      },

      recordAction: (playerId: string, card: Card, actionType: "DISCARD" | "PICK") => {
        set((state) => {
          if (!state.currentSession) return state
          const newAction: GameAction = {
            id: generateId(),
            playerId,
            card,
            actionType,
            timestamp: Date.now(),
            gameSessionId: state.currentSession.id,
          }
          return {
            currentSession: {
              ...state.currentSession,
              actions: [...state.currentSession.actions, newAction],
            },
            selectedCard: null,
          }
        })
        get().runAnalysis()
      },

      recordGlobalOverride: (card: Card) => {
        set((state) => {
          if (!state.currentSession) return state
          const newAction: GameAction = {
            id: generateId(),
            playerId: "SYSTEM",
            card,
            actionType: "GLOBAL_OVERRIDE",
            timestamp: Date.now(),
            gameSessionId: state.currentSession.id,
            isGlobalOverride: true,
          }
          return {
            currentSession: {
              ...state.currentSession,
              actions: [...state.currentSession.actions, newAction],
            },
            selectedCard: null,
          }
        })
        get().runAnalysis()
      },

      undoLastAction: () => {
        set((state) => {
          if (!state.currentSession || state.currentSession.actions.length === 0) return state
          return {
            currentSession: {
              ...state.currentSession,
              actions: state.currentSession.actions.slice(0, -1),
            },
          }
        })
        get().runAnalysis()
      },

      setSelectedPlayer: (playerId: string | null) => {
        set({ selectedPlayerId: playerId })
      },

      setSelectedCard: (card: Card | null) => {
        set({ selectedCard: card })
      },

      runAnalysis: () => {
        const state = get()
        if (!state.currentSession) return

        const analysis = analyzeMaalProbabilities(state.currentSession.actions, state.currentSession.players)
        set({ cardAnalysis: analysis })
      },

      getPlayerActionedCards: (playerId: string) => {
        const state = get()
        if (!state.currentSession) return new Set<string>()

        const playerActions = state.currentSession.actions.filter((a) => a.playerId === playerId)
        return new Set(playerActions.map((a) => getCardKey(a.card)))
      },

      setSoundEnabled: (enabled: boolean) => {
        set({ soundEnabled: enabled })
      },

      setHapticEnabled: (enabled: boolean) => {
        set({ hapticEnabled: enabled })
      },

      setTheme: (theme: "light" | "dark" | "system") => {
        set({ theme })
      },

      resetGame: () => {
        set({
          currentSession: null,
          selectedPlayerId: null,
          selectedCard: null,
          cardAnalysis: new Map(),
        })
      },

      isGameInProgress: () => {
        const state = get()
        if (!state.currentSession) return false
        return state.currentSession.players.length > 0 || state.currentSession.actions.length > 0
      },
    }),
    {
      name: "maal-game-storage",
      partialize: (state) => ({
        currentSession: state.currentSession,
        soundEnabled: state.soundEnabled,
        hapticEnabled: state.hapticEnabled,
        theme: state.theme,
      }),
    },
  ),
)

// Maal Analysis Engine
function analyzeMaalProbabilities(actions: GameAction[], players: Player[]): Map<string, CardAnalysis> {
  const deck = generateDeck()
  const analysisMap = new Map<string, CardAnalysis>()
  const absoluteEliminations = new Set<string>()
  const probabilityScores = new Map<string, number>()
  const reasons = new Map<string, string[]>()

  // Initialize all cards with base score of 50
  deck.forEach((card) => {
    const key = getCardKey(card)
    probabilityScores.set(key, 50)
    reasons.set(key, [])
  })

  // Get players who know Maal and who don't
  const maalKnowers = players.filter((p) => p.hasSeenMaal && p.isActive)
  const nonMaalKnowers = players.filter((p) => !p.hasSeenMaal && p.isActive)
  const maalKnowerIds = new Set(maalKnowers.map((p) => p.id))
  const nonMaalKnowerIds = new Set(nonMaalKnowers.map((p) => p.id))

  // Track discards by non-Maal knowers for 3x rule
  const nonMaalKnowerDiscardCount = new Map<string, number>()

  // Process global overrides first (tunnela) - only eliminates that specific card
  actions
    .filter((action) => action.isGlobalOverride || action.actionType === "GLOBAL_OVERRIDE")
    .forEach((action) => {
      const key = getCardKey(action.card)
      absoluteEliminations.add(key)
      const existingReasons = reasons.get(key) || []
      existingReasons.push(`Tunnela shown - card confirmed not Maal`)
      reasons.set(key, existingReasons)
    })

  // Process discards from non-Maal knowers (count for 3x rule)
  actions
    .filter((action) => nonMaalKnowerIds.has(action.playerId) && action.actionType === "DISCARD")
    .forEach((action) => {
      const key = getCardKey(action.card)
      const count = (nonMaalKnowerDiscardCount.get(key) || 0) + 1
      nonMaalKnowerDiscardCount.set(key, count)
    })

  // Check 3x discard rule - if same card discarded 3 times by non-Maal knowers, eliminate it
  nonMaalKnowerDiscardCount.forEach((count, cardKey) => {
    if (count >= 3) {
      absoluteEliminations.add(cardKey)
      const existingReasons = reasons.get(cardKey) || []
      existingReasons.push(`Discarded ${count} times - confirmed not Maal`)
      reasons.set(cardKey, existingReasons)
    }
  })

  // Process actions from Maal knowers
  const maalKnowerActions = actions.filter((action) => maalKnowerIds.has(action.playerId))

  // Process discards first (absolute eliminations)
  maalKnowerActions
    .filter((action) => action.actionType === "DISCARD")
    .forEach((action) => {
      const card = action.card
      const player = players.find((p) => p.id === action.playerId)
      const playerName = player?.name || "Player"

      // Rule 1: Eliminate all cards with same value across all suits
      const suits: Suit[] = ["HEARTS", "DIAMONDS", "CLUBS", "SPADES"]
      suits.forEach((suit) => {
        const key = getCardKey({ suit, value: card.value })
        absoluteEliminations.add(key)
        const existingReasons = reasons.get(key) || []
        existingReasons.push(`${playerName} discarded ${card.value} - all ${card.value}s eliminated`)
        reasons.set(key, existingReasons)
      })

      // Rule 2: Eliminate adjacent cards in same suit
      const adjacentValues: CardValue[] = []
      if (card.value > 1) adjacentValues.push((card.value - 1) as CardValue)
      if (card.value < 13) adjacentValues.push((card.value + 1) as CardValue)

      adjacentValues.forEach((adjValue) => {
        const key = getCardKey({ suit: card.suit, value: adjValue })
        absoluteEliminations.add(key)
        const existingReasons = reasons.get(key) || []
        existingReasons.push(`Adjacent to ${playerName}'s discard (${card.value}${card.suit[0]})`)
        reasons.set(key, existingReasons)
      })
    })

  // Process picks (boost probability but can't override eliminations)
  maalKnowerActions
    .filter((action) => action.actionType === "PICK")
    .forEach((action) => {
      const card = action.card
      const key = getCardKey(card)
      const player = players.find((p) => p.id === action.playerId)
      const playerName = player?.name || "Player"

      // Only boost if not eliminated
      if (!absoluteEliminations.has(key)) {
        const currentScore = probabilityScores.get(key) || 50
        probabilityScores.set(key, Math.min(100, currentScore + 30))
        const existingReasons = reasons.get(key) || []
        existingReasons.push(`${playerName} picked this card`)
        reasons.set(key, existingReasons)
      }

      // Boost adjacent cards if not eliminated
      const adjacentValues: CardValue[] = []
      if (card.value > 1) adjacentValues.push((card.value - 1) as CardValue)
      if (card.value < 13) adjacentValues.push((card.value + 1) as CardValue)

      adjacentValues.forEach((adjValue) => {
        const adjKey = getCardKey({ suit: card.suit, value: adjValue })
        if (!absoluteEliminations.has(adjKey)) {
          const currentScore = probabilityScores.get(adjKey) || 50
          probabilityScores.set(adjKey, Math.min(100, currentScore + 20))
          const existingReasons = reasons.get(adjKey) || []
          existingReasons.push(`Adjacent to ${playerName}'s pick`)
          reasons.set(adjKey, existingReasons)
        }
      })
    })

  // Convert to final analysis
  deck.forEach((card) => {
    const key = getCardKey(card)
    const score = absoluteEliminations.has(key) ? 0 : probabilityScores.get(key) || 50
    const cardReasons = reasons.get(key) || []

    let probability: CardProbability
    if (score === 0) {
      probability = "IMPOSSIBLE"
    } else if (score < 30) {
      probability = "UNLIKELY"
    } else if (score < 60) {
      probability = "POSSIBLE"
    } else if (score < 80) {
      probability = "LIKELY"
    } else {
      probability = "VERY_LIKELY"
    }

    analysisMap.set(key, {
      card,
      probability,
      score,
      reasons: cardReasons,
    })
  })

  return analysisMap
}
