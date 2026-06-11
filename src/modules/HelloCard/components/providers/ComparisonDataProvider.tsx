'use client'

import React, { createContext, useContext } from 'react'
import type { ComparisonCardData } from '../../utilities/getComparisonCards'

type ComparisonDataContextValue = {
  comparisonCards: ComparisonCardData[]
}

const ComparisonDataContext = createContext<ComparisonDataContextValue | undefined>(undefined)

export const ComparisonDataProvider = ({
  comparisonCards,
  children,
}: {
  comparisonCards: ComparisonCardData[]
  children: React.ReactNode
}) => {
  return (
    <ComparisonDataContext.Provider value={{ comparisonCards }}>
      {children}
    </ComparisonDataContext.Provider>
  )
}

export const useComparisonData = (): ComparisonDataContextValue => {
  const ctx = useContext(ComparisonDataContext)
  if (!ctx) throw new Error('useComparisonData must be used within ComparisonDataProvider')
  return ctx
}
