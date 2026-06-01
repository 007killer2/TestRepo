import styles from "./Badge.module.scss";
import { BadgeVariant, VARIANT_STYLES } from './badge.config';

interface BadgeProps {
    variant:    BadgeVariant
    label:      string
    className?: string
}

export const Badge = ({ variant, label, className }: BadgeProps) => (
    <span
        className={`
            ${styles.badge}
            ${VARIANT_STYLES[variant] ?? styles.neutral}
            ${className ?? ''}
        `.trim()}
    >
        {label}
    </span>
)