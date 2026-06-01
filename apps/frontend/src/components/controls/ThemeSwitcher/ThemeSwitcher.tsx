import styles from "./ThemeSwitcher.module.scss";
import {useRef} from "react";
import {flushSync} from "react-dom";
import {ThemeMode, ThemePalette, useTheme} from "@frontend/context";
import {CustomButton} from "@frontend/components/inputs";

type ThemeSwitcherProps = {
    //setTheme: Dispatch<SetStateAction<Theme>>;
}

interface ThemeOption {
    id:       ThemeMode
    name:     string
    icon: string
    default?: boolean
}


const THEMES: ThemeOption[] = [
    {
        id:       'light',
        name:     'Light',
        icon: '☀️',
        default:  true,
    },
    {
        id:       'dark',
        name:     'Dark',
        icon: '🌙',
    },
    {
        id:       'auto',
        name:     'Auto',
        icon: '💻',
    }
]



// @ts-ignore
interface DocumentWithViewTransition extends Document {
    startViewTransition: (cb: () => void) => {
        ready:              Promise<void>
        finished:           Promise<void>
        updateCallbackDone: Promise<void>
    }
}

export const ThemeSwitcher = () => {
    const { mode, setMode } = useTheme()
    const rowRefs = useRef<Map<ThemeMode, HTMLButtonElement>>(new Map())

    const handleSelect = (id: ThemeMode) => {
        if (id === mode) return

        const doc = document as DocumentWithViewTransition
        const btn = rowRefs.current.get(id)

        if (
            !btn ||
            !doc.startViewTransition ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setMode(id)
            return
        }

        const transition = doc.startViewTransition(() => {
            flushSync(() => setMode(id))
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
            {THEMES.map((t) => (
                <CustomButton
                    key={t.id}
                    ref={(el) => {
                        if (el) rowRefs.current.set(t.id, el)
                        else rowRefs.current.delete(t.id)
                    }}
                    className={`${styles.row} ${mode === t.id ? styles.active : ''}`}
                    onClick={() => handleSelect(t.id)}
                    type="button"
                >
                    <div className={styles.radio}>
                        {mode === t.id && <div className={styles.radioDot} />}
                    </div>

                    <span className={styles.icon}>{t.icon}</span>
                    <span className={styles.name}>{t.name}</span>

                    {t.default && (
                        <span className={styles.badge}>default</span>
                    )}
                </CustomButton>
            ))}
        </div>
    )
}

