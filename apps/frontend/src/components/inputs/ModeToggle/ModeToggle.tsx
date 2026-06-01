import styles from "./ModeToggle.module.scss";
import React, {useLayoutEffect, useRef, useState} from "react";

export interface ModeOption<T extends string | number> {
    value: T;
    label: string;
    icon?: React.ReactNode;
    title?: string;
}

interface ModeToggleProps<T extends string | number> {
    value: T;
    onChange: (val: T) => void;
    options: ModeOption<T>[];
    className?: string;
}

export function ModeToggle<T extends string | number>({
                                                          value,
                                                          onChange,
                                                          options,
                                                          className = ""
                                                      }: ModeToggleProps<T>) {
    // const activeIndex = options.findIndex((opt) => opt.value === value);
// В компоненте:
    const activeIndex = Math.max(0, options.findIndex((opt) => opt.value === value));
    const innerRef = useRef<HTMLDivElement>(null);
    const [sliderStyle, setSliderStyle] = useState<{ left: number; width: number }>({
        left: 0, width: 0,
    });

    useLayoutEffect(() => {
        const inner = innerRef.current;
        if (!inner) return;
        const btns = inner.querySelectorAll<HTMLElement>("button");
        const activeBtn = btns[activeIndex];
        if (!activeBtn) return;
        setSliderStyle({
            left: activeBtn.offsetLeft,
            width: activeBtn.offsetWidth,
        });
    }, [activeIndex, options]);

    return (
        <div className={`${[className, styles.toggleContainer].filter(Boolean).join(" ")}`}>
            <div className={styles.inner} ref={innerRef}>
                <div
                    className={styles.slider}
                    style={{
                        left: sliderStyle.left,
                        width: sliderStyle.width,
                    }}
                />
                {options.map((option) => (
                    <button
                        key={String(option.value)}
                        type="button"
                        className={`${styles.modeBtn} ${option.value === value ? styles.active : ""}`}
                        onClick={() => onChange(option.value)}
                        title={option.title}
                    >
                        {option.icon}
                        <span>{option.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}