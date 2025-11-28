// Core data types for Maal Card Guess App

export type Suit = "HEARTS" | "DIAMONDS" | "CLUBS" | "SPADES"
export type CardValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13

export interface Card {
  suit: Suit
  value: CardValue
}

export interface Player {
  id: string
  name: string
  hasSeenMaal: boolean
  color: string
  isActive: boolean
}

export interface GameAction {
  id: string
  playerId: string
  card: Card
  actionType: "DISCARD" | "PICK" | "GLOBAL_OVERRIDE"
  timestamp: number
  gameSessionId: string
  isGlobalOverride?: boolean
}

export interface GameSession {
  id: string
  players: Player[]
  actions: GameAction[]
  startTime: number
  isActive: boolean
}

export type CardProbability = "IMPOSSIBLE" | "UNLIKELY" | "POSSIBLE" | "LIKELY" | "VERY_LIKELY"

export interface CardAnalysis {
  card: Card
  probability: CardProbability
  score: number
  reasons: string[]
}

// Player color options
export const PLAYER_COLORS = [
  "#ef4444", // Red
  "#3b82f6", // Blue
  "#22c55e", // Green
  "#f59e0b", // Amber
  "#8b5cf6", // Violet
  "#ec4899", // Pink
  "#06b6d4", // Cyan
  "#f97316", // Orange
]

// Suit symbols and colors
export const SUIT_CONFIG = {
  HEARTS: { symbol: "♥", color: "#ef4444", name: "Hearts" },
  DIAMONDS: { symbol: "♦", color: "#ef4444", name: "Diamonds" },
  CLUBS: { symbol: "♣", color: "#1f2937", name: "Clubs" },
  SPADES: { symbol: "♠", color: "#1f2937", name: "Spades" },
}

// Card value display names
export const VALUE_NAMES: Record<CardValue, string> = {
  1: "A",
  2: "2",
  3: "3",
  4: "4",
  5: "5",
  6: "6",
  7: "7",
  8: "8",
  9: "9",
  10: "10",
  11: "J",
  12: "Q",
  13: "K",
}

// Probability colors for visualization
export const PROBABILITY_CONFIG: Record<CardProbability, { color: string; bgColor: string; label: string }> = {
  IMPOSSIBLE: { color: "#ef4444", bgColor: "bg-red-500/20", label: "Eliminated" },
  UNLIKELY: { color: "#f97316", bgColor: "bg-orange-500/20", label: "Unlikely" },
  POSSIBLE: { color: "#eab308", bgColor: "bg-yellow-500/20", label: "Possible" },
  LIKELY: { color: "#22c55e", bgColor: "bg-green-500/20", label: "Likely" },
  VERY_LIKELY: { color: "#10b981", bgColor: "bg-emerald-400/20", label: "Very Likely" },
}

// Generate all 52 cards
export function generateDeck(): Card[] {
  const suits: Suit[] = ["HEARTS", "DIAMONDS", "CLUBS", "SPADES"]
  const values: CardValue[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
  const deck: Card[] = []

  for (const suit of suits) {
    for (const value of values) {
      deck.push({ suit, value })
    }
  }

  return deck
}

// Card key helper
export function getCardKey(card: Card): string {
  return `${card.suit}-${card.value}`
}

// Parse card key back to card
export function parseCardKey(key: string): Card {
  const [suit, value] = key.split("-")
  return { suit: suit as Suit, value: Number.parseInt(value) as CardValue }
}

export function getCardImagePath(card: Card): string {
  const suitMap: Record<Suit, string> = {
    HEARTS: "heart",
    DIAMONDS: "diamond",
    CLUBS: "club",
    SPADES: "spade",
  }
  return `/cards/${suitMap[card.suit]}_${card.value}.png`
}
