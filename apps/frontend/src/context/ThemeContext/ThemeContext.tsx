import React, {createContext, type FC, useContext, useEffect, useState} from "react";
import {ThemeContextType, ThemeMode, ThemePalette} from "@frontend/context/types";


export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const getSystemMode = (): 'light' | 'dark' =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark' : 'light'

export const ThemeProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
    const [mode, setMode] = useState<ThemeMode>(
        () => (localStorage.getItem('theme-mode') as ThemeMode) || 'auto'
    )
    const [palette, setPalette] = useState<ThemePalette>(
        () => (localStorage.getItem('theme-palette') as ThemePalette) || 'default'
    )
    const [systemMode, setSystemMode] = useState<'light' | 'dark'>(getSystemMode)

    const appliedMode = mode === 'auto' ? systemMode : mode

    useEffect(() => {
        localStorage.setItem('theme-mode', mode)
        document.documentElement.setAttribute('data-mode', appliedMode)
    }, [mode, appliedMode])

    useEffect(() => {
        localStorage.setItem('theme-palette', palette)
        document.documentElement.setAttribute('data-palette', palette)
    }, [palette])

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)')
        const handler = () => setSystemMode(getSystemMode())
        media.addEventListener('change', handler)
        return () => media.removeEventListener('change', handler)
    }, [])

    return (
        <ThemeContext.Provider value={{ mode, palette, appliedMode, setMode, setPalette }}>
            {children}
        </ThemeContext.Provider>
    )
}

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};