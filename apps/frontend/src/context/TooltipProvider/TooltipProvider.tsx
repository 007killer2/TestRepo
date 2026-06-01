import styles from "./TooltipProvider.module.scss";
import {
    createContext,
    useContext,
    useState,
    useRef,
    useLayoutEffect,
    useEffect, type ReactNode
} from "react";
import { createPortal } from "react-dom";

type TooltipPosition = "top" | "bottom" | "left" | "right";

type TooltipContextType = {
    showTooltip: (content: ReactNode, rect: DOMRect, position?: TooltipPosition) => void;
    hideTooltip: () => void;
};

const TooltipContext = createContext<TooltipContextType | null>(null);

export const useTooltip = () => {
    const ctx = useContext(TooltipContext);
    if (!ctx) throw new Error("useTooltip must be used within TooltipProvider");
    return ctx;
};

type TooltipProviderProps = {
    children: ReactNode;
};

export const TooltipProvider = ({ children }: TooltipProviderProps) => {
    const [visible, setVisible] = useState(false);
    const [position, setPosition] = useState<TooltipPosition>("top");
    const [content, setContent] = useState<ReactNode>(null);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

    const tooltipRef = useRef<HTMLDivElement | null>(null);

    const showTooltip = (
        newContent: ReactNode,
        rect: DOMRect,
        pos: TooltipPosition = "top"
    ) => {
        setContent(newContent);
        setTargetRect(rect);
        setPosition(pos);
        setVisible(true);
    };

    const hideTooltip = () => setVisible(false);

    useLayoutEffect(() => {
        if (!visible || !tooltipRef.current || !targetRect) return;

        const tooltipEl = tooltipRef.current;
        const { width: tooltipWidth, height: tooltipHeight } = tooltipEl.getBoundingClientRect();
        const tooltipMargin = 8;
        const viewportPadding = 5;

        let top = 0;
        let left = 0;

        switch (position) {
            case "top":
                top = targetRect.top + window.scrollY - tooltipHeight - tooltipMargin;
                left =
                    targetRect.left +
                    window.scrollX +
                    targetRect.width / 2 -
                    tooltipWidth / 2;
                break;
            case "bottom":
                top = targetRect.bottom + window.scrollY + tooltipMargin;
                left =
                    targetRect.left +
                    window.scrollX +
                    targetRect.width / 2 -
                    tooltipWidth / 2;
                break;
            case "left":
                top =
                    targetRect.top +
                    window.scrollY +
                    targetRect.height / 2 -
                    tooltipHeight / 2;
                left = targetRect.left + window.scrollX - tooltipWidth - tooltipMargin;
                break;
            case "right":
                top =
                    targetRect.top +
                    window.scrollY +
                    targetRect.height / 2 -
                    tooltipHeight / 2;
                left = targetRect.right + window.scrollX + tooltipMargin;
                break;
        }

        // Ограничение по границам окна
        if (left < viewportPadding) left = viewportPadding;
        if (left + tooltipWidth > window.innerWidth - viewportPadding)
            left = window.innerWidth - viewportPadding - tooltipWidth;
        if (top < viewportPadding) top = viewportPadding;
        if (top + tooltipHeight > window.innerHeight - viewportPadding)
            top = window.innerHeight - viewportPadding - tooltipHeight;

        setCoords({ top, left });
    }, [visible, targetRect, position]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
                hideTooltip();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <TooltipContext.Provider value={{ showTooltip, hideTooltip }}>
            {children}
            {createPortal(
                <div
                    ref={tooltipRef}
                    className={`${styles.tooltipWrapper} ${visible ? styles.visibleWrapper : ""}`}
                    style={{
                        top: coords.top,
                        left: coords.left,
                        pointerEvents: "none",
                        position: "absolute",
                    }}
                >
                    <div
                        className={`${styles.tooltip} ${styles[position]} ${
                            visible ? styles.visible : ""
                        }`}
                    >
                        {content}
                        <div className={`${styles.arrow} ${styles[position]}`} />
                    </div>
                </div>,
                document.body
            )}
        </TooltipContext.Provider>
    );
};
