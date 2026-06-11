'use client'

import React, { createContext, useCallback, useContext, useState } from 'react'
import type { Card } from '../../compat/types'
import type { SimpleCard } from '../../types'

type CurrentCardContextValue = {
  currentCard: Card | null | undefined
  setCurrentCard: (currentCard: Card | null | undefined) => void
  selectSimpleCard: (simpleCard: SimpleCard) => Promise<void>
}

const CurrentCardContext = createContext<CurrentCardContextValue | undefined>(undefined)

export const CurrentCardProvider = ({
  currentCard: initialCurrentCard,
  onCardChange,
  children,
}: {
  currentCard: Card | null | undefined
  /** Optional callback fired when a new card is selected from within the widget */
  onCardChange?: (slug: string) => void
  children: React.ReactNode
}) => {
  const [currentCard, setCurrentCard] = useState<Card | null | undefined>(initialCurrentCard)

  const selectSimpleCard = useCallback(
    async (simpleCard: SimpleCard) => {
      const slug = simpleCard.slug
      if (!slug) return
      onCardChange?.(slug)
    },
    [onCardChange],
  )

  return (
    <CurrentCardContext.Provider value={{ currentCard, setCurrentCard, selectSimpleCard }}>
      {children}
    </CurrentCardContext.Provider>
  )
}

export const useCurrentCard = (): CurrentCardContextValue => {
  const ctx = useContext(CurrentCardContext)
  if (!ctx) {
    throw new Error('useCurrentCard must be used within CurrentCardProvider')
  }
  return ctx
}
