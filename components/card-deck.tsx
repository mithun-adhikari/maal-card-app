"use client"

import { PlayingCard } from "./playing-card"
import type { Card, CardAnalysis, Suit } from "@/lib/types"
import { generateDeck, getCardKey, SUIT_CONFIG } from "@/lib/types"

interface CardDeckProps {
  cardAnalysis: Map<string, CardAnalysis>
  selectedCard: Card | null
  onCardSelect: (card: Card) => void
  showProbability?: boolean
  disabledCards?: Set<string>
}

const suits: Suit[] = ["HEARTS", "DIAMONDS", "CLUBS", "SPADES"]

export function CardDeck({
  cardAnalysis,
  selectedCard,
  onCardSelect,
  showProbability = true,
  disabledCards = new Set(),
}: CardDeckProps) {
  const deck = generateDeck()
  const cardsBySuit = suits.map((suit) => ({
    suit,
    cards: deck.filter((card) => card.suit === suit),
    config: SUIT_CONFIG[suit],
  }))

  return (
    <div className="space-y-4">
      {cardsBySuit.map(({ suit, cards, config }) => (
        <div key={suit} className="space-y-2">
          {/* Suit header */}
          <div className="flex items-center gap-2 px-1">
            <span className="text-lg" style={{ color: config.color === "#1f2937" ? "#fafafa" : config.color }}>
              {config.symbol}
            </span>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{config.name}</span>
          </div>

          {/* Cards grid */}
          <div className="flex flex-wrap gap-1.5">
            {cards.map((card) => {
              const key = getCardKey(card)
              const analysis = cardAnalysis.get(key)
              const isSelected = selectedCard?.suit === card.suit && selectedCard?.value === card.value
              const isDisabledForPlayer = disabledCards.has(key)

              return (
                <PlayingCard
                  key={key}
                  card={card}
                  probability={analysis?.probability || "POSSIBLE"}
                  isSelected={isSelected}
                  onPress={onCardSelect}
                  showProbability={showProbability}
                  size="medium"
                  disabled={isDisabledForPlayer}
                />
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
