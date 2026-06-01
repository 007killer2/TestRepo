// import styles from "./RowWrapper.module.scss";
import {CSSProperties, ReactNode} from "react";

type RowWrapperProps = {
    children: ReactNode;
    gap?: string;
    style?: CSSProperties;
    className?: string;
}

export const RowWrapper = ({children, gap = '1rem', style, className = ""}: RowWrapperProps) => {
    return (
        <div style={{display: 'flex', gap, ...style}} className={className}>
            {children}
        </div>
    );
};