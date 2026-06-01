import styles from "./XIcon.module.scss";

type XIconProps = {}

export const XIcon = ({}: XIconProps) => {
    return (
        <svg className={styles.xIcon} xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
            <path
                d="M18.24 1.54h3.73l-8.16 9.31L24 22.46h-7.41l-5.8-7.58-6.64 7.58H.42l8.73-9.98L0 1.54h7.59l5.24 6.95z"/>
        </svg>

    );
};