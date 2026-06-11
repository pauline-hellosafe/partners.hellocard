'use client'
import React, { createContext, useContext } from 'react'
import { HellocardAppSetting } from '../../compat/types'

type HelloCardAppSettingsContextValue = {
    helloCardAppSettings: HellocardAppSetting
}

const HelloCardAppSettingsContext = createContext<HelloCardAppSettingsContextValue | undefined>(undefined)

export const HelloCardAppSettingsProvider = ({
    helloCardAppSettings,
    children,
}: {
    helloCardAppSettings: HellocardAppSetting
    children: React.ReactNode
}) => {
    return (
        <HelloCardAppSettingsContext.Provider value={{ helloCardAppSettings }}>
            {children}
        </HelloCardAppSettingsContext.Provider>
    )
}

export const useHelloCardAppSettings = (): HellocardAppSetting => {
    const ctx = useContext(HelloCardAppSettingsContext)
    if (!ctx) {
        throw new Error('useHelloCardAppSettings must be used within HelloCardAppSettingsProvider')
    }
    return ctx.helloCardAppSettings
}
