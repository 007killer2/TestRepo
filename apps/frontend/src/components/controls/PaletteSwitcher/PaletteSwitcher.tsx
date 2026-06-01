import styles from "./PaletteSwitcher.module.scss";
import {ThemeMode, ThemePalette, useTheme} from "@frontend/context";
import {flushSync} from "react-dom";
import {useRef} from "react";
import {CustomButton} from "@frontend/components/inputs";

interface PaletteOption {
    id:       ThemePalette
    name:     string
    swatches: [string, string, string]
    default?: boolean
}

const PALETTES: PaletteOption[] = [
    {
        id:       'default',
        name:     'Default',
        swatches: ['#5b7cfd', '#34d399', '#f87171'],
        default:  true,
    },
    {
        id:       'purple',
        name:     'Purple',
        swatches: ['#9b84ee', '#c084fc', '#a78bfa'],
    },
    {
        id:       'ocean',
        name:     'Ocean',
        swatches: ['#0ea5e9', '#2dd4bf', '#38bdf8'],
    },
    {
        id:       'rose',
        name:     'Rose',
        swatches: ['#f43f5e', '#fb923c', '#fb7185'],
    },
]

// @ts-ignore
interface DocumentWithViewTransition extends Document {
    startViewTransition: (cb: () => void) => {
        ready:              Promise<void>
        finished:           Promise<void>
        updateCallbackDone: Promise<void>
    }
}


export const PaletteSwitcher = () => {
    const { palette, setPalette } = useTheme();
    const rowRefs = useRef<Map<ThemePalette, HTMLButtonElement>>(new Map())

    const handleSelect = (id: ThemePalette) => {
        if (id === palette) return

        const doc = document as DocumentWithViewTransition
        const btn = rowRefs.current.get(id)

        if (
            !btn ||
            !doc.startViewTransition ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setPalette(id)
            return
        }

        const transition = doc.startViewTransition(() => {
            flushSync(() => setPalette(id))
        })

        transition.ready.then(() => {
            const { top, left, width, height } = btn.getBoundingClientRect()
            const x = left + width / 2
            const y = top + height / 2
            const maxRadius = Math.hypot(
                Math.max(left, window.innerWidth - left),
                Math.max(top, window.innerHeight - top),
            )
            document.documentElement.animate(
                {
                    clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${maxRadius}px at ${x}px ${y}px)`,
                    ],
                },
                { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
            )
        }).catch(() => {})
    }

    return (
        <div className={styles.list}>
            {PALETTES.map((p) => (
                <CustomButton
                    key={p.id}
                    className={`${styles.row} ${palette === p.id ? styles.active : ''}`}
                    onClick={() => handleSelect(p.id)}
                    type="button"
                    ref={(el) => {
                        if (el) rowRefs.current.set(p.id, el)
                        else rowRefs.current.delete(p.id)
                    }}
                >
                    <div className={styles.radio}>
                        {palette === p.id && <div className={styles.radioDot} />}
                    </div>

                    <div className={styles.swatches}>
                        {p.swatches.map((color) => (
                            <div
                                key={color}
                                className={styles.swatch}
                                style={{ background: color }}
                            />
                        ))}
                    </div>

                    <span className={styles.name}>{p.name}</span>

                    {p.default && (
                        <span className={styles.badge}>default</span>
                    )}
                </CustomButton>
            ))}
        </div>
    )
}
