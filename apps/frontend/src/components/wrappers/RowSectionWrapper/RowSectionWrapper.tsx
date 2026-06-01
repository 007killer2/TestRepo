import styles from "./RowSectionWrapper.module.scss";
import type {CSSProperties, ReactNode} from "react";

type RowSectionWrapperProps = {
    children: ReactNode;
    title: string;
    isDisabled?: boolean;
    className?: string;
    legendLevel?: number;
    gap?: string;
    direction?: 'row' | 'column';
    style?: CSSProperties;
}

export const RowSectionWrapper = ({title = "", children, isDisabled = false, className = "", legendLevel = 1, gap = "1rem", direction = 'row', style}: RowSectionWrapperProps) => {
    const getStyleForLegendLevel = (lvl: number): string => {
        switch (lvl) {
            case 1:
                return styles.legendLevel__1;
            case 2:
                return styles.legendLevel__2;
            case 3:
                return styles.legendLevel__3;
            case 4:
                return styles.legendLevel__4;
            case 5:
                return styles.legendLevel__5;
            case 6:
                return styles.legendLevel__6;
            default:
                return styles.legendLevel__1;
        }

    }
    return (
        <fieldset style={{
            ...style,
            gap: gap,
            flexDirection: direction
        }} className={`${styles.rowSectionWrapper} ${className}`} disabled={isDisabled}>
            <legend className={`${styles.legendLevel} ${getStyleForLegendLevel(legendLevel)}`}>{title}</legend>
            {children}
        </fieldset>
    );
};