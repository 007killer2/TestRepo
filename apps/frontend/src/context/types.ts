import React, {type Dispatch, type ReactNode, type SetStateAction} from "react";

import type {EnumCurrency} from "@repo/shared";

export type ClearType = "currentImage" | "images" | "all";

export interface IImage {
    blob: Blob;
    url: string;
    _id?: string;
}

export type IImageProvider = {
    images: IImage[];
    currentImage: IImage | null;
    addImageForEditing: (blob: Blob) => void;
    saveCroppedImage: (blob: Blob) => void;
    addSingleImage: (blob: Blob) => void;
    removeImage: (index: number) => void;
    clearImages: (clearType: ClearType) => void;
    addImageFromUrl: (image: { _id: string; url: string }) => Promise<void>;
};

export type ImageProviderProps = {
    children: ReactNode;
};

export type ThemeMode    = 'light' | 'dark' | 'auto'
export type ThemePalette = 'default' | 'purple' | 'ocean' | 'rose' // расширяй сюда

export interface ThemeContextType {
    mode:        ThemeMode
    palette:     ThemePalette
    appliedMode: 'light' | 'dark'
    setMode:     (mode: ThemeMode) => void
    setPalette:  (palette: ThemePalette) => void
}


export interface ConsoleContextType {
    enableConsole: string;
    setConsole: Dispatch<SetStateAction<string>>;
}

export type ConsoleProviderProps = {
    children: React.ReactNode
}


export interface CurrencyContextType {
    currency: EnumCurrency,
    setCurrency: (currency: EnumCurrency) => void;
    base: EnumCurrency;           // "USD"
    rates: Record<string, number>; // курс относительно base
    convert: (amount: number, from: string, to: string) => number;
}

export type CurrencyProviderProps = {
    children: React.ReactNode
}